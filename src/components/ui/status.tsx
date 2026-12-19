import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Warna status (DESIGN.md 5.4). Status adalah label kecil bersudut 8 dengan latar lembut dan kata yang jelas, supaya
 * keadaan baris terbaca sekilas. Arti tidak pernah hanya dari warna: kata di dalamnya selalu menyebut keadaannya.
 * - ink: selesai, tuntas, informasi
 * - due: tenggat 2 hari atau kurang, belum dikerjakan (keluarga mustard)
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

const toneLabel: Record<Tone, string> = {
  ink: 'bg-ink-tint text-ink',
  due: 'bg-secondary-tint text-due',
  danger: 'bg-danger-tint text-danger',
  muted: 'bg-surface text-ink',
}

export function StatusText({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[13px] leading-[18px] font-bold',
        toneLabel[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
