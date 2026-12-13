import { Prisma } from '@prisma/client'
import type { AdminClass } from '@/types/api'

/** Kolom kelas untuk halaman admin, termasuk jumlah data yang membuat kelas tidak bisa dihapus (KT-26). */
export const adminClassSelect = {
  id: true,
  name: true,
  gradeLevel: true,
  academicYear: true,
  isActive: true,
  _count: { select: { students: true, subjects: true, materials: true, assignments: true, quizzes: true } },
} satisfies Prisma.ClassSelect

type ClassRow = Prisma.ClassGetPayload<{ select: typeof adminClassSelect }>

export function toAdminClass(row: ClassRow): AdminClass {
  const { _count: count, ...rest } = row
  return {
    ...rest,
    counts: {
      students: count.students,
      subjects: count.subjects,
      content: count.materials + count.assignments + count.quizzes,
    },
  }
}

/** Kelas yang masih punya siswa, mapel, atau materi, tugas, dan kuis hanya bisa dinonaktifkan (KT-26). */
export function classInUse(counts: AdminClass['counts']) {
  return counts.students > 0 || counts.subjects > 0 || counts.content > 0
}

/**
 * Kunci transaksi per pasangan nama kelas dan tahun ajaran, supaya dua permintaan bersamaan tidak sama-sama
 * lolos pemeriksaan kelas kembar. Kuncinya memakai `lower(name)` yang sama dengan `findDuplicateClass`.
 */
export async function lockClassName(tx: Prisma.TransactionClient, name: string, academicYear: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('class:' || lower(${name}) || ':' || ${academicYear}))`
}

/**
 * Kelas lain dengan nama dan tahun ajaran yang sama, tanpa membedakan huruf besar dan kecil. Sengaja memakai
 * `lower(name) = lower($1)`, bukan `mode: 'insensitive'`: Prisma menerjemahkannya ke ILIKE tanpa meng-escape
 * `%`, `_`, dan `\`, sehingga "VII_A" dianggap sama dengan "VII-A" dan nama berakhiran `\` membuat galat 500.
 */
export async function findDuplicateClass(
  tx: Prisma.TransactionClient,
  name: string,
  academicYear: string,
  exceptId?: string,
) {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Class"
    WHERE lower(name) = lower(${name}) AND "academicYear" = ${academicYear} AND id <> ${exceptId ?? ''}
    LIMIT 1`
  return rows[0] ?? null
}

/**
 * Kunci baris kelas sampai transaksi selesai (FOR UPDATE) dan kembalikan nilai terbarunya, atau null bila
 * kelas sudah tidak ada. Ubah dan hapus kelas yang berjalan bersamaan jadi bergiliran.
 */
export async function lockClassRow(tx: Prisma.TransactionClient, id: string) {
  const rows = await tx.$queryRaw<{ name: string; academicYear: string }[]>`
    SELECT name, "academicYear" FROM "Class" WHERE id = ${id} FOR UPDATE`
  return rows[0] ?? null
}

export class DuplicateClass extends Error {}

export const DUPLICATE_CLASS_MESSAGE = 'A class with this name already exists in this academic year'
