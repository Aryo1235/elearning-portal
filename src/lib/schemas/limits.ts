/** Batas panjang isian, dipakai bersama oleh skema zod di server dan atribut maxLength di form. */
export const MATERIAL_LIMITS = {
  title: 200,
  description: 2000,
  content: 50000,
} as const

/** Batas isian kuis, dipakai bersama oleh skema zod di server dan form guru. */
export const QUIZ_LIMITS = {
  title: 200,
  description: 2000,
  questionText: 2000,
  answerText: 500,
  minOptions: 2,
  maxOptions: 6,
  maxQuestions: 100,
  maxTimeLimit: 300,
} as const
