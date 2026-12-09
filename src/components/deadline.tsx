'use client'

import { fill, useLanguage } from '@/contexts/LanguageContext'
import { MonoDate } from '@/components/ui/mono-date'
import type { Tone } from '@/components/ui/status'
import { dayAndMonth, deadlineInfo, formatDate } from '@/lib/format'

export interface DeadlineStatus {
  tone: Tone
  label: string
  state: 'submitted' | 'overdue' | 'soon' | 'normal'
}

/**
 * Status tenggat untuk siswa (DESIGN.md 2.3 dan 7): warna tanggal dan keterangan teksnya.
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

/** Tanggal tenggat dalam DM Mono untuk kolom kiri baris daftar atau blok fokus. */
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
