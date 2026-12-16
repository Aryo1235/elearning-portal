/** Bentuk respons API yang dipakai halaman. Mengikuti `include`/`select` di src/app/api. */

import type { ChildAssignmentStatus } from '@/lib/progress'

export type SubmissionType = 'TEXT' | 'FILE' | 'BOTH'

export interface StudentAssignment {
  id: string
  title: string
  description: string | null
  instructions: string | null
  attachmentUrl: string | null
  deadline: string
  maxScore: number
  submissionType: SubmissionType
  teacher: { name: string }
  subject: { name: string }
  /** Paling banyak satu: pengumpulan siswa ini (KT-06 a). */
  submissions: {
    id: string
    submittedAt: string
    isLate: boolean
    submissionText: string | null
    fileUrl: string | null
    score: number | null
    feedback: string | null
  }[]
}

export interface TeacherAssignment {
  id: string
  title: string
  description: string | null
  deadline: string
  maxScore: number
  submissionType: SubmissionType
  attachmentUrl: string | null
  isActive: boolean
  subject: { name: string }
  class: { name: string; gradeLevel: number }
  submissions: { id: string; score: number | null; isLate: boolean }[]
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

/** Respons GET dan PATCH /api/quizzes/[id]: kuis lengkap dengan kunci, hanya untuk guru pemilik. */
export interface TeacherQuizDetail {
  id: string
  title: string
  description: string | null
  timeLimit: number | null
  isActive: boolean
  class: { name: string }
  subject: { name: string }
  /** Jumlah pengerjaan (termasuk yang belum dikirim). Lebih dari 0 berarti soal terkunci (KT-21). */
  _count: { submissions: number }
  questions: { id: string; questionText: string; answers: { id: string; answerText: string; isCorrect: boolean }[] }[]
}

/** Respons GET /api/quizzes/[id]/results (FR-GRU-07). */
export interface QuizResults {
  quiz: {
    id: string
    title: string
    timeLimit: number | null
    isActive: boolean
    createdAt: string
    questionCount: number
    class: { name: string }
    subject: { name: string; kkm: number }
  }
  results: QuizStudentResult[]
}

export interface QuizStudentResult {
  studentId: string
  name: string
  email: string
  /** submitted: sudah dinilai; inProgress: dimulai, belum dikirim, waktu belum habis; notStarted: belum mengerjakan. */
  status: 'submitted' | 'inProgress' | 'notStarted'
  startedAt: string | null
  submittedAt: string | null
  correct: number | null
  total: number | null
  /** Nilai yang sama dengan yang dilihat siswa (Grade.percentage, 2 desimal). */
  score: number | null
  passed: boolean | null
  /** Dinilai server dari jawaban tersimpan karena waktu habis tanpa dikirim (KT-20 a). */
  gradedAtTimeUp: boolean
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
  /** `class` adalah kelas mapel tempat nilai diperoleh, tetap benar walau siswa sudah dipindah kelas. */
  subject: { name: string; kkm: number; class: { name: string } }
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

/** GET /api/assignments/[id]/submissions: pengumpulan satu tugas untuk guru pemiliknya (FR-GRU-08). */
export interface AssignmentSubmissions {
  assignment: {
    id: string
    title: string
    description: string | null
    instructions: string | null
    attachmentUrl: string | null
    deadline: string
    maxScore: number
    submissionType: SubmissionType
    isActive: boolean
    class: { name: string }
    subject: { name: string }
  }
  students: AssignmentStudentRow[]
}

export interface AssignmentStudentRow {
  studentId: string
  name: string
  email: string
  /** null bila siswa belum mengumpulkan. */
  submission: {
    id: string
    submittedAt: string
    isLate: boolean
    submissionText: string | null
    fileUrl: string | null
    score: number | null
    feedback: string | null
    gradedAt: string | null
  } | null
}

/** Kelas anak di API orang tua. */
export interface ChildClass {
  id: string
  name: string
  gradeLevel: number
}

/** GET /api/parent/children: anak yang tertaut ke orang tua (KT-23 a: boleh lebih dari satu). */
export interface ParentChild {
  id: string
  name: string
  classes: ChildClass[]
}

/** GET /api/parent/children/[studentId]/progress (FR-ORT-02). */
export interface ChildProgress {
  child: ParentChild
  materials: { published: number }
  quizzes: { total: number; done: number; notDone: number }
  assignments: ChildAssignmentSummary
  /** average: rata-rata persentase dua desimal, null bila belum ada nilai. */
  grades: { count: number; average: number | null }
}

/** completion: dikumpulkan / total x 100 (dua desimal), null bila belum ada tugas (FR-ORT-03). */
export interface ChildAssignmentSummary {
  total: number
  submitted: number
  completion: number | null
}

export type { ChildAssignmentStatus }

/** GET /api/parent/children/[studentId]/assignments (FR-ORT-03). Tanpa isi jawaban siswa. */
export interface ChildAssignments {
  child: ParentChild
  summary: ChildAssignmentSummary
  assignments: {
    id: string
    title: string
    deadline: string
    maxScore: number
    subject: { name: string }
    teacher: { name: string }
    status: ChildAssignmentStatus
    submittedAt: string | null
    isLate: boolean
    score: number | null
    feedback: string | null
  }[]
}

/** GET /api/parent/children/[studentId]/grades (FR-ORT-04): nilai siswa ditambah umpan balik tugas. */
export interface ChildGrades {
  child: ParentChild
  grades: (StudentGrade & { feedback: string | null })[]
}

/** GET `/api/admin/classes` (FR-ADM-06). `content` = jumlah materi, tugas, dan kuis kelas itu. */
export interface AdminClass {
  id: string
  name: string
  gradeLevel: number
  academicYear: string
  isActive: boolean
  counts: { students: number; subjects: number; content: number }
}

/** Mapel di halaman kelola mapel admin (FR-ADM-05). `teacherId` mengacu ke TeacherProfile.id (B3). */
export interface AdminSubject {
  id: string
  name: string
  description: string | null
  kkm: number
  isActive: boolean
  classId: string
  teacherId: string | null
  /** Jumlah data yang membuat mapel tidak bisa dihapus atau dipindah kelas (KT-26). */
  counts: { content: number; grades: number }
}

/** Pilihan kelas di halaman mapel admin. */
export interface AdminSubjectClass {
  id: string
  name: string
  gradeLevel: number
  academicYear: string
  isActive: boolean
}

/** Pilihan guru pengampu: `id` adalah TeacherProfile.id; akun nonaktif tidak bisa dipilih untuk mapel baru. */
export interface AdminTeacherOption {
  id: string
  name: string
  email: string
  isActive: boolean
}

/** GET /api/admin/subjects: semua mapel beserta pilihan kelas dan guru untuk form. */
export interface AdminSubjectsData {
  subjects: AdminSubject[]
  classes: AdminSubjectClass[]
  teachers: AdminTeacherOption[]
}

/** Role akun yang dikelola di halaman akun admin. Akun admin tidak tampil dan tidak bisa diubah dari sana. */
export type AdminUserRole = 'TEACHER' | 'STUDENT' | 'PARENT'

/** Akun di halaman kelola akun admin (FR-ADM-02, FR-ADM-03). `id` adalah User.id. */
export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminUserRole
  isActive: boolean
  /** Siswa: kelasnya (KT-07, satu kelas aktif per siswa). null bila belum punya kelas atau bukan siswa. */
  classId: string | null
  /** Orang tua: akun siswa (User.id) yang terhubung (FR-ADM-04). Kosong untuk role lain. */
  childIds: string[]
  /**
   * Jumlah data per role. Guru: `subjects` (mapel yang diampu), `content` (materi, tugas, kuis buatannya),
   * `reviews` (pengumpulan yang dinilai dan nilai yang diberikan). Siswa: `submissions`, `grades`, `links` (orang
   * tua terhubung). Orang tua: `links` (anak terhubung). Dipakai untuk aturan hapus (KT-26).
   */
  counts: { subjects: number; content: number; reviews: number; submissions: number; grades: number; links: number }
}

/** GET /api/admin/users: akun guru, siswa, dan orang tua beserta pilihan kelas untuk siswa. */
export interface AdminUsersData {
  users: AdminUser[]
  classes: AdminSubjectClass[]
}

/** Jumlah baris yang aktif dan yang nonaktif. */
export interface CountByStatus {
  active: number
  inactive: number
}

/** GET /api/admin/stats (KT-15 b): angka ringkas Beranda admin, langsung dari database. */
export interface AdminStats {
  accounts: Record<AdminUserRole, CountByStatus>
  classes: CountByStatus
  subjects: CountByStatus
}
