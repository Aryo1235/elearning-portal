const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

/** Batas "tenggat dekat" menurut DESIGN.md 2.5 dan 5.3: dua hari atau kurang. */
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

/** Nilai untuk input `datetime-local` dalam zona waktu perangkat, mis. "2026-12-20T10:00". */
export function toDateTimeInput(value: string | Date) {
  const date = new Date(value)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}T${two(date.getHours())}:${two(date.getMinutes())}`
}

export function dayAndMonth(value: string | Date, locale: string) {
  const date = new Date(value)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString(locale, { month: 'short' }).replace('.', ''),
  }
}

/** Nilai dengan paling banyak 2 desimal sesuai bahasa (mis. 77,78 atau 77.78); bilangan bulat tanpa desimal. */
export function formatScore(value: number, locale: string) {
  return value.toLocaleString(locale, { maximumFractionDigits: 2 })
}

/** Sisa waktu sebagai mm:ss, atau h:mm:ss bila satu jam atau lebih. */
export function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const two = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`
}

/** Dua huruf awal nama untuk avatar inisial. Gelar di belakang koma ("Dewi Rahmawati, S.Pd.") tidak ikut. */
export function initials(name: string | null | undefined) {
  if (!name) return '?'
  const parts = (name.split(',')[0] || name).trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const second = parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] ?? '')
  return (first + second).toUpperCase()
}

const GRADE_ROMAN: Record<number, string> = { 7: 'VII', 8: 'VIII', 9: 'IX' }

/** Tingkat kelas ditampilkan sebagai VII, VIII, IX (KT-07); angka lain tampil apa adanya. */
export function gradeRoman(gradeLevel: number) {
  return GRADE_ROMAN[gradeLevel] ?? String(gradeLevel)
}

/**
 * Tahun ajaran yang sedang berjalan, mis. "2026/2027". Tahun ajaran sekolah di Indonesia dimulai Juli,
 * jadi Januari sampai Juni masih tahun ajaran yang dimulai tahun sebelumnya. Dipakai sebagai isian awal form.
 */
export function currentAcademicYear(now: Date = new Date()) {
  const start = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1
  return `${start}/${start + 1}`
}
