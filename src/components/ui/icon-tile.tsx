import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Petak ikon (DESIGN.md 8): kotak radius 12 berwarna lembut dengan ikon di tengah. Warnanya membawa arti, bukan hiasan:
 * - ink: informasi biasa, materi, kuis
 * - due: tugas, atau sesuatu yang perlu dikerjakan sekarang (keluarga mustard)
 * - danger: lewat tenggat atau gagal
 * - solid: item yang sedang dibuka (menu aktif)
 * `duotone` mengisi bentuk tertutup ikon dengan warna sedikit lebih tua, dipakai di menu dan angka ringkasan.
 */
export type TileTone = 'ink' | 'due' | 'danger' | 'solid'

const toneClass: Record<TileTone, string> = {
  ink: 'bg-ink-tint text-ink',
  due: 'bg-secondary-tint text-secondary-ink',
  danger: 'bg-danger-tint text-danger',
  solid: 'bg-ink text-secondary-tint',
}

const fillClass: Record<TileTone, string> = {
  ink: 'fill-ink-fill',
  due: 'fill-secondary-fill',
  danger: 'fill-danger-tint',
  solid: 'fill-none',
}

const sizeClass = {
  sm: 'size-9 rounded-[10px] [&>svg]:size-[19px]',
  md: 'size-11 rounded-[12px] [&>svg]:size-[22px]',
  lg: 'size-12 rounded-[13px] [&>svg]:size-6',
}

export function IconTile({
  icon: Icon,
  tone = 'ink',
  size = 'md',
  duotone = false,
  className,
}: {
  icon: LucideIcon
  tone?: TileTone
  size?: keyof typeof sizeClass
  duotone?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center', toneClass[tone], sizeClass[size], className)}
    >
      <Icon strokeWidth={1.9} className={duotone ? fillClass[tone] : undefined} />
    </span>
  )
}
