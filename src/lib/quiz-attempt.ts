import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, type ApiUser } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'
import { gradeQuiz, type GradingQuestion, type GradingResult } from '@/lib/grading'
import { attemptDeadline, isAttemptExpired } from '@/lib/quiz-time'

/** Soal aktif beserta kunci jawaban. Kunci (isCorrect) hanya untuk penilaian di server, tidak boleh dikirim ke browser. */
const questionsWithKeys = {
  where: { isActive: true },
  orderBy: { orderIndex: 'asc' },
  select: {
    id: true,
    questionText: true,
    answers: {
      orderBy: { orderIndex: 'asc' },
      select: { id: true, answerText: true, isCorrect: true },
    },
  },
} satisfies Prisma.Quiz$questionsArgs

/**
 * Kuis yang boleh dikerjakan siswa: aktif dan untuk salah satu kelasnya.
 * Kuis kelas lain dijawab 404 supaya keberadaannya tidak bocor.
 */
export async function loadQuizForStudent(user: ApiUser, quizId: string) {
  if (!isUuid(quizId)) return { response: jsonError(404, 'Quiz not found') } as const
  const student = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, classes: { select: { id: true } } },
  })
  if (!student) return { response: jsonError(404, 'Student profile not found') } as const

  // Prisma membaca kuis, soal, dan opsi dengan beberapa query. Satu snapshot (REPEATABLE READ) mencegah campuran
  // versi lama dan baru bila guru sedang mengganti soal atau menghapus kuis (FR-GRU-05 e).
  const quiz = await prisma.$transaction(
    (tx) =>
      tx.quiz.findFirst({
        where: { id: quizId, isActive: true, classId: { in: student.classes.map((c) => c.id) } },
        select: {
          id: true,
          title: true,
          timeLimit: true,
          subjectId: true,
          teacherId: true,
          subject: { select: { name: true, kkm: true } },
          questions: questionsWithKeys,
        },
      }),
    { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
  )
  if (!quiz) return { response: jsonError(404, 'Quiz not found') } as const

  return { student, quiz } as const
}

interface QuizWithKeys {
  questions: { id: string; answers: { id: string; isCorrect: boolean }[] }[]
}

/**
 * Soal dalam bentuk untuk fungsi penilaian. null bila kuis tidak dapat dikerjakan:
 * tanpa soal aktif, atau ada soal yang tidak punya tepat satu kunci (KT-21, SRS 4.6).
 */
export function toGradingQuestions(quiz: QuizWithKeys): GradingQuestion[] | null {
  if (quiz.questions.length === 0) return null
  const result: GradingQuestion[] = []
  for (const question of quiz.questions) {
    const keys = question.answers.filter((answer) => answer.isCorrect)
    if (keys.length !== 1 || question.answers.length < 2) return null
    result.push({ id: question.id, correctAnswerId: keys[0].id, answerIds: question.answers.map((a) => a.id) })
  }
  return result
}

export function invalidQuizResponse() {
  return jsonError(422, 'This quiz cannot be taken: it has no questions or a question without exactly one correct option')
}

/** Hanya pasangan soal-opsi yang sah dari kuis ini; sisanya (id asing, null) dibuang. */
export function cleanAnswers(questions: GradingQuestion[], answers: unknown): Record<string, string> {
  const clean: Record<string, string> = {}
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return clean
  const picked = answers as Record<string, unknown>
  for (const question of questions) {
    const value = picked[question.id]
    if (typeof value === 'string' && question.answerIds.includes(value)) clean[question.id] = value
  }
  return clean
}

/**
 * Draf jawaban di Submission.draftAnswers: { idSoal: { a: idOpsi | null, t: waktu dipilih (ms) } }.
 * t dipakai supaya kiriman yang lebih lama tidak menimpa pilihan yang lebih baru.
 */
export type DraftAnswers = Record<string, { a: string | null; t: number }>

