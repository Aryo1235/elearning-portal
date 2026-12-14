import { Prisma } from '@prisma/client'
import type { AdminUser, AdminUserRole } from '@/types/api'

export { userInUse } from '@/lib/account-rules'

export const MANAGED_ROLES = ['TEACHER', 'STUDENT', 'PARENT'] as const satisfies readonly AdminUserRole[]

export const isManagedRole = (role: string): role is AdminUserRole => (MANAGED_ROLES as readonly string[]).includes(role)

/**
 * Kolom akun untuk halaman admin, termasuk jumlah data yang membuat akun tidak bisa dihapus (KT-26): data belajar
 * merujuk akun dengan Restrict, sedangkan profil, hubungan orang tua-siswa, dan keanggotaan kelas ikut terhapus.
 */
export const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  teacherProfile: { select: { _count: { select: { subjects: true } } } },
  studentProfile: {
    select: {
      classes: { select: { id: true, isActive: true, academicYear: true, name: true } },
      _count: { select: { submissions: true, grades: true, parentLinks: true } },
    },
  },
  parentProfile: {
    select: {
      studentLinks: { select: { student: { select: { userId: true } } } },
      _count: { select: { studentLinks: true } },
    },
  },
  _count: {
    select: { materials: true, assignments: true, quizzes: true, reviewedSubmissions: true, assignedGrades: true },
  },
} satisfies Prisma.UserSelect

type UserRow = Prisma.UserGetPayload<{ select: typeof adminUserSelect }>

/**
 * Kelas siswa yang ditampilkan dan dipindah. Satu siswa seharusnya hanya punya satu kelas aktif (KT-07); bila data
 * lama berisi lebih dari satu, kelas aktif dan tahun ajaran terbaru yang dipakai.
 */
function currentClassId(classes: { id: string; isActive: boolean; academicYear: string; name: string }[]) {
  const sorted = [...classes].sort(
    (a, b) =>
      Number(b.isActive) - Number(a.isActive) ||
      b.academicYear.localeCompare(a.academicYear) ||
      a.name.localeCompare(b.name),
  )
  return sorted[0]?.id ?? null
}

export function toAdminUser(row: UserRow): AdminUser {
  const count = row._count
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as AdminUserRole,
    isActive: row.isActive,
    classId: row.studentProfile ? currentClassId(row.studentProfile.classes) : null,
    childIds: row.parentProfile?.studentLinks.map((link) => link.student.userId) ?? [],
    counts: {
      subjects: row.teacherProfile?._count.subjects ?? 0,
      content: count.materials + count.assignments + count.quizzes,
      reviews: count.reviewedSubmissions + count.assignedGrades,
      submissions: row.studentProfile?._count.submissions ?? 0,
      grades: row.studentProfile?._count.grades ?? 0,
      links: row.studentProfile?._count.parentLinks ?? row.parentProfile?._count.studentLinks ?? 0,
    },
  }
}

/**
 * Kunci transaksi per alamat email, supaya dua permintaan bersamaan dengan email yang sama tidak sama-sama lolos
 * pemeriksaan email kembar. Kuncinya memakai `lower(email)` yang sama dengan `findDuplicateEmail`.
 */
export async function lockEmail(tx: Prisma.TransactionClient, email: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('user-email:' || lower(${email})))`
}

/**
 * Akun lain dengan email yang sama tanpa membedakan huruf besar dan kecil, termasuk akun admin dan akun nonaktif.
 * Memakai `lower(email) = lower($1)`, bukan `mode: 'insensitive'` (ILIKE tanpa escape, lihat `findDuplicateClass`).
 */
export async function findDuplicateEmail(tx: Prisma.TransactionClient, email: string, exceptId?: string) {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM "User" WHERE lower(email) = lower(${email}) AND id <> ${exceptId ?? ''} LIMIT 1`
  return rows[0] ?? null
}

/**
 * Kunci baris akun sampai transaksi selesai (FOR UPDATE) dan kembalikan role-nya, atau null bila akun tidak ada
 * atau akun admin (akun admin tidak dikelola dari halaman ini). Ubah dan hapus akun yang bersamaan jadi bergiliran,
 * dan menetapkan guru pengampu (lockTargetTeacher, FOR SHARE OF User) menunggu sampai akun selesai diubah atau
 * dihapus. Keduanya mengunci baris User lebih dulu, jadi tidak ada deadlock dengan cascade ke TeacherProfile.
 */
