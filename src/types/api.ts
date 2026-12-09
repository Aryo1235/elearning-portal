/** Bentuk respons API yang dipakai halaman. Mengikuti `include`/`select` di src/app/api. */

export type SubmissionType = 'TEXT' | 'FILE' | 'BOTH'

export interface StudentAssignment {
  id: string
  title: string
  description: string | null
  instructions: string | null
  deadline: string
  maxScore: number
  submissionType: SubmissionType
  teacher: { name: string }
  subject: { name: string }
  submissions: { id: string; submittedAt: string; score: number | null }[]
}

export interface TeacherAssignment {
  id: string
  title: string
  description: string | null
  deadline: string
  maxScore: number
  submissionType: SubmissionType
  isActive: boolean
  subject: { name: string }
  class: { name: string; gradeLevel: number }
  submissions: { id: string; score: number | null }[]
}

export interface StudentQuiz {
  id: string
  title: string
  description: string | null
  timeLimit: number | null
  maxScore: number
  teacher: { name: string }
  subject: { name: string; kkm: number }
  /** Jumlah soal aktif. Soalnya sendiri baru dikirim saat mulai (QuizStart). */
  _count: { questions: number }
  /** Pengerjaan siswa ini: submittedAt null berarti masih dikerjakan. */
  submissions: {
    id: string
    score: number | null
    startedAt: string | null
    submittedAt: string | null
    /** Belum dikirim dan sudah lewat batas waktu + toleransi menurut jam server. */
    expired: boolean
  }[]
  /** Nilai kuis siswa ini; percentage adalah nilai yang ditampilkan (KT-03). */
  grades: { percentage: number }[]
}

/** Respons POST /api/quizzes/[id]/start. Tanpa kunci jawaban. */
export interface QuizStart {
  submissionId: string
  startedAt: string
  deadline: string | null
  serverNow: string
  /** Jawaban yang sudah tersimpan di server (id soal ke id opsi). */
  savedAnswers: Record<string, string>
  questions: { id: string; questionText: string; answers: { id: string; answerText: string }[] }[]
}

/** Respons PUT /api/quizzes/[id]/answers: seluruh pilihan yang kini tersimpan di server. */
export interface QuizSaved {
  savedAnswers: Record<string, string>
  savedAt: string
}

/** Respons POST /api/quizzes/[id]/submit. */
export interface QuizResult {
  correct: number
  total: number
  score: number
  kkm: number
  passed: boolean
  submittedAt: string
}

export interface TeacherQuiz {
  id: string
  title: string
  description: string | null
  timeLimit: number | null
  maxScore: number
  passingScore: number
  isActive: boolean
  subject: { name: string }
  class: { name: string; gradeLevel: number }
  _count: { submissions: number; questions: number }
}

export interface StudentGrade {
  id: string
  score: number
  maxScore: number
  percentage: number
  createdAt: string
  subject: { name: string; kkm: number }
  assignment: { title: string } | null
  quiz: { title: string } | null
  teacher: { name: string }
}

export interface TeacherGrade {
  id: string
  score: number
  maxScore: number
  percentage: number
  createdAt: string
  student: { user: { name: string; email: string }; classes: { name: string }[] }
  subject: { name: string; kkm: number }
  assignment: { title: string } | null
  quiz: { title: string } | null
}

export interface Material {
  id: string
  title: string
  description: string | null
  content: string | null
  fileUrl: string | null
  fileType: string | null
  status: 'DRAFT' | 'PUBLISHED'
  createdAt: string
  subject: { name: string; class: { name: string; gradeLevel: number } }
  teacher: { name: string }
}

export interface TeacherOptions {
  subjects: { id: string; name: string; classId: string }[]
  classes: { id: string; name: string; gradeLevel: number }[]
}
