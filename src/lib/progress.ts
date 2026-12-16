/**
 * Hitungan ringkas perkembangan belajar. Fungsi murni supaya halaman siswa dan orang tua
 * memakai rumus yang sama (FR-ORT-04: nilai yang dilihat orang tua sama dengan yang dilihat siswa).
 */

/** Rata-rata persentase nilai, dua desimal seperti nilainya sendiri (KT-03). null bila belum ada nilai. */
export function averagePercentage(grades: { percentage: number }[]): number | null {
  if (grades.length === 0) return null
  return Math.round((grades.reduce((sum, g) => sum + g.percentage, 0) / grades.length) * 100) / 100
}

/**
 * Ketuntasan tugas (FR-ORT-03): dikumpulkan / jumlah tugas x 100, dua desimal.
 * null bila kelas belum punya tugas, supaya tidak tampil sebagai 0% atau 100%.
 */
export function completionPercentage(submitted: number, total: number): number | null {
  if (total <= 0) return null
  return Math.round((submitted / total) * 10000) / 100
}

export type ChildAssignmentStatus = 'graded' | 'late' | 'onTime' | 'overdue' | 'pending'

/**
 * Status satu tugas bagi orang tua, sejalan dengan yang dilihat siswa:
 * sudah dinilai, dikumpulkan terlambat, dikumpulkan tepat waktu, lewat tenggat tanpa kiriman, atau belum dikumpulkan.
 */
export function childAssignmentStatus(
  deadline: Date,
  submission: { isLate: boolean; score: number | null } | null | undefined,
  now: number,
): ChildAssignmentStatus {
  if (submission) {
    if (submission.score !== null) return 'graded'
    return submission.isLate ? 'late' : 'onTime'
  }
  return deadline.getTime() < now ? 'overdue' : 'pending'
}
