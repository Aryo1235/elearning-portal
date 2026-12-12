'use client'

import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { GradeScore } from '@/components/grade-score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDate } from '@/lib/format'
import { averagePercentage } from '@/lib/progress'
import { useFetch } from '@/lib/use-fetch'
import type { StudentGrade } from '@/types/api'

/** Rata-rata persentase, dibulatkan (rumus yang sama dengan ringkasan orang tua). Dipakai untuk lead dan per mata pelajaran. */
function averageOf(grades: StudentGrade[]) {
  return averagePercentage(grades) ?? 0
}

/** Kelompok per mata pelajaran (urut abjad); urutan di dalam kelompok tetap terbaru di atas dari API. */
function groupBySubject(grades: StudentGrade[]) {
  const map = new Map<string, StudentGrade[]>()
  for (const grade of grades) {
    map.set(grade.subject.name, [...(map.get(grade.subject.name) ?? []), grade])
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, items], index) => ({ id: `grades-subject-${index}`, name, items, kkm: items[0].subject.kkm }))
}

export default function StudentGradesClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const t = dict.grades
  const { data, loading, error, reload } = useFetch<StudentGrade[]>('/api/grades')

  const grades = data ?? []
  const groups = groupBySubject(grades)

  // Lead berisi fakta dari data: jumlah nilai dan rata-ratanya.
  const lead =
    grades.length > 0
      ? fill(t.studentLead, {
          grades: grades.length === 1 ? t.countOne : fill(t.countMany, { n: grades.length }),
          avg: averageOf(grades),
        })
      : t.studentSubtitle

  return (
    <AppShell user={user}>
      <PageHeader title={t.title} lead={lead} />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} />
      ) : grades.length === 0 ? (
        <EmptyState message={t.studentEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={group.id}>
              <SectionTitle
                id={group.id}
                action={
                  <p className="text-sm leading-[22px] text-muted">
                    {/* Dengan satu mapel, rata-ratanya sama dengan yang sudah disebut di lead. */}
                    {groups.length > 1 && (
                      <>
                        {fill(t.subjectAverage, { avg: averageOf(group.items) })}
                        <span aria-hidden="true"> · </span>
                      </>
                    )}
                    {fill(t.kkm, { n: group.kkm })}
                  </p>
                }
              >
                {group.name}
              </SectionTitle>
              <RowList>
                {group.items.map((grade) => {
                  const { day, month } = dayAndMonth(grade.createdAt, locale)
                  return (
                    <Row
                      key={grade.id}
                      leading={<MonoDate big={day} small={month} />}
                      title={grade.assignment?.title ?? grade.quiz?.title}
                      meta={
                        <>
                          {grade.assignment ? t.assignment : t.quiz}
                          <span aria-hidden="true"> · </span>
                          {grade.quiz ? t.autoGraded : fill(t.gradedBy, { name: grade.teacher.name })}
                          <span className="sr-only">
                            {'. '}
                            {fill(t.gradedOn, { date: formatDate(grade.createdAt, locale) })}
                          </span>
                        </>
                      }
                      status={<GradeScore value={grade.percentage} kkm={grade.subject.kkm} align="right" />}
                    />
                  )
                })}
              </RowList>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  )
}