export function readDraft(value: unknown): DraftAnswers {
  const draft: DraftAnswers = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return draft
  for (const [questionId, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object') continue
    const { a, t } = entry as { a?: unknown; t?: unknown }
    if ((typeof a === 'string' || a === null) && typeof t === 'number') draft[questionId] = { a, t }
  }
  return draft
}

/** Pilihan dari draf dalam bentuk { idSoal: idOpsi }, hanya yang sah untuk soal kuis ini. */
export function draftToAnswers(questions: GradingQuestion[], value: unknown): Record<string, string> {
  const draft = readDraft(value)
  return cleanAnswers(questions, Object.fromEntries(Object.entries(draft).map(([q, entry]) => [q, entry.a])))
}

interface Pick {
  questionId: string
  answerId: string | null
  at: number
}

/**
 * Menggabungkan pilihan baru ke draf: per soal, yang waktunya paling baru menang.
 * Pilihan untuk soal atau opsi di luar kuis ini dibuang. Waktu di masa depan dipotong ke sekarang.
 */
export function mergePicks(questions: GradingQuestion[], current: unknown, picks: Pick[], now: number): DraftAnswers {
  const draft = readDraft(current)
  for (const pick of picks) {
    const question = questions.find((q) => q.id === pick.questionId)
    if (!question) continue
    if (pick.answerId !== null && !question.answerIds.includes(pick.answerId)) continue
    const at = Math.min(pick.at, now)
    const existing = draft[pick.questionId]
    if (!existing || existing.t <= at) draft[pick.questionId] = { a: pick.answerId, t: at }
  }
  return draft
}

interface GradedAttempt {
  attemptId: string
  studentId: string
  quiz: { id: string; subjectId: string; teacherId: string }
  result: GradingResult
  submittedAt: Date
}

/**
 * Menulis hasil penilaian di dalam transaksi: Submission, QuizAnswer, dan Grade (SRS 4.3).
 * false bila pengerjaan ini sudah dinilai lebih dulu (kiriman ganda atau penilaian otomatis bersamaan).
 */
async function writeGradedAttempt(
  tx: Prisma.TransactionClient,
  { attemptId, studentId, quiz, result, submittedAt }: GradedAttempt,
) {
  // Syarat submittedAt null membuat penilaian yang bersamaan hanya diterima sekali.
  const updated = await tx.submission.updateMany({
    where: { id: attemptId, submittedAt: null },
    data: {
      submittedAt,
      score: result.roundedScore,
      gradedAt: new Date(),
      gradedBy: null,
      isLate: false,
      draftAnswers: Prisma.DbNull,
    },
  })
  if (updated.count === 0) return false

  await tx.quizAnswer.createMany({
    data: result.answers.map((answer) => ({
      submissionId: attemptId,
      questionId: answer.questionId,
      answerId: answer.answerId,
      isCorrect: answer.isCorrect,
    })),
  })

  await tx.grade.create({
    data: {
      studentId,
      subjectId: quiz.subjectId,
      quizId: quiz.id,
      score: result.roundedScore,
      maxScore: 100,
      percentage: result.finalScore,
      teacherId: quiz.teacherId,
    },
  })
  return true
}

/** Penilaian dari jawaban yang dikirim siswa. false bila sudah dinilai lebih dulu. */
export function recordGradedAttempt(attempt: GradedAttempt) {
  return prisma.$transaction((tx) => writeGradedAttempt(tx, attempt))
}

/**
 * Mengunci baris pengerjaan sampai transaksi selesai, supaya penyimpanan draf dan penilaian otomatis
 * tidak saling menyalip. null bila baris tidak ada.
 */
export async function lockAttempt(tx: Prisma.TransactionClient, attemptId: string) {
  const rows = await tx.$queryRaw<{ draftAnswers: unknown; submittedAt: Date | null }[]>`
    SELECT "draftAnswers", "submittedAt" FROM "Submission" WHERE id = ${attemptId} FOR UPDATE`
  return rows[0] ?? null
}

/**
 * Pengerjaan yang waktunya sudah habis tetapi tidak pernah dikirim (perangkat mati, browser ditutup)
 * dinilai dari jawaban yang sudah tersimpan di server; soal yang belum dijawab dihitung salah (KT-20 a).
 * Dipanggil sebelum daftar kuis dan nilai dibaca, jadi nilainya muncul tanpa penjadwal terpisah.
 * Waktu kirim dicatat sama dengan batas waktu. Galat per pengerjaan dicatat dan tidak menggagalkan daftar.
 */
export async function gradeExpiredAttempts(where: Prisma.SubmissionWhereInput) {
  const candidates = await prisma.submission.findMany({
    where: {
      AND: [where, { quizId: { not: null }, startedAt: { not: null }, submittedAt: null, quiz: { timeLimit: { not: null } } }],
    },
    select: {
      id: true,
      studentId: true,
      startedAt: true,
      quiz: { select: { id: true, subjectId: true, teacherId: true, timeLimit: true, questions: questionsWithKeys } },
    },
  })

  const now = Date.now()
  for (const attempt of candidates) {
    const { quiz, startedAt } = attempt
    if (!quiz || !startedAt || !isAttemptExpired(startedAt, quiz.timeLimit, now)) continue
    const questions = toGradingQuestions(quiz)
    if (!questions) continue
    try {
      await prisma.$transaction(async (tx) => {
        // Draf dibaca di dalam transaksi yang mengunci baris: simpanan yang sudah dijawab 200 pasti ikut dinilai.
        const locked = await lockAttempt(tx, attempt.id)
        if (!locked || locked.submittedAt) return
        await writeGradedAttempt(tx, {
          attemptId: attempt.id,
          studentId: attempt.studentId,
          quiz,
          result: gradeQuiz(questions, draftToAnswers(questions, locked.draftAnswers)),
          submittedAt: attemptDeadline(startedAt, quiz.timeLimit) ?? new Date(now),
        })
      })
    } catch (error) {
      console.error('Error grading expired quiz attempt:', attempt.id, error)
    }
  }
}
