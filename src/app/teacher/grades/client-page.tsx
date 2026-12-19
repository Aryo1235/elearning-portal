'use client'

import { Search } from 'lucide-react'
import { useState } from 'react'
import { AppShell, PageHeader, ShellUser } from '@/components/app-shell'
import { Field, controlClass } from '@/components/ui/field'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { GradeScore } from '@/components/grade-score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { cn } from '@/lib/utils'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDate } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import type { TeacherGrade } from '@/types/api'

/** Kepala kolom tabel (DESIGN.md 5.1): 13px tebal di latar `paper`. */
const th = 'bg-paper px-4 py-3 text-left align-bottom text-[13px] leading-[18px] font-bold whitespace-nowrap text-muted'
// Baseline: nama, judul, angka nilai, dan tanggal sejajar walau ukuran hurufnya berbeda.
const td = 'px-4 py-4 align-baseline'

export default function TeacherGradesClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const t = dict.grades
  const { data, loading, error, reload } = useFetch<TeacherGrade[]>('/api/grades')
  const [query, setQuery] = useState('')

  const all = data ?? []
  const q = query.trim().toLowerCase()
  const grades = all.filter(
    (g) => !q || g.student.user.name.toLowerCase().includes(q) || g.subject.name.toLowerCase().includes(q),
  )
  const itemType = (g: TeacherGrade) => (g.assignment ? t.assignment : t.quiz)
  const itemTitle = (g: TeacherGrade) => g.assignment?.title ?? g.quiz?.title
  // Kelas mapel tempat nilai diperoleh, bukan kelas siswa sekarang (siswa bisa dipindah kelas oleh admin).
  const className = (g: TeacherGrade) => g.subject.class.name

  // Lead berisi fakta dari data: jumlah nilai dan jumlah siswa yang dinilai.
  const studentCount = new Set(all.map((g) => g.student.user.email)).size
  const lead =
    all.length > 0
      ? fill(t.teacherLead, {
          grades: all.length === 1 ? t.countOne : fill(t.countMany, { n: all.length }),
          students: studentCount === 1 ? t.studentCountOne : fill(t.studentCountMany, { n: studentCount }),
        })
      : t.teacherSubtitle

  return (
    <AppShell user={user}>
      <PageHeader title={t.teacherTitle} lead={lead} />

      {loading ? (
        <ListSkeleton rows={5} />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : all.length === 0 ? (
        <EmptyState message={t.teacherEmpty} />
      ) : (
        <div className="space-y-8">
          <div className="max-w-md">
            <Field id="grade-search" label={t.search}>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" strokeWidth={1.9} aria-hidden="true" />
                <input
                  id="grade-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-describedby={q ? 'grade-search-count' : undefined}
                  className={cn(controlClass, 'pl-12')}
                />
              </div>
            </Field>
            <p id="grade-search-count" role="status" className="mt-2 text-sm leading-[22px] text-muted">
              {q && grades.length > 0 ? fill(t.filteredCount, { shown: grades.length, total: all.length }) : ''}
            </p>
          </div>

          {grades.length === 0 ? (
            <EmptyState message={fill(t.noMatch, { q: query.trim() })} />
          ) : (
            <>
              {/* 768px ke atas: tabel terbuka. Bila lebih sempit dari isinya, scroll di wadahnya sendiri dengan kolom nama tetap. */}
              <div className="hidden overflow-x-auto rounded-[18px] border border-line bg-card md:block">
                <table className="w-full min-w-[640px] text-left">
                  <caption className="sr-only">{t.teacherTitle}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className={`${th} sticky left-0 z-10 pl-5`}>
                        {t.colStudent}
                      </th>
                      <th scope="col" className={th}>
                        {t.colClass}
                      </th>
                      <th scope="col" className={th}>
                        {t.colItem}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t.colScore}
                      </th>
                      <th scope="col" className={`${th} pr-5`}>
                        {t.colDate}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map((g) => (
                      <tr key={g.id} className="border-t border-line">
                        <th scope="row" className={`${td} sticky left-0 z-10 bg-card pl-5 text-left font-normal`}>
                          <p className="font-bold text-ink">{g.student.user.name}</p>
                          <p className="text-sm leading-[22px] text-muted">{g.student.user.email}</p>
                        </th>
                        <td className={`${td} whitespace-nowrap text-ink`}>{className(g)}</td>
                        <td className={td}>
                          <p className="text-ink">{itemTitle(g)}</p>
                          <p className="text-sm leading-[22px] text-muted">
                            {itemType(g)}
                            <span aria-hidden="true"> · </span>
                            {g.subject.name}
                          </p>
                        </td>
                        <td className={`${td} text-right`}>
                          <GradeScore value={g.percentage} kkm={g.subject.kkm} align="right" />
                        </td>
                        <td className={`${td} pr-5 font-bold text-sm leading-[22px] whitespace-nowrap text-muted tabular-nums`}>
                          {formatDate(g.createdAt, locale)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Di bawah 768px: baris bertumpuk. */}
              <RowList className="md:hidden" label={t.teacherTitle}>
                {grades.map((g) => {
                  const { day, month } = dayAndMonth(g.createdAt, locale)
                  return (
                    <Row
                      key={g.id}
                      titleAs="p"
                      leading={<MonoDate big={day} small={month} />}
                      title={g.student.user.name}
                      meta={
                        <>
                          <span className="block">
                            {className(g)}
                            <span aria-hidden="true"> · </span>
                            {g.subject.name}
                          </span>
                          <span className="block text-ink">
                            {itemType(g)}: {itemTitle(g)}
                          </span>
                          <span className="sr-only">{formatDate(g.createdAt, locale)}</span>
                        </>
                      }
                      status={<GradeScore value={g.percentage} kkm={g.subject.kkm} align="right" />}
                    />
                  )
                })}
              </RowList>
            </>
          )}
        </div>
      )}
    </AppShell>
  )
}
