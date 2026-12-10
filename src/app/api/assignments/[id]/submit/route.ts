import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'
import { submitAssignmentSchema } from '@/lib/schemas/assignment'

const submissionSelect = {
  id: true,
  submittedAt: true,
  isLate: true,
  submissionText: true,
  score: true,
  feedback: true,
} as const

/**
 * Siswa mengumpulkan jawaban teks untuk tugas kelasnya (FR-SIS-04).
 * - Setelah tenggat tetap diterima dan ditandai terlambat (KT-05 a).
 * - Kiriman ulang menimpa jawaban lama selama belum dinilai (KT-06 a); setelah dinilai 409.
 * - Jenis BOTH cukup teks (KT-19 a). Jenis FILE menunggu unggah berkas (langkah 13), jadi ditolak 422.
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
  const { submissionText } = parsed.data

  try {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      select: { id: true, classes: { select: { id: true } } },
    })
    if (!student) return jsonError(404, 'Student profile not found')

    // Hanya tugas aktif untuk kelas siswa; tugas kelas lain sama dengan tidak ada (kriteria f).
    const assignment = await prisma.assignment.findFirst({
      where: { id, isActive: true, classId: { in: student.classes.map((c) => c.id) } },
      select: { id: true, deadline: true, submissionType: true },
    })
    if (!assignment) return jsonError(404, 'Assignment not found')
    if (assignment.submissionType === 'FILE') {
      return jsonError(422, 'This assignment needs a file upload, which is not available yet', { code: 'file_required' })
    }

    const now = new Date()
    const data = { submissionText, submittedAt: now, isLate: now > assignment.deadline }
    const key = { studentId_assignmentId: { studentId: student.id, assignmentId: assignment.id } }

    // Menimpa hanya bila belum dinilai. Syarat `score: null` ada di perintah UPDATE itu sendiri,
    // jadi guru yang menilai pada saat yang sama tidak tertimpa.
    const overwrite = async () => {
      const updated = await prisma.submission.updateMany({
        where: { studentId: student.id, assignmentId: assignment.id, score: null },
        data,
      })
      if (updated.count === 0) return null
      return prisma.submission.findUnique({ where: key, select: submissionSelect })
    }

    const existing = await prisma.submission.findUnique({ where: key, select: { id: true } })
    if (existing) {
      const saved = await overwrite()
      if (!saved) return jsonError(409, 'This assignment has already been graded', { code: 'graded' })
      return NextResponse.json(saved)
    }

    try {
      const created = await prisma.submission.create({
        data: { ...data, studentId: student.id, assignmentId: assignment.id },
        select: submissionSelect,
      })
      return NextResponse.json(created, { status: 201 })
    } catch (error) {
      // Dua tab mengirim bersamaan: yang kalah menimpa kiriman yang baru saja dibuat.
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error
      const saved = await overwrite()
      if (!saved) return jsonError(409, 'This assignment has already been graded', { code: 'graded' })
      return NextResponse.json(saved)
    }
  } catch (error) {
    console.error('Error submitting assignment:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
