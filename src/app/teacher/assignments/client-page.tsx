'use client'

import { Plus } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate } from '@/components/deadline'
import { FileField, FileLink } from '@/components/file-field'
import { SubjectSelect } from '@/components/subject-select'
import { Button, buttonClasses } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { STORAGE_MAX_MB, fileProblem } from '@/lib/files'
import { formatDateTime } from '@/lib/format'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { PickedFile, storeFile } from '@/lib/upload'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { SubmissionType, TeacherAssignment, TeacherOptions } from '@/types/api'

/** API guru mengembalikan semua kolom tugas, termasuk instruksi yang tidak ada di tipe bersama. */
type AssignmentDetail = TeacherAssignment & { instructions?: string | null }

interface FormState {
  title: string
  description: string
  instructions: string
  subjectId: string
  classId: string
  deadline: string
  maxScore: number
  submissionType: SubmissionType
}

type FieldKey = 'title' | 'deadline' | 'maxScore' | 'description' | 'instructions' | 'attachment'
type FormErrors = Partial<Record<FieldKey | 'form', string>>

/** Urutan field di form, untuk memindahkan fokus ke field pertama yang salah. */
const fieldOrder: FieldKey[] = ['title', 'deadline', 'maxScore', 'description', 'instructions', 'attachment']
const fieldId: Record<FieldKey, string> = {
  title: 'a-title',
  deadline: 'a-deadline',
  maxScore: 'a-max',
  description: 'a-description',
  instructions: 'a-instructions',
  attachment: 'a-attachment',
}

const emptyForm: FormState = {
  title: '',
  description: '',
  instructions: '',
  subjectId: '',
  classId: '',
  deadline: '',
  maxScore: 100,
  submissionType: 'TEXT',
}

/** Atribut aksesibilitas untuk field yang bisa salah (DESIGN.md 5.5). */
function invalidProps(id: string, error?: string) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

