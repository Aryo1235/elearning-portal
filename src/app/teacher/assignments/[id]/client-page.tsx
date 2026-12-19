'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FileLink } from '@/components/file-field'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { MonoDate } from '@/components/ui/mono-date'
import { PersonAvatar } from '@/components/ui/person-avatar'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDateTime, toDateTimeInput } from '@/lib/format'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { useFetch, useNow } from '@/lib/use-fetch'
import { cn } from '@/lib/utils'
import type { AssignmentStudentRow, AssignmentSubmissions } from '@/types/api'
import { AssignmentFormDialog } from '../assignment-form'

type Submission = NonNullable<AssignmentStudentRow['submission']>
type GradeErrors = { score?: string; feedback?: string; form?: string }

/** Hasil simpan nilai dari server, dipakai sampai daftar selesai dimuat ulang. */
type Graded = Pick<Submission, 'id' | 'submittedAt' | 'score' | 'feedback' | 'gradedAt'>

/** Atribut aksesibilitas field: pesan galat menggantikan petunjuk (DESIGN.md 5.8). */
function describedBy(id: string, error?: string) {
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : `${id}-hint` }
}

/**
 * Pengumpulan satu tugas untuk guru pemiliknya (FR-GRU-08): yang perlu dinilai (terlama di atas), yang sudah
 * dinilai, dan siswa yang belum mengumpulkan. Guru membuka satu pengumpulan, membaca jawabannya, lalu
 * memberi atau mengubah nilai dan umpan balik.
 */
