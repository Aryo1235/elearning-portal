'use client'

import { Score } from '@/components/ui/score'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatScore } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Nilai 0-100 beserta ketuntasannya terhadap KKM mata pelajaran (KT-13).
 * align="right" berlaku mulai 640px; di ponsel nilai dan labelnya rata kiri mengikuti baris.
 * Tuntas memakai warna ink, belum tuntas memakai danger (DESIGN.md 2.5); KKM disebut untuk pembaca layar.
 */
export function GradeScore({ value, kkm, align = 'left' }: { value: number; kkm: number; align?: 'left' | 'right' }) {
  const { dict } = useLanguage()
  const passed = value >= kkm
  return (
    <div className={cn('flex flex-col', align === 'right' ? 'items-start sm:items-end sm:text-right' : 'items-start')}>
      <Score value={value} max={100} size="md" />
      <StatusText tone={passed ? 'ink' : 'danger'} className="whitespace-nowrap">
        {passed ? dict.grades.passed : dict.grades.notPassed}
        <span className="sr-only">, {fill(dict.grades.kkm, { n: kkm })}</span>
      </StatusText>
    </div>
  )
}

/**
 * Nilai di dalam cincin (DESIGN.md 5.5) untuk kolom kiri baris nilai: cincin teal bila tuntas, merah bila belum.
 * Angka di dalam cincin bisa dibaca pembaca layar; KKM dan ketuntasan disebut di label status baris.
 */
export function GradeRing({ value, kkm }: { value: number; kkm: number }) {
  const { locale } = useLanguage()
  const passed = value >= kkm
  return (
    <span
      className={cn(
        'flex size-[52px] shrink-0 items-center justify-center rounded-full border-4 bg-card text-base font-extrabold tracking-[-0.02em] text-ink tabular-nums',
        passed ? 'border-ink' : 'border-danger',
      )}
    >
      {formatScore(value, locale)}
      <span className="sr-only">/100</span>
    </span>
  )
}

/** Label ketuntasan untuk baris yang nilainya sudah tampil di <GradeRing>. */
export function PassLabel({ value, kkm }: { value: number; kkm: number }) {
  const { dict } = useLanguage()
  const passed = value >= kkm
  return (
    <StatusText tone={passed ? 'ink' : 'danger'} className="whitespace-nowrap">
      {passed ? dict.grades.passed : dict.grades.notPassed}
      <span className="sr-only">, {fill(dict.grades.kkm, { n: kkm })}</span>
    </StatusText>
  )
}
