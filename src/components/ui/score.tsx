'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { formatScore } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Tampilan nilai (DESIGN.md 5.7): angka DM Mono besar lalu "/maks" kecil.
 * Nilai pecahan ditampilkan sampai 2 desimal sesuai bahasa (KT-03).
 * size: "focus" 56px (blok fokus atau ringkasan), "lg" 40px, "md" 28px (baris daftar).
 */
export function Score({
  value,
  max,
  size = 'lg',
  inverse = false,
  className,
}: {
  value: number | null
  max: number
  size?: 'focus' | 'lg' | 'md'
  inverse?: boolean
  className?: string
}) {
  const { locale } = useLanguage()
  const number = {
    focus: 'text-[40px] leading-10 tracking-[-0.04em] sm:text-[56px] sm:leading-[56px]',
    lg: 'text-[32px] leading-8 tracking-[-0.03em] sm:text-[40px] sm:leading-10',
    md: 'text-2xl leading-7 tracking-[-0.02em] sm:text-[28px]',
  }[size]
  return (
    <p className={cn('whitespace-nowrap', inverse ? 'text-secondary' : 'text-ink', className)}>
      <span className={cn('font-mono font-medium tabular-nums', number)}>{value === null ? '-' : formatScore(value, locale)}</span>
      <span className={cn('ml-0.5 font-mono text-base tabular-nums', inverse ? 'text-inverse-muted' : 'text-muted')}>
        /{max}
      </span>
    </p>
  )
}
