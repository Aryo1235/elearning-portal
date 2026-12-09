'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DeadlineStatus, useDeadlineStatus } from '@/components/deadline'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDateTime } from '@/lib/format'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { StudentAssignment } from '@/types/api'

interface Entry {
  assignment: StudentAssignment
  status: DeadlineStatus
}

/** Label keadaan. "Sudah dikumpulkan" diberi centang (DESIGN.md 8), selain itu teks saja. */
function StateLabel({ status }: { status: DeadlineStatus }) {
  return (
    <StatusText tone={status.tone} className="inline-flex items-center gap-1.5">
      {status.state === 'submitted' && <Check className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />}
      {status.label}
    </StatusText>
  )
}

export default function StudentAssignmentsClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const now = useNow()
  const deadlineStatus = useDeadlineStatus()
  const { data, loading, error, reload } = useFetch<StudentAssignment[]>('/api/assignments')
  const [selected, setSelected] = useState<StudentAssignment | null>(null)

  const typeLabel = (type: StudentAssignment['submissionType']) =>
    ({ TEXT: dict.assignments.typeTEXT, FILE: dict.assignments.typeFILE, BOTH: dict.assignments.typeBOTH })[type]

  const entries: Entry[] = (data ?? []).map((assignment) => ({
    assignment,
    status: deadlineStatus(assignment.deadline, now, assignment.submissions[0]?.submittedAt),
  }))
  const time = (value: string) => new Date(value).getTime()

  // Kelompok menurut keadaan (DESIGN.md 5.1). API sudah mengurutkan dari tenggat terdekat.
  const todo = entries.filter((e) => e.status.state === 'soon' || e.status.state === 'normal')
  const overdue = entries
    .filter((e) => e.status.state === 'overdue')
    .sort((a, b) => time(b.assignment.deadline) - time(a.assignment.deadline))
  const submitted = entries
    .filter((e) => e.status.state === 'submitted')
    .sort((a, b) => time(b.assignment.submissions[0].submittedAt) - time(a.assignment.submissions[0].submittedAt))

  const groups = [
    { id: 'group-todo', title: dict.assignments.groupTodo, items: todo },
    { id: 'group-overdue', title: dict.assignments.groupOverdue, items: overdue },
    { id: 'group-submitted', title: dict.assignments.groupSubmitted, items: submitted },
  ].filter((group) => group.items.length > 0)

  const leadParts = [
    todo.length > 0 && fill(dict.assignments.leadTodo, { n: todo.length }),
    overdue.length > 0 && fill(dict.assignments.leadOverdue, { n: overdue.length }),
    submitted.length > 0 && fill(dict.assignments.leadSubmitted, { n: submitted.length }),
  ].filter(Boolean)
  const lead = leadParts.length > 0 ? `${leadParts.join(', ')}.` : undefined

  const selectedSubmission = selected?.submissions[0]
  const selectedStatus = selected
    ? deadlineStatus(selected.deadline, now, selectedSubmission?.submittedAt)
    : null

  return (
    <AppShell user={user}>
      <PageHeader title={dict.assignments.title} lead={lead} />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState onRetry={reload} message={dict.assignments.loadError} />
      ) : entries.length === 0 ? (
        <EmptyState message={dict.assignments.studentEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={group.id}>
              <SectionTitle id={group.id}>{group.title}</SectionTitle>
              <RowList>
                {group.items.map(({ assignment, status }) => {
                  const submission = assignment.submissions[0]
                  return (
                    <Row
                      key={assignment.id}
                      leading={<DeadlineDate deadline={assignment.deadline} tone={status.tone} />}
                      title={assignment.title}
                      meta={
                        <>
                          {assignment.subject.name}
                          <span aria-hidden="true"> · </span>
                          {assignment.teacher.name}
                          {/* Tanggal mono di kiri disembunyikan dari pembaca layar, jadi tenggat ditulis di sini. */}
                          <span className="sr-only">
                            {', '}
                            {fill(dict.time.due, { date: formatDateTime(assignment.deadline, locale) })}
                          </span>
                        </>
                      }
                      status={
                        <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
                          <StateLabel status={status} />
                          {submission &&
                            (submission.score !== null ? (
                              <Score value={submission.score} max={assignment.maxScore} size="md" />
                            ) : (
                              <StatusText tone="muted">{dict.assignments.notGraded}</StatusText>
                            ))}
                        </span>
                      }
                      onClick={() => setSelected(assignment)}
                      actionLabel={dict.assignments.open}
                    />
                  )
                })}
              </RowList>
            </section>
          ))}
        </div>
      )}

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ''}
        description={
          selected ? `${selected.subject.name} · ${fill(dict.assignments.teacher, { name: selected.teacher.name })}` : undefined
        }
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            {dict.common.close}
          </Button>
        }
      >
        {selected && selectedStatus && (
          <div className="space-y-6">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
              <div>
                <dt className="text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.fieldDeadline}</dt>
                <dd className="mt-1 font-mono text-base text-ink tabular-nums">{formatDateTime(selected.deadline, locale)}</dd>
                {!selectedSubmission && (
                  <dd className="mt-0.5">
                    <StatusText tone={selectedStatus.tone}>{selectedStatus.label}</StatusText>
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.fieldMaxScore}</dt>
                <dd className="mt-1 font-mono text-base text-ink tabular-nums">{selected.maxScore}</dd>
              </div>
              <div>
                <dt className="text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.type}</dt>
                <dd className="mt-1 text-base text-ink">{typeLabel(selected.submissionType)}</dd>
              </div>
            </dl>

            {selected.description && (
              <div>
                <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                  {dict.assignments.description}
                </h3>
                <p className="mt-2 text-base leading-[26px] whitespace-pre-wrap text-ink">{selected.description}</p>
              </div>
            )}

            {selected.instructions && (
              <div>
                <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                  {dict.assignments.instructions}
                </h3>
                <p className="mt-2 text-base leading-[26px] whitespace-pre-wrap text-ink">{selected.instructions}</p>
              </div>
            )}

            {selectedSubmission ? (
              <div className="border-t border-rule pt-5">
                <p>
                  <StateLabel status={selectedStatus} />
                </p>
                <p className="mt-4 text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.yourScore}</p>
                <div className="mt-1">
                  {selectedSubmission.score !== null ? (
                    <Score value={selectedSubmission.score} max={selected.maxScore} />
                  ) : (
                    <p className="text-base leading-[26px] text-ink">{dict.assignments.notGraded}</p>
                  )}
                </div>
              </div>
            ) : (
              // TODO(FR-SIS): ganti pesan ini dengan form pengumpulan setelah API pengumpulan tugas dibuat.
              <p className="border-t border-rule pt-5 text-base leading-[26px] text-ink">
                {dict.assignments.submissionNotice}
              </p>
            )}
          </div>
        )}
      </Dialog>
    </AppShell>
  )
}
