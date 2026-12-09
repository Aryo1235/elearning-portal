const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

/** Batas "tenggat dekat" menurut DESIGN.md 6.6: dua hari atau kurang. */
const SOON_LIMIT = 2 * DAY

export type DeadlineState = 'overdue' | 'soon' | 'normal'

export interface DeadlineInfo {
  state: DeadlineState
  days: number
  hours: number
}

export function deadlineInfo(deadline: string | Date, now: number): DeadlineInfo {
  const diff = new Date(deadline).getTime() - now
  if (diff < 0) return { state: 'overdue', days: 0, hours: 0 }
  return {
    state: diff <= SOON_LIMIT ? 'soon' : 'normal',
    days: Math.floor(diff / DAY),
    hours: Math.floor(diff / HOUR),
  }
}

export function formatDate(value: string | Date, locale: string) {
  return new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(value: string | Date, locale: string) {
  return new Date(value).toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function dayAndMonth(value: string | Date, locale: string) {
  const date = new Date(value)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString(locale, { month: 'short' }).replace('.', ''),
  }
}

/** Dua huruf awal nama untuk avatar inisial. */
export function initials(name: string | null | undefined) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const second = parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] ?? '')
  return (first + second).toUpperCase()
}
