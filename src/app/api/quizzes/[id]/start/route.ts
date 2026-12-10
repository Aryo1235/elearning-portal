import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import {
  draftToAnswers,
  gradeExpiredAttempts,
  invalidQuizResponse,
  loadQuizForStudent,
  toGradingQuestions,
} from '@/lib/quiz-attempt'
import { attemptDeadline, isAttemptExpired } from '@/lib/quiz-time'

/**
 * Siswa mulai (atau melanjutkan) mengerjakan kuis.
 * Waktu mulai dicatat sekali di Submission.startedAt; memanggil ulang tidak mengulang hitung mundur.
 * Soal dikirim di sini, tanpa kunci jawaban, supaya soal tidak bisa dibaca sebelum waktu berjalan.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['STUDENT'])
  if (response) return response
  const { id } = await params

  try {
    const loaded = await loadQuizForStudent(user, id)
    if (loaded.response) return loaded.response
    const { student } = loaded
    let { quiz } = loaded
    let gradingQuestions = toGradingQuestions(quiz)
    if (!gradingQuestions) return invalidQuizResponse()

    const key = { studentId_quizId: { studentId: student.id, quizId: quiz.id } }
    let attempt = await prisma.submission.findUnique({ where: key })
    if (attempt?.submittedAt) return jsonError(409, 'Quiz already submitted', { code: 'submitted' })

    if (!attempt) {
      try {
        attempt = await prisma.submission.create({
          data: { studentId: student.id, quizId: quiz.id, startedAt: new Date(), submittedAt: null },
        })
      } catch (error) {
        // Kuis baru saja dihapus guru: rujukan ke kuis gagal.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
          return jsonError(404, 'Quiz not found')
        }
        // Dua tab menekan mulai bersamaan: pakai pengerjaan yang sudah dibuat tab lain.
        if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error
        attempt = await prisma.submission.findUnique({ where: key })
        if (!attempt) throw error
      }
      // Soal dibaca ulang setelah pengerjaan tercatat. Guru yang sedang mengganti soal menahan pencatatan ini
      // sampai selesai, jadi yang terbaca pasti soal terbaru; sesudahnya soal terkunci (KT-21).
      const current = await loadQuizForStudent(user, id)
      if (current.response) return current.response
      quiz = current.quiz
      gradingQuestions = toGradingQuestions(quiz)
      if (!gradingQuestions) return invalidQuizResponse()
    }

    const startedAt = attempt.startedAt ?? new Date()
    if (isAttemptExpired(startedAt, quiz.timeLimit, Date.now())) {
      await gradeExpiredAttempts({ id: attempt.id })
      return jsonError(409, 'Time limit exceeded; the saved answers were graded', { code: 'expired' })
    }

    return NextResponse.json({
      submissionId: attempt.id,
      startedAt,
      deadline: attemptDeadline(startedAt, quiz.timeLimit),
      serverNow: new Date(),
      // Jawaban yang sudah tersimpan di server, supaya bisa dilanjutkan dari perangkat lain.
      savedAnswers: draftToAnswers(gradingQuestions, attempt.draftAnswers),
      questions: quiz.questions.map((question) => ({
        id: question.id,
        questionText: question.questionText,
        answers: question.answers.map((answer) => ({ id: answer.id, answerText: answer.answerText })),
      })),
    })
  } catch (error) {
    console.error('Error starting quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
