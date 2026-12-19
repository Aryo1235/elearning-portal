'use client'

import { Plus } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate } from '@/components/deadline'
import { FileLink } from '@/components/file-field'
import { SubjectSelect } from '@/components/subject-select'
import { Button, buttonClasses } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { SubjectLabel } from '@/components/subject-label'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDateTime } from '@/lib/format'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { SubmissionType, TeacherAssignment, TeacherOptions } from '@/types/api'
import { AssignmentFormDialog, type AssignmentFormValues } from './assignment-form'

/** API guru mengembalikan semua kolom tugas, termasuk instruksi yang tidak ada di tipe bersama. */
type AssignmentDetail = TeacherAssignment & { instructions?: string | null }

const emptyForm: AssignmentFormValues = {
  title: '',
  description: '',
  instructions: '',
  deadline: '',
  maxScore: 100,
  submissionType: 'TEXT',
}

export default function TeacherAssignmentsClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const now = useNow()
  const list = useFetch<AssignmentDetail[]>('/api/assignments')
  const options = useFetch<TeacherOptions>('/api/teacher/data')

  const [open, setOpen] = useState(false)
  const [subjectId, setSubjectId] = useState('')
  const [selected, setSelected] = useState<AssignmentDetail | null>(null)

  const hasSubjects = (options.data?.subjects.length ?? 0) > 0
  // Bila daftar mapel baru selesai dimuat setelah dialog dibuka (mis. lewat "Muat ulang"), pakai mapel pertama.
  const chosenSubject = subjectId || (options.data?.subjects[0]?.id ?? '')

  const openForm = () => {
    setSubjectId('')
    setOpen(true)
  }

  const typeLabel = (type: SubmissionType) =>
    ({ TEXT: dict.assignments.typeTEXT, FILE: dict.assignments.typeFILE, BOTH: dict.assignments.typeBOTH })[type]

  const time = (value: string) => new Date(value).getTime()
  const ungraded = (a: AssignmentDetail) => a.submissions.filter((s) => s.score === null).length

  const assignments = list.data ?? []
  // Kelompok menurut keadaan (DESIGN.md 5.1): tenggat terdekat di atas, yang sudah lewat terbaru di atas.
  const active = assignments.filter((a) => a.isActive)
  const running = active
    .filter((a) => time(a.deadline) >= now)
    .sort((a, b) => time(a.deadline) - time(b.deadline))
  const past = active
    .filter((a) => time(a.deadline) < now)
    .sort((a, b) => time(b.deadline) - time(a.deadline))
  const inactive = assignments.filter((a) => !a.isActive).sort((a, b) => time(b.deadline) - time(a.deadline))
  const totalUngraded = assignments.reduce((sum, a) => sum + ungraded(a), 0)

  const groups = [
    { id: 'group-open', title: dict.assignments.groupOpen, items: running },
    { id: 'group-past', title: dict.assignments.groupPast, items: past },
    { id: 'group-inactive', title: dict.assignments.groupInactive, items: inactive },
  ].filter((group) => group.items.length > 0)

  const lead =
    assignments.length > 0
      ? [
          fill(dict.assignments.teacherLead, { total: assignments.length, open: running.length }),
          totalUngraded > 0 && fill(dict.assignments.teacherLeadUngraded, { n: totalUngraded }),
        ]
          .filter(Boolean)
          .join(' ')
      : undefined

  const submissionStatus = (a: AssignmentDetail) => {
    const pending = ungraded(a)
    return (
      <span className="inline-flex flex-col gap-0.5 sm:items-end">
        {a.submissions.length === 0 ? (
          <StatusText tone="muted">{dict.assignments.noSubmissions}</StatusText>
        ) : (
          <>
            <StatusText tone="ink" className="tabular-nums">
              {fill(dict.assignments.submissionsCount, { n: a.submissions.length })}
            </StatusText>
            <StatusText tone={pending > 0 ? 'due' : 'muted'} className="tabular-nums">
              {pending > 0 ? fill(dict.assignments.ungradedCount, { n: pending }) : dict.assignments.allGraded}
            </StatusText>
          </>
        )}
      </span>
    )
  }

  return (
    <AppShell user={user}>
      <PageHeader
        title={dict.assignments.title}
        lead={lead}
        action={
          <Button onClick={openForm} disabled={options.loading}>
            <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {dict.assignments.create}
          </Button>
        }
      />

      {list.loading ? (
        <ListSkeleton rows={4} />
      ) : list.error ? (
        <ErrorState onRetry={list.reload} message={dict.assignments.loadError} cause={list.error} />
      ) : assignments.length === 0 ? (
        <EmptyState message={dict.assignments.teacherEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={group.id}>
              <SectionTitle id={group.id}>{group.title}</SectionTitle>
              <RowList>
                {group.items.map((a) => (
                  <Row
                    key={a.id}
                    leading={<DeadlineDate deadline={a.deadline} />}
                    title={a.title}
                    meta={
                      <>
                        <SubjectLabel name={a.subject.name} />
                        <span aria-hidden="true"> · </span>
                        {a.class.name}
                        {/* Tanggal mono di kiri disembunyikan dari pembaca layar, jadi tenggat ditulis di sini. */}
                        <span className="sr-only">
                          {', '}
                          {fill(dict.time.due, { date: formatDateTime(a.deadline, locale) })}
                        </span>
                      </>
                    }
                    status={submissionStatus(a)}
                    onClick={() => setSelected(a)}
                    actionLabel={dict.assignments.open}
                  />
                ))}
              </RowList>
            </section>
          ))}
        </div>
      )}

      {open && (
        <AssignmentFormDialog
          onClose={() => setOpen(false)}
          title={dict.assignments.createTitle}
          saveLabel={dict.assignments.save}
          initial={emptyForm}
          blocked={
            options.error ? (
              <ErrorState onRetry={options.reload} message={dict.assignments.optionsLoadError} cause={options.error} />
            ) : !hasSubjects ? (
              <FormMessage tone="info">{dict.assignments.noSubjects}</FormMessage>
            ) : undefined
          }
          subjectField={
            options.data && (
              <Field id="a-subject" label={dict.assignments.fieldSubject} required>
                <SubjectSelect id="a-subject" options={options.data} value={chosenSubject} onChange={setSubjectId} />
              </Field>
            )
          }
          send={(payload) =>
            fetch('/api/assignments', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...payload, subjectId: chosenSubject }),
            })
          }
          onSaved={() => {
            setOpen(false)
            list.reload()
          }}
        />
      )}

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ''}
        description={selected ? `${selected.subject.name} · ${selected.class.name}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>
              {dict.common.close}
            </Button>
            {selected && (
              <Link href={`/teacher/assignments/${selected.id}`} className={buttonClasses('primary')}>
                {dict.assignments.viewSubmissions}
              </Link>
            )}
          </>
        }
      >
        {selected && (
          <div className="space-y-6">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
              <div>
                <dt className="text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.fieldDeadline}</dt>
                <dd className="mt-1 font-bold text-base text-ink tabular-nums">{formatDateTime(selected.deadline, locale)}</dd>
                <dd className="mt-0.5">
                  <StatusText tone="muted">
                    {!selected.isActive
                      ? dict.assignments.inactiveNote
                      : time(selected.deadline) >= now
                        ? dict.assignments.groupOpen
                        : dict.assignments.groupPast}
                  </StatusText>
                </dd>
              </div>
              <div>
                <dt className="text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.fieldMaxScore}</dt>
                <dd className="mt-1 font-bold text-base text-ink tabular-nums">{selected.maxScore}</dd>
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

            {selected.attachmentUrl && (
              <div>
                <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                  {dict.assignments.attachment}
                </h3>
                <FileLink url={selected.attachmentUrl} className="mt-1" />
              </div>
            )}

            <div className="border-t border-rule pt-5">
              <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                {dict.assignments.fieldSubmissions}
              </h3>
              <p className="mt-2 text-base leading-[26px] text-ink">
                {selected.submissions.length === 0
                  ? dict.assignments.noSubmissions
                  : ungraded(selected) > 0
                    ? fill(dict.assignments.submissionsSummary, {
                        n: selected.submissions.length,
                        ungraded: ungraded(selected),
                      })
                    : fill(dict.assignments.submissionsAllGraded, { n: selected.submissions.length })}
              </p>
              {selected.submissions.some((s) => s.isLate) && (
                <p className="mt-1">
                  <StatusText tone="danger">
                    {fill(dict.assignments.lateCount, { n: selected.submissions.filter((s) => s.isLate).length })}
                  </StatusText>
                </p>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </AppShell>
  )
}
