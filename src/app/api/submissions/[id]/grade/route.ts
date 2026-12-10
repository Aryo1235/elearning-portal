import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'
import { gradeSubmissionSchema, scoreRangeMessage } from '@/lib/schemas/assignment'

class Resubmitted extends Error {}

/**
 * Guru pemilik tugas memberi atau mengubah nilai dan umpan balik satu pengumpulan (FR-GRU-08).
 * - Nilai bilangan bulat 0 sampai nilai maksimal tugas; di luar itu 400 (UJ-41, UJ-42).
 * - Umpan balik boleh kosong. Nilai boleh diubah kapan saja (keputusan pemilik repo, 10 Des 2026).
 * - `Submission` dan `Grade` ditulis dalam satu transaksi, supaya halaman tugas dan rekap selalu sama
 *   (KT-14 a, B16). `Grade.percentage` = nilai / nilai maksimal x 100, 2 desimal (KT-03).
 * - Bila siswa mengirim ulang setelah guru membuka jawabannya, 409 `resubmitted`: guru membaca ulang dulu.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Submission not found')

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = gradeSubmissionSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const { score, feedback, submittedAt } = parsed.data

  try {
    const submission = await prisma.submission.findUnique({
      where: { id },
      select: {
        id: true,
        studentId: true,
        assignment: { select: { id: true, teacherId: true, maxScore: true, subjectId: true } },
      },
    })
    // Pengerjaan kuis dinilai otomatis (FR-UMM-02), jadi tidak bisa dinilai lewat sini.
    const assignment = submission?.assignment
    if (!submission || !assignment) return jsonError(404, 'Submission not found')
    if (assignment.teacherId !== user.id) return jsonError(403, 'You can only grade submissions of your own assignments')
    if (score > assignment.maxScore) {
      return jsonError(400, 'Validation failed', { fields: { score: scoreRangeMessage(assignment.maxScore) } })
    }

    const gradedAt = new Date()
    const percentage = Math.round((score / assignment.maxScore) * 10000) / 100
    const grade = { score, maxScore: assignment.maxScore, percentage, subjectId: assignment.subjectId, teacherId: user.id }

    const saved = await prisma.$transaction(async (tx) => {
      // Syarat waktu kirim ada di perintah UPDATE itu sendiri. Kiriman ulang siswa hanya berlaku selama
      // nilai masih kosong, jadi salah satu dari keduanya yang menang, tidak pernah tercampur.
      const updated = await tx.submission.updateMany({
        where: { id, ...(submittedAt ? { submittedAt: new Date(submittedAt) } : {}) },
        data: { score, feedback: feedback ?? null, gradedBy: user.id, gradedAt },
      })
      if (updated.count === 0) throw new Resubmitted()

      const key = { studentId: submission.studentId, assignmentId: assignment.id }
      await tx.grade.upsert({
        where: { studentId_assignmentId: key },
        create: { ...key, ...grade },
        update: grade,
      })
      return tx.submission.findUniqueOrThrow({
        where: { id },
        select: { id: true, submittedAt: true, isLate: true, score: true, feedback: true, gradedAt: true },
      })
    })

    return NextResponse.json({ ...saved, percentage })
  } catch (error) {
    if (error instanceof Resubmitted) {
      return jsonError(409, 'The student sent a new answer. Read it before grading', { code: 'resubmitted' })
    }
    console.error('Error grading submission:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
