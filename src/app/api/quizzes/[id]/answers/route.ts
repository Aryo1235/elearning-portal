import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  draftToAnswers,
  gradeExpiredAttempts,
  invalidQuizResponse,
  loadQuizForStudent,
  lockAttempt,
  mergePicks,
  toGradingQuestions,
} from '@/lib/quiz-attempt'
import { isAttemptExpired } from '@/lib/quiz-time'
import { quizPicksSchema } from '@/lib/schemas/quiz'

class AlreadySubmitted extends Error {}

/**
 * Menyimpan pilihan jawaban selama kuis masih dikerjakan (draf). Browser mengirim pilihan yang belum
 * dikonfirmasi server; per soal, pilihan dengan waktu paling baru yang disimpan, jadi kiriman lama dari
 * tab atau perangkat lain tidak menimpa pilihan yang lebih baru. Bila waktu habis tanpa dikirim, draf ini
 * yang dinilai (KT-20 a). Tidak ada nilai yang dihitung di sini.
 * Respons berisi seluruh draf terbaru supaya browser menampilkan pilihan yang sama dengan server.
 */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['STUDENT'])
  if (response) return response
  const { id } = await params

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = quizPicksSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    const loaded = await loadQuizForStudent(user, id)
    if (loaded.response) return loaded.response
    const { student, quiz } = loaded
    const questions = toGradingQuestions(quiz)
    if (!questions) return invalidQuizResponse()

    const attempt = await prisma.submission.findUnique({
      where: { studentId_quizId: { studentId: student.id, quizId: quiz.id } },
      select: { id: true, startedAt: true, submittedAt: true },
    })
    if (!attempt?.startedAt) return jsonError(409, 'Quiz has not been started', { code: 'not_started' })
    if (attempt.submittedAt) return jsonError(409, 'Quiz already submitted', { code: 'submitted' })
    const now = Date.now()
    if (isAttemptExpired(attempt.startedAt, quiz.timeLimit, now)) {
      await gradeExpiredAttempts({ id: attempt.id })
      return jsonError(409, 'Time limit exceeded; the saved answers were graded', { code: 'expired' })
    }

    // Baris dikunci: penilaian otomatis yang berjalan bersamaan menunggu, lalu membaca draf ini.
    const draft = await prisma.$transaction(async (tx) => {
      const locked = await lockAttempt(tx, attempt.id)
      if (!locked || locked.submittedAt) throw new AlreadySubmitted()
      const next = mergePicks(questions, locked.draftAnswers, parsed.data.picks, now)
      await tx.submission.update({ where: { id: attempt.id }, data: { draftAnswers: next } })
      return next
    })

    return NextResponse.json({ savedAnswers: draftToAnswers(questions, draft), savedAt: new Date(now) })
  } catch (error) {
    if (error instanceof AlreadySubmitted) return jsonError(409, 'Quiz already submitted', { code: 'submitted' })
    console.error('Error saving quiz answers:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
