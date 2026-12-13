import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError, type ApiUser } from '@/lib/api-guard'
import { attachmentFolder, lockAssignmentForChange, scorePercentage } from '@/lib/assignment-submission'
import { isDeleteBlocked } from '@/lib/delete-guard'
import { isUuid } from '@/lib/ids'
import { DEADLINE_PAST_MESSAGE, updateAssignmentSchema } from '@/lib/schemas/assignment'
import { StorageNotConfigured, checkUploadedFile, removeFileByUrl } from '@/lib/storage'

class AssignmentGone extends Error {}
/** Nilai maksimal baru lebih kecil dari nilai tertinggi yang sudah diberikan guru. */
class BelowGivenScore extends Error {
  constructor(readonly highest: number) {
    super('Max score is below a given score')
  }
}
class DeadlinePast extends Error {}
class HasSubmissions extends Error {}

/** null bila tugas ini milik guru yang login. Tugas yang tidak ada 404, tugas guru lain 403. */
async function rejectUnlessOwner(user: ApiUser, id: string) {
  if (!isUuid(id)) return jsonError(404, 'Assignment not found')
  const assignment = await prisma.assignment.findUnique({ where: { id }, select: { teacherId: true } })
  if (!assignment) return jsonError(404, 'Assignment not found')
  if (assignment.teacherId !== user.id) return jsonError(403, 'You can only manage your own assignments')
  return null
}

/** Menghapus lampiran dari penyimpanan, kecuali masih dipakai tugas lain. */
async function removeUnusedAttachment(url: string) {
  const stillUsed = await prisma.assignment.count({ where: { attachmentUrl: url } })
  if (stillUsed === 0) await removeFileByUrl(url)
}

/**
 * Ubah tugas (FR-GRU-03 d, FR-GRU-04 e, UJ-30).
 * - Judul, deskripsi, instruksi, lampiran, tenggat, dan status aktif selalu bisa diubah.
 * - Nilai maksimal dan cara pengumpulan tetap bisa diubah setelah ada pengumpulan (KT-25):
 *   - Nilai maksimal baru tidak boleh lebih kecil dari nilai tertinggi yang sudah diberikan (400
 *     `below_given_score`). Angka nilai yang sudah diberikan tetap, persentasenya di `Grade` dihitung ulang.
 *   - Cara pengumpulan baru hanya berlaku untuk kiriman berikutnya; jawaban yang sudah masuk tetap sah.
 * - Tenggat yang dimundurkan menghapus tanda Terlambat dari kiriman yang kini tepat waktu. Tenggat yang dimajukan
 *   tidak membuat kiriman yang sudah tepat waktu menjadi terlambat.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateAssignmentSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const { attachmentPath, ...input } = parsed.data

  try {
    const rejected = await rejectUnlessOwner(user, id)
    if (rejected) return rejected

    let attachmentUrl: string | null | undefined = attachmentPath === null ? null : undefined
    if (attachmentPath) {
      const checked = await checkUploadedFile(attachmentPath, attachmentFolder(user.id))
      if ('error' in checked) return jsonError(400, 'Validation failed', { fields: { attachmentPath: checked.error } })
      attachmentUrl = checked.url
    }

    const { saved, replacedUrl } = await prisma.$transaction(async (tx) => {
      const current = await lockAssignmentForChange(tx, id)
      if (!current) throw new AssignmentGone()

      const { deadline, maxScore } = input
      const changesDeadline = deadline !== undefined && deadline.getTime() !== current.deadline.getTime()
      // Tenggat lama yang dikirim apa adanya tetap diterima, supaya tugas yang sudah lewat masih bisa dikoreksi.
      if (changesDeadline && deadline.getTime() <= Date.now()) throw new DeadlinePast()
      const changesMaxScore = maxScore !== undefined && maxScore !== current.maxScore
      // Penilaian memegang kunci tugas sampai selesai, jadi nilai tertinggi yang terbaca di sini sudah final.
      const grades = changesMaxScore
        ? await tx.grade.findMany({ where: { assignmentId: id }, select: { id: true, score: true } })
        : []
      const highest = Math.max(0, ...grades.map((g) => g.score))
      if (changesMaxScore && maxScore < highest) throw new BelowGivenScore(highest)

      const saved = await tx.assignment.update({ where: { id }, data: { ...input, attachmentUrl } })
      if (changesMaxScore) {
        for (const grade of grades) {
          await tx.grade.update({
            where: { id: grade.id },
            data: { maxScore, percentage: scorePercentage(grade.score, maxScore) },
          })
        }
      }
      if (changesDeadline) {
        await tx.submission.updateMany({
          where: { assignmentId: id, isLate: true, submittedAt: { lte: deadline } },
          data: { isLate: false },
        })
      }
      const replaced = attachmentUrl !== undefined && current.attachmentUrl !== attachmentUrl
      return { saved, replacedUrl: replaced ? current.attachmentUrl : null }
    })

    if (replacedUrl) await removeUnusedAttachment(replacedUrl)
    return NextResponse.json(saved)
  } catch (error) {
    if (error instanceof AssignmentGone) return jsonError(404, 'Assignment not found')
    if (error instanceof DeadlinePast) {
      return jsonError(400, 'Validation failed', { fields: { deadline: DEADLINE_PAST_MESSAGE } })
    }
    if (error instanceof BelowGivenScore) {
      return jsonError(400, 'Validation failed', {
        code: 'below_given_score',
        highestScore: error.highest,
        fields: { maxScore: `Max score cannot be lower than the highest score already given (${error.highest})` },
      })
    }
    console.error('Error updating assignment:', error)
    if (error instanceof StorageNotConfigured) {
      return jsonError(503, 'File storage is not configured', { code: 'storage_unavailable' })
    }
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus tugas yang belum ada pengumpulannya (FR-GRU-03 d). Tugas yang sudah dikumpulkan siswa hanya bisa
 * dinonaktifkan, supaya jawaban dan nilai siswa tidak ikut terhapus (409 `has_submissions`).
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  try {
    const rejected = await rejectUnlessOwner(user, id)
    if (rejected) return rejected

    const attachmentUrl = await prisma.$transaction(async (tx) => {
      const current = await lockAssignmentForChange(tx, id)
      if (!current) throw new AssignmentGone()
      if (current._count.submissions > 0) throw new HasSubmissions()
      await tx.assignment.delete({ where: { id } })
      return current.attachmentUrl
    })

    if (attachmentUrl) await removeUnusedAttachment(attachmentUrl)
    return NextResponse.json({ deleted: true })
  } catch (error) {
    if (error instanceof AssignmentGone) return jsonError(404, 'Assignment not found')
    // isDeleteBlocked: jaring pengaman bila ada nilai yang merujuk tugas ini tanpa pengumpulan (KT-26).
    if (error instanceof HasSubmissions || isDeleteBlocked(error)) {
      return jsonError(409, 'Students have submitted this assignment; deactivate it instead of deleting it', {
        code: 'has_submissions',
      })
    }
    console.error('Error deleting assignment:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
