import { averagePercentage } from '@/lib/progress'

export interface SubjectGroup<T> {
  /** Id untuk aria-labelledby judul kelompok. */
  id: string
  name: string
  kkm: number
  /** Rata-rata persentase dua desimal, rumus yang sama dengan ringkasan orang tua. */
  average: number
  items: T[]
}

/**
 * Nilai dikelompokkan per mata pelajaran (urut abjad); di dalam kelompok urutan dari API tetap (terbaru di atas).
 * Dipakai rekap nilai siswa dan halaman nilai orang tua, supaya pengelompokan dan rata-ratanya sama (FR-ORT-04 a).
 */
export function groupGradesBySubject<T extends { percentage: number; subject: { name: string; kkm: number } }>(
  grades: T[],
): SubjectGroup<T>[] {
  const map = new Map<string, T[]>()
  for (const grade of grades) {
    map.set(grade.subject.name, [...(map.get(grade.subject.name) ?? []), grade])
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, items], index) => ({
      id: `grades-subject-${index}`,
      name,
      kkm: items[0].subject.kkm,
      average: averagePercentage(items) ?? 0,
      items,
    }))
}
