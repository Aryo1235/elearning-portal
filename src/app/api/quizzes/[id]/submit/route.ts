import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { gradeQuiz, isPassing } from '@/lib/grading'
import {
  gradeExpiredAttempts,
  invalidQuizResponse,
  loadQuizForStudent,
  recordGradedAttempt,
  toGradingQuestions,
} from '@/lib/quiz-attempt'
import { isAttemptExpired } from '@/lib/quiz-time'
import { quizAnswersSchema } from '@/lib/schemas/quiz'

/**
 * Siswa mengirim jawaban kuis. Nilai dihitung di server dengan fungsi gradeQuiz, lalu
 * Submission, QuizAnswer, dan Grade ditulis dalam satu transaksi (SRS 4.3).
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['STUDENT'])
  if (response) return response
  const { id } = await params

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = quizAnswersSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    const loaded = await loadQuizForStudent(user, id)
    if (loaded.response) return loaded.response
    const { student, quiz } = loaded
    const questions = toGradingQuestions(quiz)
    if (!questions) return invalidQuizResponse()

    const attempt = await prisma.submission.findUnique({
      where: { studentId_quizId: { studentId: student.id, quizId: quiz.id } },
    })
    if (!attempt?.startedAt) return jsonError(409, 'Quiz has not been started', { code: 'not_started' })
    if (attempt.submittedAt) return jsonError(409, 'Quiz already submitted', { code: 'submitted' })

    const now = new Date()
    if (isAttemptExpired(attempt.startedAt, quiz.timeLimit, now.getTime())) {
      // Kiriman terlambat tidak dipakai; yang dinilai jawaban yang tersimpan sebelum waktu habis.
      await gradeExpiredAttempts({ id: attempt.id })
      return jsonError(409, 'Time limit exceeded; the saved answers were graded', { code: 'expired' })
    }

    const result = gradeQuiz(questions, parsed.data.answers)
    const recorded = await recordGradedAttempt({
      attemptId: attempt.id,
      studentId: student.id,
      quiz,
      result,
      submittedAt: now,
    })
    if (!recorded) return jsonError(409, 'Quiz already submitted', { code: 'submitted' })

    return NextResponse.json(
      {
        correct: result.correct,
        total: result.total,
        score: result.finalScore,
        kkm: quiz.subject.kkm,
        passed: isPassing(result.finalScore, quiz.subject.kkm),
        submittedAt: now,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('Error submitting quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
