'use client'

import { ClipboardCheck } from 'lucide-react'
import Link from 'next/link'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate } from '@/components/deadline'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDateTime } from '@/lib/format'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { TeacherAssignment } from '@/types/api'

const sectionGap = 'mt-10 sm:mt-12'

export default function TeacherDashboardClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const t = dict.teacherDashboard
  const now = useNow()
  const { data, loading, error, reload } = useFetch<TeacherAssignment[]>('/api/assignments')

  const assignments = data ?? []
  const toGrade = assignments
    .map((a) => ({ assignment: a, ungraded: a.submissions.filter((s) => s.score === null).length }))
    .filter((row) => row.ungraded > 0)
  const totalUngraded = toGrade.reduce((sum, row) => sum + row.ungraded, 0)
  const active = assignments
    .filter((a) => a.isActive && new Date(a.deadline).getTime() >= now)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())

  // Tugas yang sudah tampil di "Menunggu dinilai" tidak diulang di daftar tugas aktif.
  const toGradeIds = new Set(toGrade.map((row) => row.assignment.id))
  const otherActive = active.filter((a) => !toGradeIds.has(a.id))
  const hasSubmissions = assignments.some((a) => a.submissions.length > 0)

  const lead =
    loading || error
      ? undefined
      : assignments.length === 0
        ? t.leadNone
        : [
            active.length > 0 ? fill(t.leadActive, { a: active.length }) : t.leadNoActive,
            totalUngraded > 0
              ? fill(t.leadUngraded, { n: totalUngraded })
              : hasSubmissions
                ? t.leadAllGraded
                : null,
          ]
            .filter(Boolean)
            .join(' ')

  const listLink = (
    <Link href="/teacher/assignments" className={buttonClasses('link')}>
      {t.openAssignments}
    </Link>
  )

  const meta = (assignment: TeacherAssignment) => (
    <>
      {assignment.class.name}
      <span aria-hidden="true"> · </span>
      {assignment.subject.name}
      {/* Tanggal di kolom kiri aria-hidden; tenggat lengkap untuk pembaca layar. */}
      <span className="sr-only">, {fill(dict.time.due, { date: formatDateTime(assignment.deadline, locale) })}</span>
    </>
  )

  return (
    <AppShell user={user}>
      <PageHeader title={fill(t.greeting, { name: user.name ?? '' })} lead={lead} />

      {loading ? (
        <>
          <FocusBlock label={t.focusLabel} icon={ClipboardCheck}>
            <div role="status" aria-live="polite">
              <span className="sr-only">{dict.common.loading}</span>
              <div aria-hidden="true" className="h-8 w-64 max-w-full animate-pulse rounded-[8px] bg-inverse-surface" />
              <div aria-hidden="true" className="mt-3 h-5 w-40 animate-pulse rounded-[8px] bg-inverse-surface" />
            </div>
          </FocusBlock>
          <div className={sectionGap}>
            <ListSkeleton rows={3} />
          </div>
        </>
      ) : error ? (
        <ErrorState message={t.loadError} onRetry={reload} cause={error} />
      ) : (
        <>
          {totalUngraded > 0 ? (
            <FocusBlock
              label={t.focusLabel}
              icon={ClipboardCheck}
              aside={
                <p className="flex shrink-0 flex-col">
                  <span className="font-mono text-[40px] leading-10 font-medium tracking-[-0.04em] tabular-nums text-secondary sm:text-[56px] sm:leading-[56px]">
                    {totalUngraded}
                  </span>
                  <span className="mt-1 text-[13px] leading-[18px] font-medium text-inverse-muted">{t.focusUnit}</span>
                </p>
              }
              action={
                <Link href="/teacher/assignments" className={buttonClasses('inverse')}>
                  {t.openAssignments}
                </Link>
              }
            >
              <FocusTitle>{fill(t.focusTitle, { m: toGrade.length })}</FocusTitle>
              <FocusMeta>{t.focusNote}</FocusMeta>
            </FocusBlock>
          ) : (
            <FocusBlock label={t.focusLabel} icon={ClipboardCheck}>
              <FocusTitle>{t.focusEmpty}</FocusTitle>
            </FocusBlock>
          )}

          {assignments.length === 0 ? (
            <div className={sectionGap}>
              <EmptyState message={t.empty} action={listLink} />
            </div>
          ) : (
            <>
              {toGrade.length > 0 && (
                <section aria-labelledby="to-grade-heading" className={sectionGap}>
                  <SectionTitle id="to-grade-heading">{t.toGrade}</SectionTitle>
                  <RowList>
                    {toGrade.map(({ assignment, ungraded }) => (
                      <Row
                        key={assignment.id}
                        leading={<DeadlineDate deadline={assignment.deadline} />}
                        title={assignment.title}
                        meta={meta(assignment)}
                        status={<StatusText tone="ink">{fill(t.ungradedCount, { n: ungraded })}</StatusText>}
                      />
                    ))}
                  </RowList>
                </section>
              )}

              {/* Disembunyikan bila semua tugas aktif sudah tampil di kelompok "Menunggu dinilai". */}
              {(otherActive.length > 0 || active.length === 0) && (
                <section aria-labelledby="active-heading" className={sectionGap}>
                  <SectionTitle id="active-heading" action={listLink}>
                    {otherActive.length < active.length ? t.activeOther : t.activeAssignments}
                  </SectionTitle>
                  {otherActive.length === 0 ? (
                    <EmptyState message={t.activeEmpty} />
                  ) : (
                    <RowList>
                      {otherActive.slice(0, 5).map((assignment) => (
                        <Row
                          key={assignment.id}
                          leading={<DeadlineDate deadline={assignment.deadline} />}
                          title={assignment.title}
                          meta={meta(assignment)}
                          status={
                            <StatusText tone="muted">
                              {assignment.submissions.length > 0
                                ? fill(t.submissionsCount, { n: assignment.submissions.length })
                                : t.noSubmissions}
                            </StatusText>
                          }
                        />
                      ))}
                    </RowList>
                  )}
                </section>
              )}
            </>
          )}
        </>
      )}
    </AppShell>
  )
}
