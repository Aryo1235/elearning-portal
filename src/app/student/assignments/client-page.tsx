'use client'

import { useEffect, useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DeadlineStateLabel, DeadlineStatus, SubmissionTiming, useDeadlineStatus } from '@/components/deadline'
import { FileField, FileLink } from '@/components/file-field'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, textareaClass } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { SubjectLabel } from '@/components/subject-label'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { STORAGE_MAX_MB, UPLOAD_TYPES, acceptTypes, fileProblem } from '@/lib/files'
import { formatDateTime } from '@/lib/format'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { PickedFile, storeFile } from '@/lib/upload'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { StudentAssignment } from '@/types/api'

type OwnSubmission = StudentAssignment['submissions'][number]

/** Perubahan berkas yang belum dikirim: berkas baru, atau 'removed' bila berkas lama akan dihapus. */
type FileDraft = PickedFile | 'removed'

interface Entry {
  assignment: StudentAssignment
  status: DeadlineStatus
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
  const [fileDrafts, setFileDrafts] = useState<Record<string, FileDraft>>({})
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadPercent, setUploadPercent] = useState<number | null>(null)
  const [answerError, setAnswerError] = useState('')
  const [fileError, setFileError] = useState('')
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
  const acceptsText = selected ? selected.submissionType !== 'FILE' : false
  const acceptsFile = selected ? selected.submissionType !== 'TEXT' : false
  const showForm = !selectedSubmission || (editing && !graded)
  const answer = selected ? (drafts[selected.id] ?? (editing ? (selectedSubmission?.submissionText ?? '') : '')) : ''
  const fileDraft = selected ? fileDrafts[selected.id] : undefined
  // Berkas yang dipilih sebelum guru mengganti tugas menjadi Teks tidak ikut dikirim.
  const newFile = acceptsFile && fileDraft && fileDraft !== 'removed' ? fileDraft : null
  const keptFileUrl = fileDraft ? null : (selectedSubmission?.fileUrl ?? null)

  const openAssignment = (assignment: StudentAssignment) => {
    setSelectedId(assignment.id)
    setEditing(false)
    setAnswerError('')
    setFileError('')
    setFormError('')
    setSavedNotice(false)
  }

  const dropDraft = (id: string) => {
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    setFileDrafts((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const setAnswer = (value: string) => {
    if (!selected) return
    setDrafts((prev) => ({ ...prev, [selected.id]: value }))
    setAnswerError('')
  }

  const selectFile = (file: File) => {
    if (!selected) return
    setFormError('')
    const problem = fileProblem(file)
    if (problem) {
      const t = dict.assignments
      const messages = { type: t.fileWrongType, empty: t.fileEmpty, tooLarge: fill(t.fileTooLarge, { n: STORAGE_MAX_MB }) }
      setFileError(messages[problem])
      return
    }
    setFileDrafts((prev) => ({ ...prev, [selected.id]: { file } }))
    setFileError('')
    setAnswerError('')
  }

  const removeFile = () => {
    if (!selected) return
    setFileDrafts((prev) => ({ ...prev, [selected.id]: 'removed' }))
    setFileError('')
  }

  // Ditunda satu frame: selama mengirim, isian dinonaktifkan sehingga belum bisa menerima fokus.
  // Pesan form ada di bawah isian, jadi digulir ke tampilan; diulang bila form berubah bentuk setelah dimuat ulang.
  const selectedType = selected?.submissionType
  useEffect(() => {
    if (formError) document.getElementById('s-form-error')?.scrollIntoView({ block: 'nearest' })
  }, [formError, selectedType])

  const focusField = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus())
  const focusForm = () => focusField(acceptsText ? 's-answer' : 's-file')

  const startEdit = () => {
    setEditing(true)
    setSavedNotice(false)
    setFormError('')
    focusForm()
  }

  const cancelEdit = () => {
    if (selected) dropDraft(selected.id)
    setEditing(false)
    setAnswerError('')
    setFileError('')
    setFormError('')
    requestAnimationFrame(() => document.getElementById('s-edit')?.focus())
  }

  /** Menampilkan penolakan server dari langkah unggah maupun kirim. */
  const showRejection = async (response: Response) => {
    const t = dict.assignments
    const body = (await response.json().catch(() => ({}))) as { code?: string; fields?: Record<string, string> }
    if (response.status === 400 && body.fields?.filePath && selected) {
      // Berkasnya tidak ditemukan di penyimpanan: lupakan alamat lama supaya diunggah lagi.
      if (newFile) setFileDrafts((prev) => ({ ...prev, [selected.id]: { file: newFile.file } }))
      setFileError(newFile ? t.fileUploadError : t.fileRequired)
      focusField('s-file')
    } else if (response.status === 400 && body.fields?.submissionText) {
      setAnswerError(answer.trim() ? t.textInvalid : acceptsFile ? t.answerOrFileRequired : t.answerRequired)
      focusField('s-answer')
    } else if (response.status === 401 || response.status === 403) {
      setFormError(dict.errors.authSessionRequired)
    } else if (response.status === 404) {
      setFormError(t.errorGone)
    } else if (response.status === 409 && body.code === 'graded') {
      setFormError(t.errorGraded)
      setEditing(false)
      reload()
    } else if (response.status === 422) {
      // Guru mengganti cara pengumpulan menjadi Teks setelah dialog dibuka: muat ulang supaya kotak jawaban tampil.
      setFormError(t.errorTextOnly)
      reload()
    } else if (response.status === 503) {
      setFormError(t.fileUnavailable)
    } else {
      setFormError(newFile && !newFile.path ? t.fileUploadError : t.submitError)
    }
  }

  /** Mengunggah berkas baru ke penyimpanan. Mengembalikan alamatnya, atau null bila gagal (pesan sudah tampil). */
  const uploadDraft = async (assignmentId: string, draft: PickedFile) => {
    const t = dict.assignments
    if (draft.path) return draft.path
    setUploadPercent(0)
    try {
      const result = await storeFile(`/api/assignments/${assignmentId}/upload`, draft.file, setUploadPercent)
      if (result.status === 'rejected') {
        await showRejection(result.response)
        return null
      }
      if (result.status !== 'ok') {
        setFileError(result.status === 'tooLarge' ? fill(t.fileTooLarge, { n: STORAGE_MAX_MB }) : t.fileUploadError)
        focusField('s-file')
        return null
      }
      setFileDrafts((prev) => ({ ...prev, [assignmentId]: { file: draft.file, path: result.filePath } }))
      return result.filePath
    } finally {
      setUploadPercent(null)
    }
  }

  const submitAnswer = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selected || saving) return
    const t = dict.assignments
    const hasText = acceptsText && answer.trim() !== ''
    const hasFile = acceptsFile && (newFile !== null || keptFileUrl !== null)
    if (!hasText && !hasFile) {
      if (acceptsText) setAnswerError(acceptsFile ? t.answerOrFileRequired : t.answerRequired)
      else setFileError(t.fileRequired)
      focusForm()
      return
    }
    setSaving(true)
    setAnswerError('')
    setFileError('')
    setFormError('')
    try {
      // Tidak dikirim = berkas lama dipertahankan, null = berkas lama dihapus.
      let filePath: string | null | undefined = fileDraft === 'removed' ? null : undefined
      if (newFile) {
        const uploaded = await uploadDraft(selected.id, newFile)
        if (!uploaded) return
        filePath = uploaded
      }
      const response = await fetch(`/api/assignments/${selected.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionText: acceptsText ? answer : undefined, filePath }),
      })
      if (!response.ok) {
        await showRejection(response)
        return
      }
      const submission = (await response.json()) as OwnSubmission
      setJustSaved((prev) => ({ ...prev, [selected.id]: submission }))
      dropDraft(selected.id)
      setEditing(false)
      setSavedNotice(true)
      reload()
    } catch {
      setFormError(newFile ? t.fileUploadError : t.submitError)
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
        <ErrorState onRetry={reload} message={dict.assignments.loadError} cause={error} />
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
                          <SubjectLabel name={assignment.subject.name} />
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
                          <DeadlineStateLabel status={status} />
                          {submission && <SubmissionTiming isLate={submission.isLate} />}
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
              {/* `key` berbeda dari tombol ubah: tanpa itu React memakai elemen yang sama, dan klik "Ubah jawaban"
                  yang sedang berlangsung ikut mengirim form. */}
              <Button key="submit" type="submit" form="answer-form" disabled={saving}>
                {uploadPercent !== null ? (
                  <span className="tabular-nums">{fill(dict.assignments.fileUploading, { p: uploadPercent })}</span>
                ) : saving ? dict.assignments.submitting : editing ? dict.assignments.resubmit : dict.assignments.submitAnswer}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={closeDialog}>
                {dict.common.close}
              </Button>
              {selectedSubmission && !graded && (
                <Button key="edit" id="s-edit" variant="secondary" onClick={startEdit}>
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
                <dd className="mt-1 font-bold text-base text-ink tabular-nums">{formatDateTime(selected.deadline, locale)}</dd>
                {!selectedSubmission && (
                  <dd className="mt-0.5">
                    <StatusText tone={selectedStatus.tone}>{selectedStatus.label}</StatusText>
                  </dd>
                )}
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

            {showForm ? (
              <form id="answer-form" onSubmit={submitAnswer} noValidate className="space-y-4 border-t border-rule pt-5">
                {new Date(selected.deadline).getTime() < now && (
                  <FormMessage tone="info">{dict.assignments.lateNotice}</FormMessage>
                )}
                {acceptsText && (
                  <Field
                    id="s-answer"
                    label={dict.assignments.answerLabel}
                    required={!acceptsFile}
                    error={answerError || undefined}
                    hint={dict.assignments.answerHint}
                  >
                    <textarea
                      id="s-answer"
                      rows={acceptsFile ? 5 : 8}
                      maxLength={ASSIGNMENT_LIMITS.answerText}
                      value={answer}
                      disabled={saving}
                      aria-invalid={answerError ? true : undefined}
                      aria-describedby={answerError ? 's-answer-error' : 's-answer-hint'}
                      onChange={(e) => setAnswer(e.target.value)}
                      className={textareaClass}
                    />
                  </Field>
                )}
                {acceptsFile && (
                  <FileField
                    id="s-file"
                    label={dict.assignments.fileLabel}
                    required={!acceptsText}
                    hint={fill(acceptsText ? dict.assignments.fileHintBoth : dict.assignments.fileHint, { n: STORAGE_MAX_MB })}
                    accept={acceptTypes(UPLOAD_TYPES)}
                    error={fileError || undefined}
                    disabled={saving}
                    file={newFile?.file ?? null}
                    currentUrl={keptFileUrl}
                    onSelect={selectFile}
                    onRemove={removeFile}
                  />
                )}
                {formError && (
                  <div id="s-form-error">
                    <FormMessage>{formError}</FormMessage>
                  </div>
                )}
              </form>
            ) : (
              <div id="s-submission" tabIndex={-1} className="space-y-5 border-t border-rule pt-5 outline-none">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <DeadlineStateLabel status={selectedStatus} />
                  <SubmissionTiming isLate={selectedSubmission.isLate} />
                </p>
                {savedNotice && <FormMessage tone="info">{dict.assignments.submittedSaved}</FormMessage>}
                {formError && (
                  <div id="s-form-error">
                    <FormMessage>{formError}</FormMessage>
                  </div>
                )}

                <div>
                  <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
                    {dict.assignments.answerLabel}
                  </h3>
                  {(selectedSubmission.submissionText || !selectedSubmission.fileUrl) && (
                    <p className="mt-2 text-base leading-[26px] whitespace-pre-wrap text-ink">
                      {selectedSubmission.submissionText ?? dict.assignments.noAnswerText}
                    </p>
                  )}
                  {selectedSubmission.fileUrl && <FileLink url={selectedSubmission.fileUrl} className="mt-2" />}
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
                  {!graded && (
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
            )}
          </div>
        )}
      </Dialog>
    </AppShell>
  )
}
