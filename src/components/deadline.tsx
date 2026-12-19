'use client'

import { Check } from 'lucide-react'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { MonoDate } from '@/components/ui/mono-date'
import { StatusText, type Tone } from '@/components/ui/status'
import { dayAndMonth, deadlineInfo, formatDate } from '@/lib/format'

export interface DeadlineStatus {
  tone: Tone
  label: string
  state: 'submitted' | 'overdue' | 'soon' | 'normal'
}

/**
 * Status tenggat untuk siswa (DESIGN.md 2.5 dan 5.3): warna tanggal dan keterangan teksnya.
 * Sudah dikumpulkan: ink. Lewat tenggat: danger. Dua hari atau kurang: due. Selain itu: muted.
 */
export function useDeadlineStatus() {
  const { dict, locale } = useLanguage()
  return (deadline: string, now: number, submittedAt?: string | null): DeadlineStatus => {
    if (submittedAt) {
      return {
        tone: 'ink',
        state: 'submitted',
        label: fill(dict.time.submittedOn, { date: formatDate(submittedAt, locale) }),
      }
    }
    const info = deadlineInfo(deadline, now)
    if (info.state === 'overdue') return { tone: 'danger', state: 'overdue', label: dict.time.overdue }
    let label: string
    if (info.hours < 1) label = dict.time.dueSoon
    else if (info.days < 1) label = fill(dict.time.hoursLeft, { n: info.hours })
    else if (info.days === 1) label = dict.time.oneDayLeft
    else label = fill(dict.time.daysLeft, { n: info.days })
    return info.state === 'soon'
      ? { tone: 'due', state: 'soon', label }
      : { tone: 'muted', state: 'normal', label }
  }
}

/**
 * Label keadaan tenggat. "Sudah dikumpulkan" diberi centang (DESIGN.md 8), selain itu teks saja.
 * Dipakai halaman tugas siswa dan orang tua, supaya statusnya sama persis (FR-ORT-03 c).
 */
export function DeadlineStateLabel({ status }: { status: DeadlineStatus }) {
  return (
    <StatusText tone={status.tone} className="inline-flex items-center gap-1.5">
      {status.state === 'submitted' && <Check className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />}
      {status.label}
    </StatusText>
  )
}

/**
 * Ketepatan waktu tugas yang sudah dikumpulkan: "Terlambat" (danger) atau "Tepat waktu" (ink).
 * Hanya dipasang bila ada pengumpulan. Dipakai halaman tugas siswa dan orang tua (FR-ORT-03 c).
 */
export function SubmissionTiming({ isLate }: { isLate: boolean }) {
  const { dict } = useLanguage()
  return isLate ? (
    <StatusText tone="danger">{dict.status.late}</StatusText>
  ) : (
    <StatusText tone="ink">{dict.status.onTime}</StatusText>
  )
}

/** Petak tanggal tenggat untuk kolom kiri baris daftar, atau angka besar di blok fokus (DESIGN.md 5.3). */
export function DeadlineDate({
  deadline,
  tone = 'ink',
  size = 'row',
  inverse = false,
}: {
  deadline: string
  tone?: Tone
  size?: 'row' | 'focus'
  inverse?: boolean
}) {
  const { locale } = useLanguage()
  const { day, month } = dayAndMonth(deadline, locale)
  return <MonoDate big={day} small={month} tone={tone} size={size} inverse={inverse} />
}

/** Varian untuk kuis, yang tidak punya tenggat: batas waktu dalam menit. */
export function DurationDate({ minutes, inverse = false }: { minutes: number | null; inverse?: boolean }) {
  const { dict } = useLanguage()
  return <MonoDate big={minutes ?? '-'} small={dict.time.minutes} inverse={inverse} />
}
