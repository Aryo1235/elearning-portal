import { Prisma } from '@prisma/client'
import type { AdminSubject } from '@/types/api'

/** Kolom mapel untuk halaman admin, termasuk jumlah data yang membuat mapel tidak bisa dihapus (KT-26). */
export const adminSubjectSelect = {
  id: true,
  name: true,
  description: true,
  kkm: true,
  isActive: true,
  classId: true,
  teacherId: true,
  _count: { select: { materials: true, assignments: true, quizzes: true, grades: true } },
} satisfies Prisma.SubjectSelect

type SubjectRow = Prisma.SubjectGetPayload<{ select: typeof adminSubjectSelect }>

export function toAdminSubject(row: SubjectRow): AdminSubject {
  const { _count: count, ...rest } = row
  return {
    ...rest,
    counts: { content: count.materials + count.assignments + count.quizzes, grades: count.grades },
  }
}

/**
 * Mapel yang sudah punya materi, tugas, kuis, atau nilai hanya bisa dinonaktifkan (KT-26), dan kelasnya tidak
 * bisa diganti: materi, tugas, dan kuis menyimpan kelasnya sendiri, jadi memindah mapel akan memisahkan data itu.
 */
export function subjectInUse(counts: AdminSubject['counts']) {
  return counts.content > 0 || counts.grades > 0
}

/**
 * Kunci transaksi per pasangan nama mapel dan kelas, supaya dua permintaan bersamaan tidak sama-sama lolos
 * pemeriksaan mapel kembar. Kuncinya memakai `lower(name)` yang sama dengan `findDuplicateSubject`.
 */
export async function lockSubjectName(tx: Prisma.TransactionClient, name: string, classId: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('subject:' || lower(${name}) || ':' || ${classId}))`
}

/**
 * Mapel lain dengan nama yang sama di kelas yang sama, tanpa membedakan huruf besar dan kecil. Memakai
 * `lower(name) = lower($1)`, bukan `mode: 'insensitive'` (ILIKE tanpa escape, lihat `findDuplicateClass`).
 */
export async function findDuplicateSubject(
  tx: Prisma.TransactionClient,
  name: string,
  classId: string,
  exceptId?: string,
) {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Subject"
    WHERE lower(name) = lower(${name}) AND "classId" = ${classId} AND id <> ${exceptId ?? ''}
    LIMIT 1`
  return rows[0] ?? null
}

/**
 * Kunci baris mapel sampai transaksi selesai (FOR UPDATE) dan kembalikan nilai terbarunya, atau null bila mapel
 * sudah tidak ada. Ubah dan hapus mapel yang berjalan bersamaan jadi bergiliran.
 */
export async function lockSubjectRow(tx: Prisma.TransactionClient, id: string) {
  const rows = await tx.$queryRaw<{ name: string; classId: string; teacherId: string | null }[]>`
    SELECT name, "classId", "teacherId" FROM "Subject" WHERE id = ${id} FOR UPDATE`
  return rows[0] ?? null
}

/**
 * Kelas tujuan mapel: harus ada dan aktif. Baris kelas dikunci FOR SHARE, jadi kelas tidak bisa dihapus atau
 * dinonaktifkan sampai mapel tersimpan.
 */
export async function lockTargetClass(tx: Prisma.TransactionClient, classId: string) {
  const rows = await tx.$queryRaw<{ isActive: boolean }[]>`
    SELECT "isActive" FROM "Class" WHERE id = ${classId} FOR SHARE`
  if (rows.length === 0) throw new InvalidReference('classId', CLASS_NOT_FOUND)
  if (!rows[0].isActive) throw new InvalidReference('classId', CLASS_INACTIVE)
}

/**
 * Guru pengampu: harus profil guru dengan akun guru yang aktif. Hanya baris akunnya (User) yang dikunci FOR SHARE,
 * jadi akun tidak bisa dinonaktifkan atau dihapus sampai mapel tersimpan. Baris TeacherProfile sengaja tidak
 * dikunci: hapus akun mengunci User dulu lalu menghapus TeacherProfile (cascade), dan mengunci keduanya di sini
 * dengan urutan sebaliknya membuat deadlock.
 */
export async function lockTargetTeacher(tx: Prisma.TransactionClient, teacherId: string) {
  const rows = await tx.$queryRaw<{ isActive: boolean; role: string }[]>`
    SELECT u."isActive", u.role::text AS role
    FROM "TeacherProfile" t JOIN "User" u ON u.id = t."userId"
    WHERE t.id = ${teacherId}
    FOR SHARE OF u`
  if (rows.length === 0 || rows[0].role !== 'TEACHER') throw new InvalidReference('teacherId', TEACHER_NOT_FOUND)
  if (!rows[0].isActive) throw new InvalidReference('teacherId', TEACHER_INACTIVE)
}

/** Rujukan kelas atau guru yang tidak bisa dipakai; dijawab 400 dengan pesan di field-nya. */
export class InvalidReference extends Error {
  constructor(
    readonly field: 'classId' | 'teacherId',
    message: string,
  ) {
    super(message)
  }
}

export class DuplicateSubject extends Error {}

export const DUPLICATE_SUBJECT_MESSAGE = 'A subject with this name already exists in this class'
export const CLASS_NOT_FOUND = 'Class not found'
export const CLASS_INACTIVE = 'This class is inactive; choose an active class'
export const TEACHER_NOT_FOUND = 'Teacher not found'
export const TEACHER_INACTIVE = 'This teacher account is inactive; choose an active teacher'
