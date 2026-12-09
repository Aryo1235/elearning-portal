import type { StudentQuiz } from '@/types/api'

/**
 * Keadaan kuis bagi siswa:
 * - todo: belum dimulai
 * - inProgress: sudah dimulai, belum dikirim, masih dalam batas waktu
 * - expired: sudah dimulai, tidak terkirim sampai batas waktu ditambah toleransi habis
 * - done: sudah dikirim dan dinilai
 */
export type QuizState = 'todo' | 'inProgress' | 'expired' | 'done'

export function quizState(quiz: StudentQuiz): QuizState {
  const attempt = quiz.submissions[0]
  if (!attempt) return 'todo'
  if (attempt.submittedAt) return 'done'
  // Dihitung server saat daftar dimuat (jam server), jadi tidak tertipu jam perangkat yang salah.
  if (attempt.expired) return 'expired'
  return 'inProgress'
}

/** Nilai yang ditampilkan: Grade.percentage (2 desimal, KT-03), atau skor bulat bila nilai belum ada. */
export function quizScore(quiz: StudentQuiz): number | null {
  return quiz.grades[0]?.percentage ?? quiz.submissions[0]?.score ?? null
}