export default function AssignmentSubmissionsClient({ user, assignmentId }: { user: ShellUser; assignmentId: string }) {
  const { dict, locale } = useLanguage()
  const t = dict.assignments
  const now = useNow()
  const router = useRouter()
  const { data, loading, error, reload } = useFetch<AssignmentSubmissions>(`/api/assignments/${assignmentId}/submissions`)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [scoreText, setScoreText] = useState('')
  const [feedback, setFeedback] = useState('')
  const [errors, setErrors] = useState<GradeErrors>({})
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [graded, setGraded] = useState<Record<string, Graded>>({})

  const [editOpen, setEditOpen] = useState(false)
  const [confirm, setConfirm] = useState<'deactivate' | 'delete' | null>(null)
  const [busy, setBusy] = useState<'active' | 'delete' | null>(null)
  // Galat di dialog konfirmasi, dan galat "Aktifkan tugas" (tanpa dialog) di bawah judul halaman.
  const [confirmError, setConfirmError] = useState('')
  const [pageError, setPageError] = useState('')

  useEffect(() => {
    if (savedNotice) document.getElementById('g-saved')?.focus()
  }, [savedNotice])

  const assignment = data?.assignment
  const maxScore = assignment?.maxScore ?? 100

  // Nilai yang baru disimpan dipakai selama daftar dimuat ulang, asalkan jawabannya masih yang sama.
  const rows = (data?.students ?? []).map((row) => {
    const saved = row.submission ? graded[row.submission.id] : undefined
    if (!row.submission || !saved || saved.submittedAt !== row.submission.submittedAt) return row
    return { ...row, submission: { ...row.submission, ...saved } }
  })

  const time = (value: string) => new Date(value).getTime()
  const byName = (a: AssignmentStudentRow, b: AssignmentStudentRow) => a.name.localeCompare(b.name, locale)
  const toGrade = rows
    .filter((r) => r.submission && r.submission.score === null)
    .sort((a, b) => time(a.submission!.submittedAt) - time(b.submission!.submittedAt))
  const done = rows.filter((r) => r.submission && r.submission.score !== null).sort(byName)
  const missing = rows.filter((r) => !r.submission).sort(byName)
  const pastDeadline = assignment ? time(assignment.deadline) < now : false

  const selected = rows.find((r) => r.studentId === selectedId) ?? null
  const submission = selected?.submission ?? null

  const openGrade = (row: AssignmentStudentRow) => {
    setSelectedId(row.studentId)
    setScoreText(row.submission?.score === null || !row.submission ? '' : String(row.submission.score))
    setFeedback(row.submission?.feedback ?? '')
    setErrors({})
    setSavedNotice(false)
  }

  const closeDialog = () => {
    if (saving) return
    const name = selected?.name
    setSelectedId(null)
    // Setelah dinilai, baris siswa pindah ke kelompok lain sehingga tombol pembuka dialog sudah dilepas dari
    // halaman. Fokus dipindah ke baris yang sama di tempat barunya, supaya pengguna keyboard tidak kehilangan posisi.
    requestAnimationFrame(() => {
      if (!name || document.activeElement !== document.body) return
      const rowButton = [...document.querySelectorAll<HTMLButtonElement>('main li button')].find(
        (button) => button.textContent === name,
      )
      rowButton?.focus()
    })
  }

  const scoreRange = fill(t.scoreRange, { max: maxScore })

  const saveGrade = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!submission) return
    const trimmed = scoreText.trim()
    const score = Number(trimmed)
    const scoreError = !trimmed
      ? t.scoreRequired
      : !Number.isInteger(score) || score < 0 || score > maxScore
        ? scoreRange
        : undefined
    if (scoreError) {
      setErrors({ score: scoreError })
      setSavedNotice(false)
      document.getElementById('g-score')?.focus()
      return
    }

    setSaving(true)
    setErrors({})
    setSavedNotice(false)
    try {
      const response = await fetch(`/api/submissions/${submission.id}/grade`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        // Waktu kirim jawaban yang sedang dibaca: bila siswa sudah mengirim ulang, server menolak (409).
        body: JSON.stringify({ score, feedback, submittedAt: submission.submittedAt }),
      })
      if (response.ok) {
        const saved = (await response.json()) as Graded
        setGraded((prev) => ({ ...prev, [saved.id]: saved }))
        setFeedback(saved.feedback ?? '')
        setSavedNotice(true)
        reload()
        return
      }
      if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { fields?: Record<string, string> }
        const fields = body.fields ?? {}
        const found: GradeErrors = {}
        if (fields.score) found.score = scoreRange
        if (fields.feedback) found.feedback = t.textInvalid
        if (!found.score && !found.feedback) found.form = t.gradeError
        setErrors(found)
        document.getElementById(found.score ? 'g-score' : 'g-feedback')?.focus()
        return
      }
      if (response.status === 409) {
        // Jawaban baru dimuat ulang dan tampil di atas form; nilai yang diketik guru tetap ada.
        setErrors({ form: t.errorResubmitted })
        reload()
        return
      }
      const messages: Record<number, string> = {
        401: dict.errors.authSessionRequired,
        403: t.errorGradeForbidden,
        404: t.errorGradeGone,
      }
      setErrors({ form: messages[response.status] ?? t.gradeError })
    } catch {
      setErrors({ form: t.gradeError })
    } finally {
      setSaving(false)
    }
  }

  const submittedMeta = (s: Submission) => (
    <>
      <span>{fill(dict.time.submittedOn, { date: formatDateTime(s.submittedAt, locale) })}</span>
      {s.isLate && (
        <>
          <span aria-hidden="true"> · </span>
          <span className="font-medium text-danger">{dict.status.late}</span>
        </>
      )}
    </>
  )

  const leading = (s: Submission) => {
    const date = dayAndMonth(s.submittedAt, locale)
    return <MonoDate big={date.day} small={date.month} />
  }

  const lead = assignment && (
    <>
      {fill(t.submissionsLead, {
        done: rows.length - missing.length,
        total: rows.length,
        class: assignment.class.name,
        date: formatDateTime(assignment.deadline, locale),
        max: assignment.maxScore,
      })}
      {toGrade.length > 0 && <> {fill(t.teacherLeadUngraded, { n: toGrade.length })}</>}
      {!assignment.isActive && <span className="mt-2 block text-base leading-[26px] text-muted">{t.inactiveNote}</span>}
    </>
  )

  // Tugas yang sudah dikumpulkan siswa tidak bisa dihapus (KT-25); server tetap memeriksa ulang.
  const hasSubmissions = rows.length > missing.length

  const openConfirm = (kind: 'deactivate' | 'delete') => {
    setConfirmError('')
    setConfirm(kind)
  }

  const actionError = async (response: Response) => {
    if (response.ok) return null
    const messages: Record<number, string> = {
      401: dict.errors.authSessionRequired,
      403: t.errorNotOwner,
      404: t.errorTeacherGone,
      409: t.errorHasSubmissions,
    }
    return messages[response.status] ?? t.actionError
  }

  const setActive = async (isActive: boolean) => {
    const showError = isActive ? setPageError : setConfirmError
    setBusy('active')
    setPageError('')
    setConfirmError('')
    try {
      const response = await fetch(`/api/assignments/${assignmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      })
      const message = await actionError(response)
      if (message) {
        showError(message)
        return
      }
      setConfirm(null)
      reload()
    } catch {
      showError(t.actionError)
    } finally {
      setBusy(null)
    }
  }

  const deleteAssignment = async () => {
    setBusy('delete')
    setConfirmError('')
    try {
      const response = await fetch(`/api/assignments/${assignmentId}`, { method: 'DELETE' })
      const message = await actionError(response)
      if (!message) {
        // Status sibuk dibiarkan sampai halaman berpindah, supaya tombol Hapus tidak bisa ditekan lagi.
        router.push('/teacher/assignments')
        return
      }
      setConfirmError(message)
      // Ada siswa yang baru mengumpulkan: muat ulang supaya tombol Hapus diganti catatan.
      if (response.status === 409) reload()
    } catch {
      setConfirmError(t.actionError)
    }
    setBusy(null)
  }

  const actions = assignment && !error && (
    <div role="group" aria-label={t.actions} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:justify-end">
      <Button variant="secondary" onClick={() => setEditOpen(true)}>
        {t.edit}
      </Button>
      {assignment.isActive ? (
        <Button variant="secondary" onClick={() => openConfirm('deactivate')}>
          {t.deactivate}
        </Button>
      ) : (
        <Button variant="secondary" onClick={() => setActive(true)} disabled={busy === 'active'}>
          {busy === 'active' ? t.activating : t.activate}
        </Button>
      )}
      {!hasSubmissions && (
        <Button variant="danger" onClick={() => openConfirm('delete')}>
          {t.delete}
        </Button>
      )}
    </div>
  )

  const isGraded = submission ? submission.score !== null : false

  return (
    <AppShell user={user}>
      <p className="pt-8 sm:pt-12">
        <Link
          href="/teacher/assignments"
          className="link relative z-10 -my-2.5 inline-flex min-h-11 items-center text-base font-medium text-ink"
        >
          {t.submissionsBack}
        </Link>
      </p>
      <div className="-mt-6 sm:-mt-9">
        <PageHeader title={assignment?.title ?? t.title} lead={lead} action={actions} />
      </div>
      {pageError && (
        <div className="-mt-2 mb-8">
          <FormMessage>{pageError}</FormMessage>
        </div>
      )}

      {loading && !data ? (
        <ListSkeleton rows={5} />
      ) : error || !assignment ? (
        <ErrorState onRetry={reload} message={t.submissionsLoadError} cause={error} />
      ) : rows.length === 0 ? (
        <EmptyState message={fill(t.submissionsNoStudents, { class: assignment.class.name })} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {toGrade.length > 0 && (
            <section aria-labelledby="sub-to-grade">
              <SectionTitle id="sub-to-grade">
                {t.groupToGrade} <span className="font-bold text-muted tabular-nums">{toGrade.length}</span>
              </SectionTitle>
              <RowList>
                {toGrade.map((r) => (
                  <Row
                    key={r.studentId}
                    leading={leading(r.submission!)}
                    title={r.name}
                    meta={submittedMeta(r.submission!)}
                    status={<StatusText tone="due">{dict.status.notGraded}</StatusText>}
                    onClick={() => openGrade(r)}
                    actionLabel={t.gradeOpen}
                  />
                ))}
              </RowList>
            </section>
          )}

          {done.length > 0 && (
            <section aria-labelledby="sub-graded">
              <SectionTitle id="sub-graded">
                {t.groupGraded} <span className="font-bold text-muted tabular-nums">{done.length}</span>
              </SectionTitle>
              <RowList>
                {done.map((r) => (
                  <Row
                    key={r.studentId}
                    leading={leading(r.submission!)}
                    title={r.name}
                    meta={submittedMeta(r.submission!)}
                    status={<Score value={r.submission!.score} max={assignment.maxScore} size="md" />}
                    onClick={() => openGrade(r)}
                    actionLabel={t.gradeEdit}
                  />
                ))}
              </RowList>
            </section>
          )}

          {missing.length > 0 && (
            <section aria-labelledby="sub-missing">
              <SectionTitle id="sub-missing">
                {t.groupNotSubmitted} <span className="font-bold text-muted tabular-nums">{missing.length}</span>
              </SectionTitle>
              <RowList label={t.groupNotSubmitted}>
                {missing.map((r) => (
                  <Row
                    key={r.studentId}
                    titleAs="p"
                    leading={<PersonAvatar name={r.name} />}
                    title={r.name}
                    meta={r.email}
                    status={
                      <StatusText tone={pastDeadline ? 'danger' : 'muted'}>
                        {pastDeadline ? dict.time.overdue : dict.status.notSubmitted}
                      </StatusText>
                    }
                  />
                ))}
              </RowList>
            </section>
          )}
        </div>
      )}

      {assignment && !error && hasSubmissions && (
        <p className="mt-10 max-w-2xl border-t border-rule pt-5 text-sm leading-[22px] text-muted">{t.deleteBlocked}</p>
      )}

      {editOpen && assignment && (
        <AssignmentFormDialog
          onClose={() => setEditOpen(false)}
          title={t.edit}
          saveLabel={t.saveChanges}
          initial={{
            title: assignment.title,
            description: assignment.description ?? '',
            instructions: assignment.instructions ?? '',
            deadline: toDateTimeInput(assignment.deadline),
            maxScore: assignment.maxScore,
            submissionType: assignment.submissionType,
          }}
          attachmentUrl={assignment.attachmentUrl}
          hasSubmissions={hasSubmissions}
          highestScore={Math.max(0, ...rows.map((r) => r.submission?.score ?? 0))}
          onStale={reload}
          subjectField={
            // Kelas dan mapel tidak bisa dipindah, jadi ditampilkan sebagai teks, bukan kotak isian.
            <div>
              <p className="mb-2 text-[13px] leading-[18px] font-medium text-ink">{t.fieldClassSubject}</p>
              <p className="text-base leading-[26px] text-ink">
                {assignment.class.name} · {assignment.subject.name}
              </p>
            </div>
          }
          send={(payload) =>
            fetch(`/api/assignments/${assignmentId}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            })
          }
          onSaved={() => {
            setEditOpen(false)
            reload()
          }}
        />
      )}

      <ConfirmDialog
        open={confirm === 'deactivate'}
        title={t.deactivateTitle}
        body={t.deactivateBody}
        confirmLabel={t.deactivate}
        busyLabel={t.deactivating}
        busy={busy === 'active'}
        error={confirmError}
        onCancel={() => setConfirm(null)}
        onConfirm={() => setActive(false)}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title={t.deleteTitle}
        body={fill(t.deleteBody, { title: assignment?.title ?? '' })}
        confirmLabel={t.delete}
        busyLabel={t.deleting}
        busy={busy === 'delete'}
        error={confirmError}
        danger
        onCancel={() => setConfirm(null)}
        onConfirm={deleteAssignment}
      />

      <Dialog
        open={selected !== null && submission !== null}
        onClose={closeDialog}
        title={selected?.name ?? ''}
        description={assignment?.title}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={saving}>
              {dict.common.close}
            </Button>
            <Button type="submit" form="grade-form" disabled={saving}>
              {saving ? dict.common.saving : isGraded ? t.saveGradeChange : t.saveGrade}
            </Button>
          </>
        }
      >
        {submission && (
          <div className="space-y-6">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <StatusText tone="ink">
                {fill(dict.time.submittedOn, { date: formatDateTime(submission.submittedAt, locale) })}
              </StatusText>
              {submission.isLate && <StatusText tone="danger">{dict.status.late}</StatusText>}
              {submission.gradedAt && (
                <StatusText tone="muted">{fill(t.gradedOn, { date: formatDateTime(submission.gradedAt, locale) })}</StatusText>
              )}
            </p>

            <div>
              <h3 className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">{t.studentAnswer}</h3>
              {(submission.submissionText || !submission.fileUrl) && (
                <p className="mt-2 text-base leading-[26px] whitespace-pre-wrap text-ink">
                  {submission.submissionText ?? t.noAnswerText}
                </p>
              )}
              {submission.fileUrl && <FileLink url={submission.fileUrl} className="mt-2" />}
            </div>

            <form id="grade-form" onSubmit={saveGrade} noValidate className="space-y-6 border-t border-rule pt-5">
              {savedNotice && (
                <div id="g-saved" tabIndex={-1} className="outline-none">
                  <FormMessage tone="info">{t.gradeSaved}</FormMessage>
                </div>
              )}
              {errors.form && <FormMessage>{errors.form}</FormMessage>}
              <Field
                id="g-score"
                label={t.fieldScore}
                required
                hint={fill(t.scoreHint, { max: maxScore })}
                error={errors.score}
              >
                <div className="flex items-center gap-3">
                  <input
                    id="g-score"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={maxScore}
                    step={1}
                    required
                    value={scoreText}
                    {...describedBy('g-score', errors.score)}
                    onChange={(e) => {
                      setScoreText(e.target.value)
                      setErrors((prev) => ({ ...prev, score: undefined }))
                      setSavedNotice(false)
                    }}
                    className={cn(controlClass, 'w-32 font-bold tabular-nums')}
                  />
                  <span aria-hidden="true" className="font-bold text-base text-muted tabular-nums">
                    /{maxScore}
                  </span>
                </div>
              </Field>
              <Field id="g-feedback" label={t.fieldFeedback} hint={t.feedbackHint} error={errors.feedback}>
                <textarea
                  id="g-feedback"
                  rows={4}
                  maxLength={ASSIGNMENT_LIMITS.feedback}
                  value={feedback}
                  {...describedBy('g-feedback', errors.feedback)}
                  onChange={(e) => {
                    setFeedback(e.target.value)
                    setErrors((prev) => ({ ...prev, feedback: undefined }))
                    setSavedNotice(false)
                  }}
                  className={textareaClass}
                />
              </Field>
            </form>
          </div>
        )}
      </Dialog>
    </AppShell>
  )
}
