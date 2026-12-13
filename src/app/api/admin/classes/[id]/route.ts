import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  DUPLICATE_CLASS_MESSAGE,
  DuplicateClass,
  adminClassSelect,
  classInUse,
  findDuplicateClass,
  lockClassName,
  lockClassRow,
  toAdminClass,
} from '@/lib/admin-classes'
import { isDeleteBlocked } from '@/lib/delete-guard'
import { isUuid } from '@/lib/ids'
import { updateClassSchema } from '@/lib/schemas/class'
import type { AdminClass } from '@/types/api'

class ClassGone extends Error {}

class ClassInUse extends Error {
  constructor(readonly counts: AdminClass['counts']) {
    super('Class in use')
  }
}

const IN_USE_MESSAGE = 'This class still has students, subjects, or learning data; deactivate it instead of deleting it'

/** Ubah nama, tingkat, tahun ajaran, atau status aktif kelas (FR-ADM-06, KT-26). */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Class not found')

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateClassSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    const updated = await prisma.$transaction(async (tx) => {
      // Baris dikunci dulu: nilai yang digabung dengan kiriman ini tidak bisa diubah atau dihapus permintaan lain
      // sebelum transaksi ini selesai (dua PATCH sebagian tidak bisa sama-sama lolos cek kelas kembar).
      const current = await lockClassRow(tx, id)
      if (!current) throw new ClassGone()
      const name = input.name ?? current.name
      const academicYear = input.academicYear ?? current.academicYear
      if (input.name !== undefined || input.academicYear !== undefined) {
        await lockClassName(tx, name, academicYear)
        if (await findDuplicateClass(tx, name, academicYear, id)) throw new DuplicateClass()
      }
      return tx.class.update({ where: { id }, data: input, select: adminClassSelect })
    })
    return NextResponse.json(toAdminClass(updated))
  } catch (error) {
    if (error instanceof ClassGone) return jsonError(404, 'Class not found')
    if (error instanceof DuplicateClass) {
      return jsonError(409, DUPLICATE_CLASS_MESSAGE, { code: 'duplicate', fields: { name: DUPLICATE_CLASS_MESSAGE } })
    }
    console.error('Error updating class:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus kelas yang masih kosong (KT-26). Relasi siswa-kelas (M:N implisit) selalu Cascade di basis data, jadi
 * siswa dihitung di sini setelah baris kelas dikunci: pendaftaran siswa yang berjalan bersamaan menunggu kunci
 * itu (FOR KEY SHARE dari foreign key), sehingga tidak ada siswa yang terlepas diam-diam. Mapel, materi, tugas,
 * dan kuis juga ditolak basis data (Restrict); penolakan itu dibalas 409 yang sama.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Class not found')

  try {
    await prisma.$transaction(async (tx) => {
      if (!(await lockClassRow(tx, id))) throw new ClassGone()
      const row = await tx.class.findUniqueOrThrow({ where: { id }, select: adminClassSelect })
      const { counts } = toAdminClass(row)
      if (classInUse(counts)) throw new ClassInUse(counts)
      await tx.class.delete({ where: { id } })
    })
    return NextResponse.json({ deleted: true })
  } catch (error) {
    if (error instanceof ClassGone) return jsonError(404, 'Class not found')
    if (error instanceof ClassInUse) return jsonError(409, IN_USE_MESSAGE, { code: 'in_use', counts: error.counts })
    if (isDeleteBlocked(error)) return jsonError(409, IN_USE_MESSAGE, { code: 'in_use' })
    console.error('Error deleting class:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
