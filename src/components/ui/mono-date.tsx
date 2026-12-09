import { cn } from '@/lib/utils'
import { Tone, toneText } from './status'

/**
 * Motif identitas "tanggal mono" (DESIGN.md 7): angka besar DM Mono di atas teks kecil,
 * tanpa kotak, seperti cap tanggal di buku catatan laboratorium.
 * `big` berisi hari (atau durasi kuis), `small` berisi bulan (atau satuan).
 * size "row" untuk baris daftar (28px, ponsel 24px), "focus" untuk blok fokus (56px, ponsel 40px).
 */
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
  // Di blok teal, angka memakai mustard (4,51:1, teks besar) sebagai aksen sekunder.
  const color = inverse ? 'text-secondary' : toneText[tone === 'muted' ? 'ink' : tone]
  return (
    <div aria-hidden="true" className={cn('flex shrink-0 flex-col', size === 'row' ? 'w-14 sm:w-[72px]' : '', className)}>
      <span
        className={cn(
          'font-mono font-medium tabular-nums',
          size === 'row'
            ? 'text-2xl leading-6 tracking-[-0.02em] sm:text-[28px] sm:leading-7'
            : 'text-[40px] leading-10 tracking-[-0.04em] sm:text-[56px] sm:leading-[56px]',
          color,
        )}
      >
        {typeof big === 'number' && big < 10 ? `0${big}` : big}
      </span>
      <span
        className={cn(
          'mt-1 text-[13px] leading-[18px] font-medium',
          inverse ? 'text-inverse-muted' : tone === 'ink' || tone === 'muted' ? 'text-muted' : color,
        )}
      >
        {small}
      </span>
    </div>
  )
}
