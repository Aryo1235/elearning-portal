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
  subject: { name: string }
  questions: {
    id: string
    questionText: string
    score: number
    answers: { id: string; answerText: string }[]
  }[]
  submissions: { id: string; score: number | null; submittedAt: string }[]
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
  subject: { name: string }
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
  subject: { name: string }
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
