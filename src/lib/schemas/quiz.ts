import { z } from 'zod'
import { QUIZ_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul, isWellFormedText } from '@/lib/schemas/text'

/** null dan string kosong dari form diperlakukan sama dengan tidak diisi. */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value

/** Teks wajib yang dipangkas. Karakter NUL dan surrogate tunggal ditolak (lihat `schemas/text.ts`). */
const requiredText = (max: number, message: string) =>
  z
    .string({ error: message })
    .trim()
    .min(1, message)
    .max(max)
    .refine(hasNoNul, NO_NUL_MESSAGE)
    .refine(isWellFormedText, NO_NUL_MESSAGE)

const answerSchema = z.object({
  answerText: requiredText(QUIZ_LIMITS.answerText, 'Option text is required'),
  isCorrect: z.boolean({ error: 'isCorrect must be true or false' }),
})

const questionSchema = z
  .object({
    questionText: requiredText(QUIZ_LIMITS.questionText, 'Question text is required'),
    // Hanya pilihan ganda (KT-01). Field boleh tidak dikirim.
    questionType: z
      .literal('MULTIPLE_CHOICE', { error: 'Only multiple choice questions are supported' })
      .default('MULTIPLE_CHOICE'),
    answers: z
      .array(answerSchema, { error: 'Options are required' })
      .min(QUIZ_LIMITS.minOptions, `Each question needs at least ${QUIZ_LIMITS.minOptions} options`)
      .max(QUIZ_LIMITS.maxOptions, `Each question can have at most ${QUIZ_LIMITS.maxOptions} options`),
  })
  .superRefine((question, ctx) => {
    const keys = question.answers.filter((a) => a.isCorrect).length
    if (keys !== 1) {
      ctx.addIssue({ code: 'custom', path: ['answers'], message: 'Each question needs exactly one correct option' })
    }
    const texts = question.answers.map((a) => a.answerText.toLocaleLowerCase())
    if (new Set(texts).size !== texts.length) {
      ctx.addIssue({ code: 'custom', path: ['answers'], message: 'Options in one question must be different' })
    }
  })

const descriptionSchema = z
  .string()
  .trim()
  .max(QUIZ_LIMITS.description)
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)

const timeLimitSchema = z.coerce
  .number({ error: 'Time limit must be a number of minutes' })
  .int('Time limit must be a whole number of minutes')
  .min(1, 'Time limit must be at least 1 minute')
  .max(QUIZ_LIMITS.maxTimeLimit, `Time limit can be at most ${QUIZ_LIMITS.maxTimeLimit} minutes`)

const questionsSchema = z
  .array(questionSchema, { error: 'Questions are required' })
  .min(1, 'A quiz needs at least one question')
  .max(QUIZ_LIMITS.maxQuestions, `A quiz can have at most ${QUIZ_LIMITS.maxQuestions} questions`)

// maxScore, passingScore, dan Question.score dari klien diabaikan (zod membuang field yang tidak dikenal):
// nilai kuis selalu 0-100 tanpa bobot (KT-02), KKM ikut mapel (KT-13).
export const createQuizSchema = z.object({
  title: requiredText(QUIZ_LIMITS.title, 'Title is required'),
  description: z.preprocess(blankToUndefined, descriptionSchema.optional()),
  subjectId: z.string({ error: 'Subject is required' }).min(1, 'Subject is required'),
  timeLimit: z.preprocess(blankToUndefined, timeLimitSchema.optional()),
  questions: questionsSchema,
})

/** Saat mengubah, null dan string kosong berarti dikosongkan; field yang tidak dikirim tidak berubah. */
const blankToNull = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? null : value

/**
 * Ubah kuis (FR-GRU-05 e). Semua field opsional. Mapel dan kelas tidak bisa dipindah.
 * Soal (diganti seluruhnya) dan batas waktu hanya boleh diubah selama belum ada siswa yang mengerjakan (KT-21);
 * aturan itu diperiksa di route karena butuh basis data.
 */
export const updateQuizSchema = z
  .object({
    title: requiredText(QUIZ_LIMITS.title, 'Title is required').optional(),
    description: z.preprocess(blankToNull, descriptionSchema.nullable()).optional(),
    timeLimit: z.preprocess(blankToNull, timeLimitSchema.nullable()).optional(),
    isActive: z.boolean({ error: 'isActive must be true or false' }).optional(),
    questions: questionsSchema.optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), 'Nothing to update')

export type QuestionInput = z.infer<typeof questionSchema>

export type CreateQuizInput = z.infer<typeof createQuizSchema>

/**
 * Jawaban siswa: id soal ke id opsi (null = dikosongkan). Dipakai saat menyimpan draf dan saat mengirim.
 * Skor, jumlah benar, atau field lain dari klien diabaikan (SRS 4.4 butir 4).
 */
export const quizAnswersSchema = z.object({
  answers: z
    .record(z.string(), z.string().nullable(), { error: 'answers must map question ids to option ids' })
    .refine((answers) => Object.keys(answers).length <= 500, 'Too many answers'),
})

/**
 * Pilihan yang disimpan selama kuis dikerjakan. at = kapan dipilih (milidetik, jam server menurut perkiraan
 * browser), supaya kiriman lama dari tab atau perangkat lain tidak menimpa pilihan yang lebih baru.
 */
export const quizPicksSchema = z.object({
  picks: z
    .array(
      z.object({
        questionId: z.string({ error: 'questionId is required' }),
        answerId: z.string().nullable(),
        at: z.number({ error: 'at must be a timestamp in milliseconds' }).int().nonnegative(),
      }),
      { error: 'picks must be a list' },
    )
    .max(500, 'Too many picks'),
})
