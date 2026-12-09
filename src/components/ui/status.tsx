import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Warna status (DESIGN.md 2.3). Status selalu teks berwarna dengan kata yang jelas,
 * tanpa latar dan tanpa kapsul.
 * - ink: selesai, tuntas, informasi
 * - due: tenggat 2 hari atau kurang, belum dikumpulkan (satu-satunya warna hangat)
 * - danger: terlambat, gagal, error
 * - muted: keterangan netral (mis. "Sisa 5 hari")
 */
export type Tone = 'ink' | 'due' | 'danger' | 'muted'

export const toneText: Record<Tone, string> = {
  ink: 'text-ink',
  due: 'text-due',
  danger: 'text-danger',
  muted: 'text-muted',
}

export function StatusText({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('text-sm leading-[22px] font-medium', toneText[tone], className)}>{children}</span>
}
