import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  DUPLICATE_SUBJECT_MESSAGE,
  DuplicateSubject,
  InvalidReference,
  adminSubjectSelect,
  findDuplicateSubject,
  lockSubjectName,
  lockSubjectRow,
  lockTargetClass,
  lockTargetTeacher,
  subjectInUse,
  toAdminSubject,
} from '@/lib/admin-subjects'
import { isDeleteBlocked } from '@/lib/delete-guard'
import { isUuid } from '@/lib/ids'
import { updateSubjectSchema } from '@/lib/schemas/subject'
import type { AdminSubject } from '@/types/api'

class SubjectGone extends Error {}

class SubjectInUse extends Error {
  constructor(readonly counts: AdminSubject['counts']) {
    super('Subject in use')
  }
}

const IN_USE_MESSAGE = 'This subject already has learning data or grades; deactivate it instead of deleting it'
const CLASS_LOCKED_MESSAGE = 'This subject already has learning data or grades, so its class cannot be changed'

/**
 * Ubah nama, deskripsi, kelas, guru pengampu, KKM, atau status aktif mapel (FR-ADM-05, KT-13, KT-26).
 *
 * Kelas hanya bisa diganti selama mapel belum punya materi, tugas, kuis, atau nilai, karena data itu menyimpan
 * kelasnya sendiri. Mengganti guru tidak memindah data lama: materi, tugas, dan kuis tetap milik guru pembuatnya.
 * Baris mapel dikunci FOR UPDATE di awal. Guru yang sedang menyimpan materi, tugas, atau kuis mengunci baris yang
 * sama (lockWritableSubject), jadi pemindahan kelas tidak bisa menyalip kiriman guru: salah satunya menunggu.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Subject not found')

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateSubjectSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const current = await lockSubjectRow(tx, id)
      if (!current) throw new SubjectGone()

      const classChanged = input.classId !== undefined && input.classId !== current.classId
      if (classChanged) {
        const row = await tx.subject.findUniqueOrThrow({ where: { id }, select: adminSubjectSelect })
        const { counts } = toAdminSubject(row)
        if (subjectInUse(counts)) throw new SubjectInUse(counts)
        await lockTargetClass(tx, input.classId!)
      }
      // Guru yang sama boleh tetap tersimpan walau akunnya sudah nonaktif; guru baru harus aktif.
      if (input.teacherId && input.teacherId !== current.teacherId) await lockTargetTeacher(tx, input.teacherId)

      const name = input.name ?? current.name
      const classId = input.classId ?? current.classId
      if (input.name !== undefined || classChanged) {
        await lockSubjectName(tx, name, classId)
        if (await findDuplicateSubject(tx, name, classId, id)) throw new DuplicateSubject()
      }
      return tx.subject.update({ where: { id }, data: input, select: adminSubjectSelect })
    })
    return NextResponse.json(toAdminSubject(updated))
  } catch (error) {
    if (error instanceof SubjectGone) return jsonError(404, 'Subject not found')
    if (error instanceof SubjectInUse) {
      return jsonError(409, CLASS_LOCKED_MESSAGE, {
        code: 'class_locked',
        counts: error.counts,
        fields: { classId: CLASS_LOCKED_MESSAGE },
      })
    }
    if (error instanceof InvalidReference) {
      return jsonError(400, 'Validation failed', { fields: { [error.field]: error.message } })
    }
    if (error instanceof DuplicateSubject) {
      return jsonError(409, DUPLICATE_SUBJECT_MESSAGE, { code: 'duplicate', fields: { name: DUPLICATE_SUBJECT_MESSAGE } })
    }
    console.error('Error updating subject:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus mapel yang masih kosong (KT-26). Materi, tugas, kuis, dan nilai merujuk mapel dengan Restrict; jumlahnya
 * dihitung setelah baris mapel dikunci, dan penolakan basis data (P2003) dibalas 409 yang sama.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Subject not found')

  try {
    await prisma.$transaction(async (tx) => {
      if (!(await lockSubjectRow(tx, id))) throw new SubjectGone()
      const row = await tx.subject.findUniqueOrThrow({ where: { id }, select: adminSubjectSelect })
      const { counts } = toAdminSubject(row)
      if (subjectInUse(counts)) throw new SubjectInUse(counts)
      await tx.subject.delete({ where: { id } })
    })
    return NextResponse.json({ deleted: true })
  } catch (error) {
    if (error instanceof SubjectGone) return jsonError(404, 'Subject not found')
    if (error instanceof SubjectInUse) return jsonError(409, IN_USE_MESSAGE, { code: 'in_use', counts: error.counts })
    if (isDeleteBlocked(error)) return jsonError(409, IN_USE_MESSAGE, { code: 'in_use' })
    console.error('Error deleting subject:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
