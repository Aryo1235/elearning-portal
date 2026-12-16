/** Batas panjang isian, dipakai bersama oleh skema zod di server dan atribut maxLength di form. */
export const MATERIAL_LIMITS = {
  title: 200,
  description: 2000,
  content: 50000,
  link: 2000,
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

/** Batas isian tugas, dipakai bersama oleh skema zod di server dan form guru. */
export const ASSIGNMENT_LIMITS = {
  title: 200,
  description: 2000,
  instructions: 10000,
  minMaxScore: 1,
  maxMaxScore: 1000,
  /** Jawaban teks siswa saat mengumpulkan tugas (FR-SIS-04). */
  answerText: 20000,
  /** Nama berkas dari perangkat pengguna, sebelum dirapikan. */
  fileName: 500,
  /** Umpan balik guru saat menilai tugas (FR-GRU-08). */
  feedback: 5000,
} as const

/** Batas isian kelas (FR-ADM-06), dipakai bersama oleh skema zod di server dan form admin. */
export const CLASS_LIMITS = {
  name: 50,
  /** Tingkat MTs: VII, VIII, IX disimpan sebagai 7, 8, 9 (KT-07 a). */
  gradeLevels: [7, 8, 9],
} as const

/** Batas isian mata pelajaran (FR-ADM-05), dipakai bersama oleh skema zod di server dan form admin. */
export const SUBJECT_LIMITS = {
  name: 100,
  description: 500,
  /** KKM per mapel, skala 0-100 (KT-13). 75 adalah angka sementara sampai sekolah memberi angka resmi. */
  minKkm: 0,
  maxKkm: 100,
  defaultKkm: 75,
} as const

/** Batas isian akun guru, siswa, dan orang tua (FR-ADM-02, FR-ADM-03), dipakai bersama oleh server dan form admin. */
export const USER_LIMITS = {
  name: 100,
  /** Panjang maksimal alamat email menurut RFC 5321. */
  email: 254,
  /** bcrypt hanya membaca 72 byte pertama; password yang lebih panjang ditolak supaya sisanya tidak diam-diam diabaikan. */
  passwordMaxBytes: 72,
  /** Batas teknis jumlah anak yang dihubungkan atau dilepas dalam satu kali simpan (FR-ADM-04), bukan aturan sekolah. */
  childrenPerSave: 50,
} as const
