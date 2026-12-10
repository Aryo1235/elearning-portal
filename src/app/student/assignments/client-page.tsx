'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DeadlineStatus, useDeadlineStatus } from '@/components/deadline'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, textareaClass } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDateTime } from '@/lib/format'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { StudentAssignment } from '@/types/api'

type OwnSubmission = StudentAssignment['submissions'][number]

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
  // Yang disimpan id-nya, supaya dialog ikut memakai data terbaru setelah daftar dimuat ulang.
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // Jawaban yang sedang ditulis per tugas; tetap ada bila dialog ditutup lalu dibuka lagi.
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [answerError, setAnswerError] = useState('')
  const [formError, setFormError] = useState('')
  const [savedNotice, setSavedNotice] = useState(false)
  // Respons kirim terakhir per tugas. Dipakai sampai daftar selesai dimuat ulang, supaya jawaban yang baru
  // terkirim langsung tampil (dan tetap tampil bila muat ulang gagal).
  const [justSaved, setJustSaved] = useState<Record<string, OwnSubmission>>({})

  // Setelah terkirim, form diganti tampilan jawaban; fokus dipindah ke sana supaya tidak jatuh ke luar dialog.
  useEffect(() => {
    if (savedNotice) document.getElementById('s-submission')?.focus()
  }, [savedNotice])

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

  const selected = (data ?? []).find((a) => a.id === selectedId) ?? null
  const fromList = selected?.submissions[0]
  const saved = selected ? justSaved[selected.id] : undefined
  // Yang lebih baru menang; bila sama, data daftar (bisa sudah berisi nilai dari guru).
  const selectedSubmission =
    saved && (!fromList || new Date(saved.submittedAt) > new Date(fromList.submittedAt)) ? saved : fromList
  const selectedStatus = selected
    ? deadlineStatus(selected.deadline, now, selectedSubmission?.submittedAt)
    : null
  const graded = selectedSubmission ? selectedSubmission.score !== null : false
  // Jenis Berkas menunggu unggah berkas (langkah 13). Teks dan Berkas+teks cukup dengan teks (KT-19 a).
  const acceptsText = selected ? selected.submissionType !== 'FILE' : false
  const showForm = acceptsText && (!selectedSubmission || (editing && !graded))
  const answer = selected ? (drafts[selected.id] ?? (editing ? (selectedSubmission?.submissionText ?? '') : '')) : ''

  const openAssignment = (assignment: StudentAssignment) => {
    setSelectedId(assignment.id)
    setEditing(false)
    setAnswerError('')
    setFormError('')
    setSavedNotice(false)
  }

  const dropDraft = (id: string) =>
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })

  const setAnswer = (value: string) => {
    if (!selected) return
    setDrafts((prev) => ({ ...prev, [selected.id]: value }))
    setAnswerError('')
  }

  const startEdit = () => {
    setEditing(true)
    setSavedNotice(false)
    setFormError('')
    requestAnimationFrame(() => document.getElementById('s-answer')?.focus())
  }

  const cancelEdit = () => {
    if (selected) dropDraft(selected.id)
    setEditing(false)
    setAnswerError('')
    setFormError('')
    requestAnimationFrame(() => document.getElementById('s-edit')?.focus())
  }

  const submitAnswer = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selected) return
    const t = dict.assignments
    if (!answer.trim()) {
      setAnswerError(t.answerRequired)
      document.getElementById('s-answer')?.focus()
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const response = await fetch(`/api/assignments/${selected.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionText: answer }),
      })
      if (response.ok) {
        const submission = (await response.json()) as OwnSubmission
        setJustSaved((prev) => ({ ...prev, [selected.id]: submission }))
        dropDraft(selected.id)
        setEditing(false)
        setSavedNotice(true)
        reload()
        return
      }
      const body = (await response.json().catch(() => ({}))) as { code?: string; fields?: Record<string, string> }
      if (response.status === 400 && body.fields?.submissionText) {
        setAnswerError(answer.trim() ? t.textInvalid : t.answerRequired)
        document.getElementById('s-answer')?.focus()
      } else if (response.status === 401 || response.status === 403) {
        setFormError(dict.errors.authSessionRequired)
      } else if (response.status === 404) {
        setFormError(t.errorGone)
      } else if (response.status === 409 && body.code === 'graded') {
        setFormError(t.errorGraded)
        setEditing(false)
        reload()
      } else if (response.status === 422) {
        setFormError(t.fileNotice)
      } else {
        setFormError(t.submitError)
      }
    } catch {
      setFormError(dict.assignments.submitError)
    } finally {
      setSaving(false)
    }
  }

  const closeDialog = () => {
    if (saving) return
    setSelectedId(null)
  }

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
                          {submission?.isLate && <StatusText tone="danger">{dict.status.late}</StatusText>}
                          {submission &&
                            (submission.score !== null ? (
                              <Score value={submission.score} max={assignment.maxScore} size="md" />
                            ) : (
                              <StatusText tone="muted">{dict.assignments.notGraded}</StatusText>
                            ))}
                        </span>
                      }
                      onClick={() => openAssignment(assignment)}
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
        onClose={closeDialog}
        title={selected?.title ?? ''}
        description={
          selected ? `${selected.subject.name} · ${fill(dict.assignments.teacher, { name: selected.teacher.name })}` : undefined
        }
        footer={
          showForm ? (
            <>
              <Button variant="secondary" onClick={editing ? cancelEdit : closeDialog} disabled={saving}>
                {editing ? dict.assignments.cancelEdit : dict.common.close}
              </Button>
              <Button type="submit" form="answer-form" disabled={saving}>
                {saving ? dict.assignments.submitting : editing ? dict.assignments.resubmit : dict.assignments.submitAnswer}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={closeDialog}>
                {dict.common.close}
              </Button>
              {selectedSubmission && acceptsText && !graded && (
                <Button id="s-edit" variant="secondary" onClick={startEdit}>
                  {dict.assignments.editAnswer}
                </Button>
              )}
            </>
          )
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

            {showForm ? (
              <form id="answer-form" onSubmit={submitAnswer} noValidate className="space-y-4 border-t border-rule pt-5">
                {new Date(selected.deadline).getTime() < now && (
                  <FormMessage tone="info">{dict.assignments.lateNotice}</FormMessage>
                )}
                <Field
                  id="s-answer"
                  label={dict.assignments.answerLabel}
                  required
                  error={answerError || undefined}
                  hint={dict.assignments.answerHint}
                >
                  <textarea
                    id="s-answer"
                    rows={8}
                    maxLength={ASSIGNMENT_LIMITS.answerText}
                    value={answer}
                    aria-invalid={answerError ? true : undefined}
                    aria-describedby={answerError ? 's-answer-error' : 's-answer-hint'}
                    onChange={(e) => setAnswer(e.target.value)}
                    className={textareaClass}
                  />
                </Field>
                {formError && <FormMessage>{formError}</FormMessage>}
              </form>
            ) : selectedSubmission ? (
              <div id="s-submission" tabIndex={-1} className="space-y-5 border-t border-rule pt-5 outline-none">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <StateLabel status={selectedStatus} />
                  {selectedSubmission.isLate && <StatusText tone="danger">{dict.status.late}</StatusText>}
                </p>
                {savedNotice && <FormMessage tone="info">{dict.assignments.submittedSaved}</FormMessage>}
                {formError && <FormMessage>{formError}</FormMessage>}

                <div>
                  <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                    {dict.assignments.answerLabel}
                  </h3>
                  <p className="mt-2 text-base leading-[26px] whitespace-pre-wrap text-ink">
                    {selectedSubmission.submissionText ?? dict.assignments.noAnswerText}
                  </p>
                </div>

                <div>
                  <p className="text-[13px] leading-[18px] font-medium text-muted">{dict.assignments.yourScore}</p>
                  <div className="mt-1">
                    {graded ? (
                      <Score value={selectedSubmission.score ?? 0} max={selected.maxScore} />
                    ) : (
                      <p className="text-base leading-[26px] text-ink">{dict.assignments.notGraded}</p>
                    )}
                  </div>
                  {!graded && acceptsText && (
                    <p className="mt-2 text-sm leading-[22px] text-muted">{dict.assignments.answerHint}</p>
                  )}
                </div>

                {graded && (
                  <div>
                    <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                      {dict.assignments.feedback}
                    </h3>
                    <p className="mt-2 text-base leading-[26px] whitespace-pre-wrap text-ink">
                      {selectedSubmission.feedback ?? dict.assignments.noFeedback}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              // TODO(FR-SIS-04, langkah 13): ganti dengan unggah berkas.
              <p className="border-t border-rule pt-5 text-base leading-[26px] text-ink">{dict.assignments.fileNotice}</p>
            )}
          </div>
        )}
      </Dialog>
    </AppShell>
  )
}
