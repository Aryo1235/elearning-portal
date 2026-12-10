'use client'

import Link from 'next/link'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { GradeScore } from '@/components/grade-score'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDateTime, formatScore } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import type { QuizResults, QuizStudentResult } from '@/types/api'

/** Kepala kolom bergaya label (DESIGN.md 5.1): 13px 500 `muted`, tanpa latar. */
const th = 'px-4 pb-3 text-left align-bottom text-[13px] leading-[18px] font-medium whitespace-nowrap text-muted'
const td = 'px-4 py-5 align-baseline'

/**
 * Hasil kuis per siswa untuk guru (FR-GRU-07, UJ-38): siswa yang sudah mengerjakan dengan waktu kirim,
 * jumlah benar, dan nilai yang sama dengan yang dilihat siswa; lalu yang sedang dan belum mengerjakan.
 */
export default function QuizResultsClient({ user, quizId }: { user: ShellUser; quizId: string }) {
  const { dict, locale } = useLanguage()
  const t = dict.quizzes
  const { data, loading, error, reload } = useFetch<QuizResults>(`/api/quizzes/${quizId}/results`)

  const byName = (a: QuizStudentResult, b: QuizStudentResult) => a.name.localeCompare(b.name, locale)
  const results = data?.results ?? []
  const submitted = results.filter((r) => r.status === 'submitted').sort(byName)
  const inProgress = results.filter((r) => r.status === 'inProgress').sort(byName)
  const notStarted = results.filter((r) => r.status === 'notStarted').sort(byName)

  const quiz = data?.quiz
  const kkm = quiz?.subject.kkm ?? 0
  const scores = submitted.map((r) => r.score ?? 0)
  const average = scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null
  const passedCount = submitted.filter((r) => r.passed).length

  const lead = quiz && (
    <>
      {fill(t.resultsLead, {
        class: quiz.class.name,
        subject: quiz.subject.name,
        q: quiz.questionCount,
        done: submitted.length,
        total: results.length,
      })}
      {average !== null && (
        <>
          {' '}
          {fill(t.resultsAverage, {
            avg: formatScore(Math.round(average * 100) / 100, locale),
            passed: passedCount,
            done: submitted.length,
            kkm,
          })}
        </>
      )}
      {!quiz.isActive && <span className="mt-2 block text-base leading-[26px] text-muted">{t.resultsInactive}</span>}
    </>
  )

  const correctText = (r: QuizStudentResult) => fill(t.correctOf, { c: r.correct ?? 0, n: r.total ?? 0 })

  return (
    <AppShell user={user}>
      <p className="pt-8 sm:pt-12">
        <Link href="/teacher/quizzes" className="link text-base font-medium text-ink">
          {t.resultsBack}
        </Link>
      </p>
      <div className="-mt-6 sm:-mt-9">
        <PageHeader title={quiz?.title ?? t.title} lead={lead} />
      </div>

      {loading ? (
        <ListSkeleton rows={5} />
      ) : error || !quiz ? (
        <ErrorState onRetry={reload} message={t.resultsLoadError} />
      ) : results.length === 0 ? (
        <EmptyState message={fill(t.resultsNoStudents, { class: quiz.class.name })} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {submitted.length > 0 && (
            <section aria-labelledby="results-submitted">
              <SectionTitle id="results-submitted">
                {t.groupSubmitted} <span className="font-mono text-muted tabular-nums">{submitted.length}</span>
              </SectionTitle>

              {/* 768px ke atas: tabel terbuka. */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[640px] border-b border-rule text-left">
                  <caption className="sr-only">{t.groupSubmitted}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className={`${th} sticky left-0 z-10 bg-paper pl-0`}>
                        {dict.grades.colStudent}
                      </th>
                      <th scope="col" className={th}>
                        {t.colSubmittedAt}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t.colCorrect}
                      </th>
                      <th scope="col" className={`${th} pr-0 text-right`}>
                        {dict.grades.colScore}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {submitted.map((r) => (
                      <tr key={r.studentId} className="border-t border-rule">
                        <th scope="row" className={`${td} sticky left-0 z-10 bg-paper pl-0 text-left font-normal`}>
                          <p className="font-medium text-ink">{r.name}</p>
                          <p className="text-sm leading-[22px] text-muted">{r.email}</p>
                        </th>
                        <td className={td}>
                          <p className="font-mono text-sm leading-[22px] whitespace-nowrap text-ink tabular-nums">
                            {r.submittedAt && formatDateTime(r.submittedAt, locale)}
                          </p>
                          {r.gradedAtTimeUp && <p className="text-sm leading-[22px] text-muted">{t.gradedAtTimeUp}</p>}
                        </td>
                        <td className={`${td} text-right whitespace-nowrap text-ink tabular-nums`}>{correctText(r)}</td>
                        <td className={`${td} pr-0 text-right`}>
                          {r.score !== null && <GradeScore value={r.score} kkm={kkm} align="right" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Di bawah 768px: baris bertumpuk. */}
              <RowList className="md:hidden" label={t.groupSubmitted}>
                {submitted.map((r) => {
                  const date = r.submittedAt ? dayAndMonth(r.submittedAt, locale) : null
                  return (
                    <Row
                      key={r.studentId}
                      titleAs="p"
                      leading={date && <MonoDate big={date.day} small={date.month} />}
                      title={r.name}
                      meta={
                        <>
                          <span className="block text-ink">
                            {fill(t.correctOfLong, { c: r.correct ?? 0, n: r.total ?? 0 })}
                          </span>
                          <span className="block">
                            {r.submittedAt && fill(t.submittedOn, { date: formatDateTime(r.submittedAt, locale) })}
                          </span>
                          {r.gradedAtTimeUp && <span className="block">{t.gradedAtTimeUp}</span>}
                        </>
                      }
                      status={r.score !== null && <GradeScore value={r.score} kkm={kkm} align="right" />}
                    />
                  )
                })}
              </RowList>
            </section>
          )}

          {inProgress.length > 0 && (
            <section aria-labelledby="results-in-progress">
              <SectionTitle id="results-in-progress">
                {t.groupInProgress} <span className="font-mono text-muted tabular-nums">{inProgress.length}</span>
              </SectionTitle>
              <RowList label={t.groupInProgress}>
                {inProgress.map((r) => (
                  <Row
                    key={r.studentId}
                    titleAs="p"
                    title={r.name}
                    meta={r.startedAt ? fill(t.startedOn, { date: formatDateTime(r.startedAt, locale) }) : r.email}
                    status={<StatusText tone="due">{t.groupInProgress}</StatusText>}
                  />
                ))}
              </RowList>
            </section>
          )}

          {notStarted.length > 0 && (
            <section aria-labelledby="results-not-started">
              <SectionTitle id="results-not-started">
                {t.groupNotStarted} <span className="font-mono text-muted tabular-nums">{notStarted.length}</span>
              </SectionTitle>
              <RowList label={t.groupNotStarted}>
                {notStarted.map((r) => (
                  <Row
                    key={r.studentId}
                    titleAs="p"
                    title={r.name}
                    meta={r.email}
                    status={<StatusText tone="muted">{t.groupNotStarted}</StatusText>}
                  />
                ))}
              </RowList>
            </section>
          )}
        </div>
      )}
    </AppShell>
  )
}
