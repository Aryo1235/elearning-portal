import { initials } from '@/lib/format'

/**
 * Inisial nama dalam lingkaran untuk baris yang mewakili orang (siswa, akun pengguna). Bukan foto: aplikasi tidak
 * menyimpan foto profil, jadi inisial adalah penanda yang jujur. Disembunyikan dari pembaca layar karena nama sudah
 * dibacakan di judul baris.
 */
export function PersonAvatar({ name }: { name: string | null | undefined }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink-tint text-sm font-extrabold text-ink"
    >
      {initials(name)}
    </span>
  )
}
