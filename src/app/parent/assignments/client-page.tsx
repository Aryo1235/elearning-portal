'use client'

import type { ReactNode } from 'react'
import { PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DeadlineStateLabel, DeadlineStatus, SubmissionTiming, useDeadlineStatus } from '@/components/deadline'
import { ParentChildFrame, useChildIdentity } from '@/components/parent-child'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { SubjectLabel } from '@/components/subject-label'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDateTime, formatScore } from '@/lib/format'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { ChildAssignments, ParentChild } from '@/types/api'

type Item = ChildAssignments['assignments'][number]

/**
 * Tugas anak (FR-ORT-03): status tiap tugas dan persentase ketuntasan, baca saja.
 * Label status dihitung dengan fungsi yang sama dengan halaman tugas siswa, jadi sama persis (kriteria c).
 */
export default function ParentAssignmentsClient({ user, childId }: { user: ShellUser; childId?: string }) {
  const { dict } = useLanguage()
  return (
    <ParentChildFrame user={user} childId={childId} basePath="/parent/assignments" title={dict.parentAssignments.title}>
      {({ child, picker }) => <ChildAssignmentList child={child} picker={picker} />}
    </ParentChildFrame>
  )
}

function ChildAssignmentList({ child, picker }: { child: ParentChild; picker: ReactNode }) {
  const { dict, locale } = useLanguage()
  const t = dict.parentAssignments
  const identity = useChildIdentity()
  const now = useNow()
  const deadlineStatus = useDeadlineStatus()
  const { data, loading, error, reload } = useFetch<ChildAssignments>(`/api/parent/children/${child.id}/assignments`)

  const childLabel = identity(child)
  const summary = data?.summary
  const lead = !summary
    ? fill(t.leadLoading, { child: childLabel })
    : summary.completion === null
      ? fill(t.leadNone, { child: childLabel })
      : fill(t.leadSummary, {
          child: childLabel,
          submitted: summary.submitted,
          total: summary.total,
          percent: `${formatScore(summary.completion, locale)}%`,
        })

  const entries = (data?.assignments ?? []).map((item) => ({
    item,
    status: deadlineStatus(item.deadline, now, item.submittedAt),
  }))
  const time = (value: string) => new Date(value).getTime()
  // Lewat tenggat di atas, supaya tugas yang terlewat langsung terlihat (kriteria b). API urut tenggat terdekat.
  const overdue = entries
    .filter((e) => e.status.state === 'overdue')
    .sort((a, b) => time(b.item.deadline) - time(a.item.deadline))
  const pending = entries.filter((e) => e.status.state === 'soon' || e.status.state === 'normal')
  const submitted = entries
    .filter((e) => e.status.state === 'submitted')
    .sort((a, b) => time(b.item.submittedAt!) - time(a.item.submittedAt!))
  const groups = [
    { id: 'group-overdue', title: t.groupOverdue, items: overdue },
    { id: 'group-pending', title: t.groupPending, items: pending },
    { id: 'group-submitted', title: t.groupSubmitted, items: submitted },
  ].filter((group) => group.items.length > 0)

  return (
    <>
      <PageHeader title={t.title} lead={lead} />
      {picker}
      {loading ? (
        <ListSkeleton rows={4} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : entries.length === 0 ? (
        <EmptyState message={t.empty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={group.id}>
              <SectionTitle id={group.id}>{group.title}</SectionTitle>
              <RowList>
                {group.items.map(({ item, status }) => (
                  <AssignmentRow key={item.id} item={item} status={status} />
                ))}
              </RowList>
            </section>
          ))}
        </div>
      )}
    </>
  )
}

function AssignmentRow({ item, status }: { item: Item; status: DeadlineStatus }) {
  const { dict, locale } = useLanguage()
  return (
    <Row
      leading={<DeadlineDate deadline={item.deadline} tone={status.tone} />}
      title={item.title}
      meta={
        <>
          <SubjectLabel name={item.subject.name} />
          <span aria-hidden="true"> · </span>
          {item.teacher.name}
          {/* Tanggal mono di kiri disembunyikan dari pembaca layar, jadi tenggat ditulis di sini. */}
          <span className="sr-only">
            {', '}
            {fill(dict.time.due, { date: formatDateTime(item.deadline, locale) })}
          </span>
        </>
      }
      status={
        <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
          <DeadlineStateLabel status={status} />
          {item.submittedAt && <SubmissionTiming isLate={item.isLate} />}
          {item.submittedAt &&
            (item.score !== null ? (
              <Score value={item.score} max={item.maxScore} size="md" />
            ) : (
              <StatusText tone="muted">{dict.assignments.notGraded}</StatusText>
            ))}
        </span>
      }
    />
  )
}
