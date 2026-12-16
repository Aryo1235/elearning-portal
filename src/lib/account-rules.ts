import type { AdminUser } from '@/types/api'

/**
 * Akun yang masih punya data belajar hanya bisa dinonaktifkan (KT-26). Guru yang masih mengampu mapel juga ditolak:
 * tanpa penolakan ini mapelnya diam-diam kehilangan guru pengampu (Subject.teacherId SetNull). Akun orang tua
 * selalu bisa dihapus; hubungannya dengan anak ikut terhapus. Dipakai server (hapus akun) dan form admin (tombol
 * hapus), jadi modul ini tidak boleh mengimpor Prisma.
 */
export function userInUse(user: Pick<AdminUser, 'role' | 'counts'>) {
  const { counts } = user
  if (user.role === 'TEACHER') return counts.subjects > 0 || counts.content > 0 || counts.reviews > 0
  if (user.role === 'STUDENT') return counts.submissions > 0 || counts.grades > 0
  return false
}

/** Kode galat masuk bila server gagal memeriksa akun, dibedakan dari kredensial yang salah. */
export const SIGN_IN_SERVER_ERROR = 'ServerError'
