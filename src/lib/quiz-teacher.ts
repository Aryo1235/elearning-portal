import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, type ApiUser } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'
import type { QuestionInput } from '@/lib/schemas/quiz'

/**
 * Kuis milik guru yang sedang login. Kuis yang tidak ada dijawab 404, kuis guru lain 403
 * (sama dengan hasil kuis, UJ-39).
 */
export async function findOwnedQuiz(user: ApiUser, quizId: string) {
  if (!isUuid(quizId)) return { response: jsonError(404, 'Quiz not found') } as const
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, select: { id: true, teacherId: true, timeLimit: true } })
  if (!quiz) return { response: jsonError(404, 'Quiz not found') } as const
  if (quiz.teacherId !== user.id) return { response: jsonError(403, 'You can only manage your own quizzes') } as const
  return { quiz } as const
}

/** Data soal untuk Prisma create, urutan soal dan opsi mengikuti urutan dari form. */
export function questionsCreateData(questions: QuestionInput[]) {
  return questions.map((q, index) => ({
    questionText: q.questionText,
    questionType: q.questionType,
    orderIndex: index,
    answers: {
      create: q.answers.map((a, aIndex) => ({ answerText: a.answerText, isCorrect: a.isCorrect, orderIndex: aIndex })),
    },
  }))
}

/**
 * Mengunci baris kuis sampai transaksi selesai. Siswa yang mulai mengerjakan membuat baris Submission
 * yang merujuk kuis ini, dan PostgreSQL menahan insert itu selama kunci dipegang. Jadi hitungan pengerjaan
 * di dalam transaksi ini tetap benar sampai perubahan soal atau penghapusan selesai.
 */
export async function lockQuiz(tx: Prisma.TransactionClient, quizId: string) {
  await tx.$queryRaw`SELECT id FROM "Quiz" WHERE id = ${quizId} FOR UPDATE`
  return tx.submission.count({ where: { quizId } })
}

/** Kuis lengkap untuk form ubah guru, termasuk kunci jawaban (hanya untuk pemilik). */
export function loadQuizForEdit(quizId: string) {
  return prisma.quiz.findUniqueOrThrow({
    where: { id: quizId },
    select: {
      id: true,
      title: true,
      description: true,
      timeLimit: true,
      isActive: true,
      class: { select: { name: true } },
      subject: { select: { name: true } },
      _count: { select: { submissions: true } },
      questions: {
        where: { isActive: true },
        orderBy: { orderIndex: 'asc' },
        select: {
          id: true,
          questionText: true,
          answers: { orderBy: { orderIndex: 'asc' }, select: { id: true, answerText: true, isCorrect: true } },
        },
      },
    },
  })
}
