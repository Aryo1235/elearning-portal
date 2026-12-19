import { cn } from '@/lib/utils'
import { Tone, toneText } from './status'

/**
 * Petak tanggal (DESIGN.md 5.3): angka hari tebal di atas singkatan bulan, di dalam petak radius 12
 * yang warnanya mengikuti keadaan (teal biasa, mustard tenggat dekat, merah lewat tenggat), seperti lembar kalender meja.
 * `big` berisi hari (atau durasi kuis), `small` berisi bulan (atau satuan).
 * size "row" untuk baris daftar (petak 52px), "focus" untuk blok fokus (angka 56px tanpa petak, di atas teal).
 */
const tileTone: Record<Tone, string> = {
  ink: 'bg-ink-tint text-ink',
  muted: 'bg-ink-tint text-ink',
  due: 'bg-secondary-tint text-due',
  danger: 'bg-danger-tint text-danger',
}

export function MonoDate({
  big,
  small,
  tone = 'ink',
  size = 'row',
  inverse = false,
  className,
}: {
  big: string | number
  small: string
  tone?: Tone
  size?: 'row' | 'focus'
  inverse?: boolean
  className?: string
}) {
  const value = typeof big === 'number' && big < 10 ? `0${big}` : big
  if (size === 'row') {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'flex size-[52px] shrink-0 flex-col items-center justify-center rounded-[12px]',
          tileTone[tone],
          className,
        )}
      >
        <span className="text-xl leading-5 font-extrabold tracking-[-0.02em] tabular-nums">{value}</span>
        <span className="mt-1 text-[12px] leading-[14px] font-bold">{small}</span>
      </div>
    )
  }
  // Di blok teal, angka memakai mustard (4,51:1, teks besar) sebagai aksen sekunder.
  const color = inverse ? 'text-secondary' : toneText[tone === 'muted' ? 'ink' : tone]
  return (
    <div aria-hidden="true" className={cn('flex shrink-0 flex-col', className)}>
      <span className={cn('text-[40px] leading-10 font-extrabold tracking-[-0.04em] tabular-nums sm:text-[56px] sm:leading-[56px]', color)}>
        {value}
      </span>
      <span className={cn('mt-1 text-[13px] leading-[18px] font-bold', inverse ? 'text-inverse-muted' : 'text-muted')}>
        {small}
      </span>
    </div>
  )
}
