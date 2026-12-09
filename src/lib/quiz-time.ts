/**
 * Batas waktu pengerjaan kuis (KT-20 a). Dipakai server dan browser, jadi tanpa akses basis data.
 * Browser mengirim otomatis saat hitung mundur habis; server masih menerima kiriman sampai
 * SUBMIT_GRACE_MS setelah batas waktu untuk menutup jeda jaringan.
 */
export const SUBMIT_GRACE_MS = 60 * 1000

/** Waktu habis pengerjaan, atau null bila kuis tanpa batas waktu. */
export function attemptDeadline(startedAt: string | Date, timeLimit: number | null): Date | null {
  if (!timeLimit) return null
  return new Date(new Date(startedAt).getTime() + timeLimit * 60 * 1000)
}

/** Lewat batas waktu ditambah toleransi: kiriman tidak lagi diterima. */
export function isAttemptExpired(startedAt: string | Date, timeLimit: number | null, now: number) {
  const deadline = attemptDeadline(startedAt, timeLimit)
  return deadline !== null && now > deadline.getTime() + SUBMIT_GRACE_MS
}
