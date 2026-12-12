import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { findStudentAssignment, holdAssignment, submissionFolder } from '@/lib/assignment-submission'
import { isUuid } from '@/lib/ids'
import { submitAssignmentSchema } from '@/lib/schemas/assignment'
import { StorageNotConfigured, checkUploadedFile, removeFileByUrl } from '@/lib/storage'

const submissionSelect = {
  id: true,
  submittedAt: true,
  isLate: true,
  submissionText: true,
  fileUrl: true,
  score: true,
  feedback: true,
} as const

class AlreadyGraded extends Error {
  constructor(readonly gradedFileUrl: string | null) {
    super('Already graded')
  }
}

/** Tugas dihapus atau dinonaktifkan guru, atau jenisnya diubah, saat siswa sedang mengirim. */
class AssignmentGone extends Error {}
class TextOnly extends Error {}

/** Isian wajib kosong. Nama field dipakai form untuk menaruh pesan di tempat yang benar. */
class MissingAnswer extends Error {
  constructor(readonly fields: Record<string, string>) {
    super('Answer is missing')
  }
}

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'

/**
 * Siswa mengumpulkan jawaban teks, berkas, atau keduanya untuk tugas kelasnya (FR-SIS-04).
 * - Setelah tenggat tetap diterima dan ditandai terlambat (KT-05 a).
 * - Kiriman ulang menimpa jawaban lama selama belum dinilai (KT-06 a); setelah dinilai 409.
 * - TEXT wajib teks, FILE wajib berkas (teks diabaikan), BOTH minimal salah satu (KT-19 a).
 * - Berkas diunggah lebih dulu lewat POST /api/assignments/[id]/upload; di sini hanya alamatnya yang diserahkan.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['STUDENT'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Assignment not found')

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = submitAssignmentSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const { filePath } = parsed.data
  let newFileUrl: string | null = null

  try {
    const { student, assignment } = await findStudentAssignment(user.id, id)
    if (!student) return jsonError(404, 'Student profile not found')
    if (!assignment) return jsonError(404, 'Assignment not found')

    if (assignment.submissionType === 'TEXT' && filePath) throw new TextOnly()

    if (filePath) {
      const checked = await checkUploadedFile(filePath, submissionFolder(assignment.id, student.id))
      if ('error' in checked) return jsonError(400, 'Validation failed', { fields: { filePath: checked.error } })
      newFileUrl = checked.url
    }

    const key = { studentId: student.id, assignmentId: assignment.id }
    const save = () =>
      prisma.$transaction(async (tx) => {
        const held = await holdAssignment(tx, assignment.id)
        if (!held?.isActive) throw new AssignmentGone()
        const type = held.submissionType
        if (type === 'TEXT' && filePath) throw new TextOnly()
        const submissionText = type === 'FILE' ? null : (parsed.data.submissionText ?? null)

        // Baris dikunci sampai selesai, supaya guru yang menilai dan tab lain yang mengirim tidak menyelip di antara
        // pemeriksaan dan penyimpanan.
        const [current] = await tx.$queryRaw<{ id: string; fileUrl: string | null; score: number | null }[]>`
          SELECT "id", "fileUrl", "score" FROM "Submission"
          WHERE "studentId" = ${key.studentId} AND "assignmentId" = ${key.assignmentId}
          FOR UPDATE`
        if (current && current.score !== null) throw new AlreadyGraded(current.fileUrl)

        // Tugas yang diubah guru menjadi Teks tidak lagi menyimpan berkas dari kiriman lama (KT-25).
        const fileUrl = type === 'TEXT' ? null : filePath === undefined ? (current?.fileUrl ?? null) : newFileUrl
        if (type === 'TEXT' && !submissionText) throw new MissingAnswer({ submissionText: 'Answer is required' })
        if (type === 'FILE' && !fileUrl) throw new MissingAnswer({ filePath: 'File is required' })
        if (type === 'BOTH' && !submissionText && !fileUrl) {
          throw new MissingAnswer({ submissionText: 'Write an answer or upload a file' })
        }

        const now = new Date()
        const data = { submissionText, fileUrl, submittedAt: now, isLate: now > held.deadline }
        const saved = current
          ? await tx.submission.update({ where: { id: current.id }, data, select: submissionSelect })
          : await tx.submission.create({ data: { ...key, ...data }, select: submissionSelect })
        const replacedUrl = current?.fileUrl && current.fileUrl !== fileUrl ? current.fileUrl : null
        return { saved, created: !current, replacedUrl }
      })

    // Dua tab mengirim kiriman pertama bersamaan: yang kalah mengulang dan menimpa kiriman yang baru dibuat.
    const { saved, created, replacedUrl } = await save().catch((error) => {
      if (isUniqueViolation(error)) return save()
      throw error
    })

    if (replacedUrl) await removeFileByUrl(replacedUrl)
    return NextResponse.json(saved, { status: created ? 201 : 200 })
  } catch (error) {
    if (error instanceof MissingAnswer) return jsonError(400, 'Validation failed', { fields: error.fields })
    if (error instanceof TextOnly) {
      return jsonError(422, 'This assignment only accepts a text answer', { code: 'text_only' })
    }
    if (error instanceof AssignmentGone) return jsonError(404, 'Assignment not found')
    if (error instanceof AlreadyGraded) {
      // Berkas yang baru diunggah tidak jadi dipakai. Berkas yang sudah dinilai guru tidak boleh ikut terhapus.
      if (newFileUrl && newFileUrl !== error.gradedFileUrl) await removeFileByUrl(newFileUrl)
      return jsonError(409, 'This assignment has already been graded', { code: 'graded' })
    }
    console.error('Error submitting assignment:', error)
    if (error instanceof StorageNotConfigured) {
      return jsonError(503, 'File storage is not configured', { code: 'storage_unavailable' })
    }
    return jsonError(500, 'Internal Server Error')
  }
}
