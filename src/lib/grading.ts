/**
 * Penilaian otomatis kuis pilihan ganda (skripsi Bab 3.3, SRS Bagian 4).
 *
 *   nilai_akhir = jumlah_benar / total_soal x 100
 *
 * Aturan (SRS 4.4):
 * - total_soal dihitung dari soal aktif di basis data, bukan dari jawaban yang dikirim.
 * - Soal yang tidak dijawab dihitung salah.
 * - Jawaban dibandingkan per id opsi. Id opsi yang bukan milik soal itu dianggap tidak dijawab.
 * - Setiap soal bernilai sama (tanpa bobot).
 *
 * Fungsi ini murni: tidak menyentuh basis data, supaya bisa diuji dengan contoh di skripsi.
 */

export interface GradingQuestion {
  id: string
  /** Id opsi kunci. Kuis yang soalnya tidak punya tepat satu kunci ditolak sebelum sampai ke sini (KT-21). */
  correctAnswerId: string
  /** Semua id opsi milik soal ini. */
  answerIds: string[]
}

/** Jawaban siswa: id soal ke id opsi yang dipilih. Soal yang tidak ada di sini dianggap tidak dijawab. */
export type StudentAnswers = Record<string, string | null | undefined>

export interface GradedAnswer {
  questionId: string
  /** null bila tidak dijawab atau opsi yang dikirim bukan milik soal ini. */
  answerId: string | null
  isCorrect: boolean
}

export interface GradingResult {
  answers: GradedAnswer[]
  correct: number
  total: number
  /** nilai_akhir dengan 2 desimal, disimpan di Grade.percentage dan ditampilkan (KT-03). */
  finalScore: number
  /** nilai_akhir dibulatkan ke bilangan bulat terdekat, disimpan di Submission.score dan Grade.score (KT-03). */
  roundedScore: number
}

export class EmptyQuizError extends Error {
  constructor() {
    super('A quiz without questions cannot be graded')
  }
}

export function gradeQuiz(questions: GradingQuestion[], submitted: StudentAnswers): GradingResult {
  const total = questions.length
  // Pembagian dengan nol dicegah: kuis tanpa soal tidak dinilai (SRS 4.6).
  if (total === 0) throw new EmptyQuizError()

  const answers = questions.map((question): GradedAnswer => {
    const picked = submitted[question.id]
    const answerId = typeof picked === 'string' && question.answerIds.includes(picked) ? picked : null
    return { questionId: question.id, answerId, isCorrect: answerId !== null && answerId === question.correctAnswerId }
  })

  const correct = answers.filter((answer) => answer.isCorrect).length
  return {
    answers,
    correct,
    total,
    // Dihitung dengan bilangan bulat dulu supaya tidak ada galat pecahan biner (mis. 7/9 -> 77.78).
    finalScore: Math.round((correct * 10000) / total) / 100,
    roundedScore: Math.round((correct * 100) / total),
  }
}

/** Tuntas bila nilai_akhir mencapai KKM mapel (KT-13). */
export function isPassing(finalScore: number, kkm: number) {
  return finalScore >= kkm
}