export default function TeacherAssignmentsClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const now = useNow()
  const list = useFetch<AssignmentDetail[]>('/api/assignments')
  const options = useFetch<TeacherOptions>('/api/teacher/data')

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [attachment, setAttachment] = useState<PickedFile | null>(null)
  const [uploadPercent, setUploadPercent] = useState<number | null>(null)
  const [selected, setSelected] = useState<AssignmentDetail | null>(null)
  // Pesan galat umum ada di atas form, sedangkan tombol simpan di bawah; gulir ke pesan supaya terlihat.
  const formErrorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (errors.form) formErrorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [errors.form])

  const hasSubjects = (options.data?.subjects.length ?? 0) > 0
  // Bila daftar mapel baru selesai dimuat setelah dialog dibuka (mis. lewat "Muat ulang"), pakai mapel pertama.
  const firstSubject = options.data?.subjects[0]
  const subjectChoice = form.subjectId
    ? { subjectId: form.subjectId, classId: form.classId }
    : { subjectId: firstSubject?.id ?? '', classId: firstSubject?.classId ?? '' }
  const canCreate = !options.error && hasSubjects

  const openForm = () => {
    const first = options.data?.subjects[0]
    setForm({ ...emptyForm, subjectId: first?.id ?? '', classId: first?.classId ?? '' })
    setAttachment(null)
    setErrors({})
    setOpen(true)
  }

  // Selama menyimpan dialog tidak bisa ditutup, supaya unggahan lampiran tidak terputus tanpa disadari.
  const closeForm = () => {
    if (!saving) setOpen(false)
  }

  const selectAttachment = (file: File) => {
    const problem = fileProblem(file)
    if (!problem) setAttachment({ file })
    setErrors((prev) => ({
      ...prev,
      attachment:
        problem === 'empty'
          ? dict.assignments.fileEmpty
          : problem === 'tooLarge'
            ? fill(dict.assignments.fileTooLarge, { n: STORAGE_MAX_MB })
            : undefined,
    }))
  }

  /** Ubah satu field dan hapus pesan error field itu, supaya pesan lama tidak tertinggal. */
  const update = <K extends keyof FormState>(key: K, value: FormState[K], errorKey?: keyof FormErrors) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errorKey) setErrors((prev) => ({ ...prev, [errorKey]: undefined }))
  }

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (!form.title.trim()) next.title = dict.assignments.titleRequired
    if (!form.deadline) next.deadline = dict.assignments.deadlineRequired
    else if (new Date(form.deadline).getTime() <= Date.now()) next.deadline = dict.assignments.deadlinePast
    if (
      !Number.isInteger(form.maxScore) ||
      form.maxScore < ASSIGNMENT_LIMITS.minMaxScore ||
      form.maxScore > ASSIGNMENT_LIMITS.maxMaxScore
    ) {
      next.maxScore = dict.assignments.maxScoreRange
    }
    return next
  }

  /** Tampilkan error dan arahkan fokus ke field pertama yang salah (atau tetap di form bila error umum). */
  const showErrors = (found: FormErrors) => {
    setErrors(found)
    const first = fieldOrder.find((key) => found[key])
    // Ditunda satu frame: selama menyimpan, pilihan berkas dinonaktifkan sehingga belum bisa menerima fokus.
    if (first) requestAnimationFrame(() => document.getElementById(fieldId[first])?.focus())
  }

  /**
   * Penolakan 400 dari server diterjemahkan ke pesan per field dalam bahasa aktif. Form sudah memeriksa
   * hal yang sama, jadi ini terutama menangkap karakter yang tidak bisa disimpan dan jam perangkat yang meleset.
   */
  const serverErrors = (fields: Record<string, string>): FormErrors => {
    const t = dict.assignments
    const found: FormErrors = {}
    if (fields.title) found.title = form.title.trim() ? t.textInvalid : t.titleRequired
    if (fields.deadline) found.deadline = form.deadline ? t.deadlinePast : t.deadlineRequired
    if (fields.maxScore) found.maxScore = t.maxScoreRange
    if (fields.description) found.description = t.textInvalid
    if (fields.instructions) found.instructions = t.textInvalid
    if (fields.attachmentPath) found.attachment = t.attachmentUploadError
    if (Object.keys(found).length === 0) found.form = t.errorInvalid
    return found
  }

  /** Mengunggah lampiran. Mengembalikan alamatnya, atau null bila gagal (pesan sudah tampil). */
  const uploadAttachment = async (picked: PickedFile) => {
    const t = dict.assignments
    if (picked.path) return picked.path
    setUploadPercent(0)
    try {
      const result = await storeFile('/api/assignments/upload', picked.file, setUploadPercent)
      if (result.status === 'ok') {
        setAttachment({ file: picked.file, path: result.filePath })
        return result.filePath
      }
      if (result.status === 'rejected') {
        const { status } = result.response
        if (status === 401 || status === 403) setErrors({ form: dict.errors.authSessionRequired })
        else showErrors({ attachment: status === 503 ? t.fileUnavailable : t.attachmentUploadError })
        return null
      }
      showErrors({
        attachment: result.status === 'tooLarge' ? fill(t.fileTooLarge, { n: STORAGE_MAX_MB }) : t.attachmentUploadError,
      })
      return null
    } finally {
      setUploadPercent(null)
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving) return
    const found = validate()
    if (Object.keys(found).length > 0) {
      showErrors(found)
      return
    }
    setSaving(true)
    setErrors({})
    try {
      let attachmentPath: string | undefined
      if (attachment) {
        const uploaded = await uploadAttachment(attachment)
        if (!uploaded) return
        attachmentPath = uploaded
      }
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Tenggat dikirim sebagai ISO (UTC) supaya jam yang dipilih guru tidak bergeser bila zona waktu server berbeda.
        body: JSON.stringify({
          ...form,
          ...subjectChoice,
          deadline: new Date(form.deadline).toISOString(),
          attachmentPath,
        }),
      })
      if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { fields?: Record<string, string> }
        // Lampiran tidak ditemukan di penyimpanan: lupakan alamat lama supaya diunggah lagi.
        if (body.fields?.attachmentPath && attachment) setAttachment({ file: attachment.file })
        showErrors(serverErrors(body.fields ?? {}))
        return
      }
      if (response.status === 403) {
        setErrors({ form: dict.assignments.errorForbidden })
        return
      }
      if (!response.ok) throw new Error(String(response.status))
      setOpen(false)
      list.reload()
    } catch {
      setErrors({ form: dict.common.saveError })
    } finally {
      setSaving(false)
    }
  }

  const typeLabel = (type: SubmissionType) =>
    ({ TEXT: dict.assignments.typeTEXT, FILE: dict.assignments.typeFILE, BOTH: dict.assignments.typeBOTH })[type]

  const time = (value: string) => new Date(value).getTime()
  const ungraded = (a: AssignmentDetail) => a.submissions.filter((s) => s.score === null).length

  const assignments = list.data ?? []
  // Kelompok menurut keadaan (DESIGN.md 5.1): tenggat terdekat di atas, yang sudah lewat terbaru di atas.
  const running = assignments
    .filter((a) => time(a.deadline) >= now)
    .sort((a, b) => time(a.deadline) - time(b.deadline))
  const past = assignments
    .filter((a) => time(a.deadline) < now)
    .sort((a, b) => time(b.deadline) - time(a.deadline))
  const totalUngraded = assignments.reduce((sum, a) => sum + ungraded(a), 0)

  const groups = [
    { id: 'group-open', title: dict.assignments.groupOpen, items: running },
    { id: 'group-past', title: dict.assignments.groupPast, items: past },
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
        {!a.isActive && <StatusText tone="muted">{dict.assignments.inactive}</StatusText>}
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
        <ErrorState onRetry={list.reload} message={dict.assignments.loadError} />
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
                        {a.subject.name}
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

      <Dialog
        open={open}
        onClose={closeForm}
        title={dict.assignments.createTitle}
        footer={
          canCreate ? (
            <>
              <Button variant="secondary" onClick={closeForm} disabled={saving}>
                {dict.common.cancel}
              </Button>
              <Button type="submit" form="assignment-form" disabled={saving}>
                {uploadPercent !== null ? (
                  <span className="tabular-nums">{fill(dict.assignments.fileUploading, { p: uploadPercent })}</span>
                ) : saving ? (
                  dict.common.saving
                ) : (
                  dict.assignments.save
                )}
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {dict.common.close}
            </Button>
          )
        }
      >
        {options.error ? (
          <ErrorState onRetry={options.reload} message={dict.assignments.optionsLoadError} />
        ) : !hasSubjects ? (
          <FormMessage tone="info">{dict.assignments.noSubjects}</FormMessage>
        ) : (
          <form id="assignment-form" onSubmit={handleSubmit} noValidate className="space-y-6">
            <div ref={formErrorRef} className="empty:hidden">
              {errors.form && <FormMessage>{errors.form}</FormMessage>}
            </div>
            <Field id="a-title" label={dict.assignments.fieldTitle} required error={errors.title}>
              <input
                id="a-title"
                required
                maxLength={ASSIGNMENT_LIMITS.title}
                value={form.title}
                {...invalidProps('a-title', errors.title)}
                onChange={(e) => update('title', e.target.value, 'title')}
                className={controlClass}
              />
            </Field>
            <Field id="a-subject" label={dict.assignments.fieldSubject} required>
              <SubjectSelect
                id="a-subject"
                options={options.data!}
                value={subjectChoice.subjectId}
                onChange={(subjectId, classId) => setForm({ ...form, subjectId, classId })}
              />
            </Field>
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <Field id="a-deadline" label={dict.assignments.fieldDeadline} required error={errors.deadline}>
                <input
                  id="a-deadline"
                  type="datetime-local"
                  required
                  value={form.deadline}
                  {...invalidProps('a-deadline', errors.deadline)}
                  onChange={(e) => update('deadline', e.target.value, 'deadline')}
                  className={controlClass}
                />
              </Field>
              <Field id="a-max" label={dict.assignments.fieldMaxScore} required error={errors.maxScore}>
                <input
                  id="a-max"
                  type="number"
                  inputMode="numeric"
                  min={ASSIGNMENT_LIMITS.minMaxScore}
                  max={ASSIGNMENT_LIMITS.maxMaxScore}
                  required
                  value={form.maxScore}
                  {...invalidProps('a-max', errors.maxScore)}
                  onChange={(e) => update('maxScore', Number(e.target.value), 'maxScore')}
                  className={controlClass}
                />
              </Field>
            </div>
            <Field id="a-type" label={dict.assignments.fieldType} required>
              <select
                id="a-type"
                value={form.submissionType}
                onChange={(e) => setForm({ ...form, submissionType: e.target.value as SubmissionType })}
                className={controlClass}
              >
                <option value="TEXT">{dict.assignments.typeTEXT}</option>
                <option value="FILE">{dict.assignments.typeFILE}</option>
                <option value="BOTH">{dict.assignments.typeBOTH}</option>
              </select>
            </Field>
            <Field id="a-description" label={dict.assignments.fieldDescription} error={errors.description}>
              <textarea
                id="a-description"
                rows={2}
                maxLength={ASSIGNMENT_LIMITS.description}
                value={form.description}
                {...invalidProps('a-description', errors.description)}
                onChange={(e) => update('description', e.target.value, 'description')}
                className={textareaClass}
              />
            </Field>
            <Field id="a-instructions" label={dict.assignments.fieldInstructions} error={errors.instructions}>
              <textarea
                id="a-instructions"
                rows={5}
                maxLength={ASSIGNMENT_LIMITS.instructions}
                value={form.instructions}
                {...invalidProps('a-instructions', errors.instructions)}
                onChange={(e) => update('instructions', e.target.value, 'instructions')}
                className={textareaClass}
              />
            </Field>
            <FileField
              id="a-attachment"
              label={dict.assignments.attachment}
              hint={fill(dict.assignments.attachmentHint, { n: STORAGE_MAX_MB })}
              error={errors.attachment}
              disabled={saving}
              file={attachment?.file ?? null}
              onSelect={selectAttachment}
              onRemove={() => {
                setAttachment(null)
                setErrors((prev) => ({ ...prev, attachment: undefined }))
              }}
            />
          </form>
        )}
      </Dialog>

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
                <dd className="mt-1 font-mono text-base text-ink tabular-nums">{formatDateTime(selected.deadline, locale)}</dd>
                <dd className="mt-0.5">
                  <StatusText tone="muted">
                    {time(selected.deadline) >= now ? dict.assignments.groupOpen : dict.assignments.groupPast}
                  </StatusText>
                </dd>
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