export async function lockUserRow(tx: Prisma.TransactionClient, id: string) {
  const rows = await tx.$queryRaw<{ role: string }[]>`SELECT role::text AS role FROM "User" WHERE id = ${id} FOR UPDATE`
  const role = rows[0]?.role
  return role && isManagedRole(role) ? { role } : null
}

export class DuplicateEmail extends Error {}

export const DUPLICATE_EMAIL_MESSAGE = 'This email is already registered'

export const STUDENT_NOT_FOUND_MESSAGE = 'Student account not found'
export const ALREADY_LINKED_MESSAGE = 'Already linked to this parent'

/** Id di daftar anak yang bukan akun siswa (sudah dihapus, atau akun lain); dijawab 400 di field daftar itu. */
export class StudentNotFound extends Error {
  constructor(
    readonly field: 'studentIds' | 'linkStudentIds',
    readonly studentIds: string[],
  ) {
    super(STUDENT_NOT_FOUND_MESSAGE)
  }
}

/** Pasangan orang tua-siswa yang sudah ada (FR-ADM-04 c, UJ-12); dijawab 409 "Sudah terhubung". */
export class AlreadyLinked extends Error {
  constructor(readonly studentIds: string[]) {
    super(ALREADY_LINKED_MESSAGE)
  }
}

/**
 * Kunci akun siswa yang akan dihubungkan ke orang tua (FOR SHARE, urut id supaya dua admin yang menghubungkan
 * anak yang sama tidak saling menunggu) dan kembalikan id profil siswanya. Akun nonaktif boleh dihubungkan (KT-29 b).
 * Hanya baris User yang dikunci, sama seperti `lockTargetTeacher`: hapus akun mengunci User dulu lalu menghapus
 * StudentProfile (cascade), jadi akun tidak bisa dihapus sampai tautan tersimpan dan tidak ada deadlock.
 */
export async function lockStudents(
  tx: Prisma.TransactionClient,
  field: StudentNotFound['field'],
  studentIds: string[],
) {
  if (studentIds.length === 0) return []
  const rows = await tx.$queryRaw<{ userId: string; profileId: string }[]>`
    SELECT u.id AS "userId", s.id AS "profileId"
    FROM "User" u JOIN "StudentProfile" s ON s."userId" = u.id
    WHERE u.id = ANY(${studentIds}::text[]) AND u.role = 'STUDENT'
    ORDER BY u.id
    FOR SHARE OF u`
  const found = new Set(rows.map((row) => row.userId))
  const missing = studentIds.filter((id) => !found.has(id))
  if (missing.length > 0) throw new StudentNotFound(field, missing)
  return rows
}

/**
 * Hubungkan dan putuskan anak dari profil orang tua `parentProfileId` (FR-ADM-04). Dipanggil setelah baris akun
 * orang tua dikunci (`lockUserRow`), jadi perubahan tautan untuk orang tua yang sama bergiliran dan pemeriksaan
 * "sudah terhubung" tidak bisa dilewati permintaan yang bersamaan. Melepas anak yang ternyata sudah tidak terhubung
 * tidak dianggap galat: hasil akhirnya sama.
 */
export async function changeChildren(
  tx: Prisma.TransactionClient,
  parentProfileId: string,
  link: { profileId: string; userId: string }[],
  unlinkStudentIds: string[],
) {
  if (unlinkStudentIds.length > 0) {
    await tx.parentStudent.deleteMany({
      where: { parentId: parentProfileId, student: { userId: { in: unlinkStudentIds } } },
    })
  }
  if (link.length === 0) return
  const existing = await tx.parentStudent.findMany({
    where: { parentId: parentProfileId, studentId: { in: link.map((s) => s.profileId) } },
    select: { student: { select: { userId: true } } },
  })
  if (existing.length > 0) throw new AlreadyLinked(existing.map((row) => row.student.userId))
  await tx.parentStudent.createMany({
    data: link.map((s) => ({ parentId: parentProfileId, studentId: s.profileId })),
  })
}

/** Cost bcrypt yang sama dengan seed (NFR-01: minimal 10). */
export const BCRYPT_COST = 12
