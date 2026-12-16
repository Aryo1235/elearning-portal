'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'
import { FileField } from '@/components/file-field'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { STORAGE_MAX_MB, UPLOAD_TYPES, acceptTypes, fileProblem } from '@/lib/files'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { PickedFile, storeFile } from '@/lib/upload'
import type { SubmissionType } from '@/types/api'

export interface AssignmentFormValues {
  title: string
  description: string
  instructions: string
  /** Nilai input `datetime-local`, dalam zona waktu perangkat. */
  deadline: string
  maxScore: number
  submissionType: SubmissionType
}

/** Isi permintaan ke API. Tenggat dan lampiran yang tidak diubah tidak dikirim. */
export interface AssignmentFormPayload {
  title: string
  description: string
  instructions: string
  deadline?: string
  maxScore?: number
  submissionType?: SubmissionType
  /** Tidak dikirim: lampiran lama tetap. null: lampiran lama dihapus. */
  attachmentPath?: string | null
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

/** Atribut aksesibilitas untuk field yang bisa salah (DESIGN.md 5.5). */
function invalidProps(id: string, error?: string) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

interface AssignmentFormDialogProps {
  onClose: () => void
  title: string
  saveLabel: string
  initial: AssignmentFormValues
  /** Lampiran yang sudah tersimpan (saat mengubah tugas). */
  attachmentUrl?: string | null
  /** Sudah ada siswa yang mengumpulkan: tampilkan akibat mengubah nilai maksimal dan cara pengumpulan (KT-25). */
  hasSubmissions?: boolean
  /** Nilai tertinggi yang sudah diberikan; nilai maksimal baru tidak boleh di bawahnya (KT-25). */
  highestScore?: number
  /** Dipanggil bila server menolak karena data di halaman sudah usang, supaya halaman memuat ulang. */
  onStale?: () => void
  subjectField: ReactNode
  /** Tampil menggantikan form, mis. daftar mapel gagal dimuat. */
  blocked?: ReactNode
  send: (payload: AssignmentFormPayload) => Promise<Response>
  onSaved: () => void
}

/**
 * Form tugas di dalam dialog, untuk membuat dan mengubah tugas. Dipasang hanya saat dibuka, jadi isiannya
 * selalu dimulai dari `initial`.
 */
export function AssignmentFormDialog({
  onClose,
  title,
  saveLabel,
  initial,
  attachmentUrl = null,
  hasSubmissions = false,
  highestScore = 0,
  onStale,
  subjectField,
  blocked,
  send,
  onSaved,
}: AssignmentFormDialogProps) {
  const { dict } = useLanguage()
  const t = dict.assignments
  const [form, setForm] = useState(initial)
  const [attachment, setAttachment] = useState<PickedFile | 'removed' | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [uploadPercent, setUploadPercent] = useState<number | null>(null)
  const picked = attachment === 'removed' ? null : attachment

  // Pesan galat umum ada di atas form, sedangkan tombol simpan di bawah; gulir ke pesan supaya terlihat.
  const formErrorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (errors.form) formErrorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [errors.form])

  // Selama menyimpan dialog tidak bisa ditutup, supaya unggahan lampiran tidak terputus tanpa disadari.
  const close = () => {
    if (!saving) onClose()
  }

  /** Ubah satu field dan hapus pesan error field itu, supaya pesan lama tidak tertinggal. */
  const update = <K extends keyof AssignmentFormValues>(key: K, value: AssignmentFormValues[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const selectAttachment = (file: File) => {
    const problem = fileProblem(file)
    if (!problem) setAttachment({ file })
    setErrors((prev) => ({
      ...prev,
      attachment:
        problem === 'type'
          ? t.fileWrongType
          : problem === 'empty'
            ? t.fileEmpty
            : problem === 'tooLarge'
              ? fill(t.fileTooLarge, { n: STORAGE_MAX_MB })
              : undefined,
    }))
  }

  const deadlineChanged = form.deadline !== initial.deadline

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (!form.title.trim()) next.title = t.titleRequired
    if (!form.deadline) next.deadline = t.deadlineRequired
    else if (deadlineChanged && new Date(form.deadline).getTime() <= Date.now()) next.deadline = t.deadlinePast
    if (
      !Number.isInteger(form.maxScore) ||
      form.maxScore < ASSIGNMENT_LIMITS.minMaxScore ||
      form.maxScore > ASSIGNMENT_LIMITS.maxMaxScore
    ) {
      next.maxScore = t.maxScoreRange
    } else if (form.maxScore < highestScore) {
      next.maxScore = fill(t.maxScoreBelowGiven, { n: highestScore })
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
  const fieldErrors = (fields: Record<string, string>): FormErrors => {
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

  const showRejection = async (response: Response) => {
    if (response.status === 400) {
      const body = (await response.json().catch(() => ({}))) as {
        code?: string
        highestScore?: number
        fields?: Record<string, string>
      }
      // Guru lain di tab lain baru memberi nilai lebih tinggi: muat ulang dan sebut nilai itu.
      if (body.code === 'below_given_score') {
        onStale?.()
        showErrors({ maxScore: fill(t.maxScoreBelowGiven, { n: body.highestScore ?? highestScore }) })
        return
      }
      // Lampiran tidak ditemukan di penyimpanan: lupakan alamat lama supaya diunggah lagi.
      if (body.fields?.attachmentPath && picked) setAttachment({ file: picked.file })
      showErrors(fieldErrors(body.fields ?? {}))
      return
    }
    const messages: Record<number, string> = {
      401: dict.errors.authSessionRequired,
      403: t.errorForbidden,
      404: t.errorTeacherGone,
      503: t.fileUnavailable,
    }
    setErrors({ form: messages[response.status] ?? dict.common.saveError })
  }

  /** Mengunggah lampiran. Mengembalikan alamatnya, atau null bila gagal (pesan sudah tampil). */
  const uploadAttachment = async (chosen: PickedFile) => {
    if (chosen.path) return chosen.path
    setUploadPercent(0)
    try {
      const result = await storeFile('/api/assignments/upload', chosen.file, setUploadPercent)
      if (result.status === 'ok') {
        setAttachment({ file: chosen.file, path: result.filePath })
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
      let attachmentPath: string | null | undefined = attachment === 'removed' && attachmentUrl ? null : undefined
      if (picked) {
        const uploaded = await uploadAttachment(picked)
        if (!uploaded) return
        attachmentPath = uploaded
      }
      const response = await send({
        title: form.title,
        description: form.description,
        instructions: form.instructions,
        // Dikirim sebagai ISO (UTC) supaya jam yang dipilih guru tidak bergeser bila zona waktu server berbeda.
        deadline: deadlineChanged ? new Date(form.deadline).toISOString() : undefined,
        maxScore: form.maxScore,
        submissionType: form.submissionType,
        attachmentPath,
      })
      if (!response.ok) {
        await showRejection(response)
        return
      }
      onSaved()
    } catch {
      setErrors({ form: dict.common.saveError })
    } finally {
      setSaving(false)
    }
  }

  const typeOptions: [SubmissionType, string][] = [
    ['TEXT', t.typeTEXT],
    ['FILE', t.typeFILE],
    ['BOTH', t.typeBOTH],
  ]

  return (
    <Dialog
      open
      onClose={close}
      title={title}
      footer={
        blocked ? (
          <Button variant="secondary" onClick={close}>
            {dict.common.close}
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={close} disabled={saving}>
              {dict.common.cancel}
            </Button>
            <Button type="submit" form="assignment-form" disabled={saving}>
              {uploadPercent !== null ? (
                <span className="tabular-nums">{fill(t.fileUploading, { p: uploadPercent })}</span>
              ) : saving ? (
                dict.common.saving
              ) : (
                saveLabel
              )}
            </Button>
          </>
        )
      }
    >
      {blocked ?? (
        <form id="assignment-form" onSubmit={handleSubmit} noValidate className="space-y-6">
          <div ref={formErrorRef} className="empty:hidden">
            {errors.form && <FormMessage>{errors.form}</FormMessage>}
          </div>
          <Field id="a-title" label={t.fieldTitle} required error={errors.title}>
            <input
              id="a-title"
              required
              maxLength={ASSIGNMENT_LIMITS.title}
              value={form.title}
              {...invalidProps('a-title', errors.title)}
              onChange={(e) => update('title', e.target.value)}
              className={controlClass}
            />
          </Field>
          {subjectField}
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_11rem]">
            <Field id="a-deadline" label={t.fieldDeadline} required error={errors.deadline}>
              <input
                id="a-deadline"
                type="datetime-local"
                required
                value={form.deadline}
                {...invalidProps('a-deadline', errors.deadline)}
                onChange={(e) => update('deadline', e.target.value)}
                className={controlClass}
              />
            </Field>
            <Field id="a-max" label={t.fieldMaxScore} required error={errors.maxScore}>
              <input
                id="a-max"
                type="number"
                inputMode="numeric"
                min={ASSIGNMENT_LIMITS.minMaxScore}
                max={ASSIGNMENT_LIMITS.maxMaxScore}
                required
                value={form.maxScore}
                {...invalidProps('a-max', errors.maxScore)}
                onChange={(e) => update('maxScore', Number(e.target.value))}
                className={controlClass}
              />
            </Field>
          </div>
          <Field id="a-type" label={t.fieldType} required>
            <select
              id="a-type"
              value={form.submissionType}
              onChange={(e) => update('submissionType', e.target.value as SubmissionType)}
              className={controlClass}
            >
              {typeOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          {hasSubmissions && <p className="-mt-2 text-sm leading-[22px] text-muted">{t.changeNotice}</p>}
          <Field id="a-description" label={t.fieldDescription} error={errors.description}>
            <textarea
              id="a-description"
              rows={2}
              maxLength={ASSIGNMENT_LIMITS.description}
              value={form.description}
              {...invalidProps('a-description', errors.description)}
              onChange={(e) => update('description', e.target.value)}
              className={textareaClass}
            />
          </Field>
          <Field id="a-instructions" label={t.fieldInstructions} error={errors.instructions}>
            <textarea
              id="a-instructions"
              rows={5}
              maxLength={ASSIGNMENT_LIMITS.instructions}
              value={form.instructions}
              {...invalidProps('a-instructions', errors.instructions)}
              onChange={(e) => update('instructions', e.target.value)}
              className={textareaClass}
            />
          </Field>
          <FileField
            id="a-attachment"
            label={t.attachment}
            hint={fill(t.attachmentHint, { n: STORAGE_MAX_MB })}
            accept={acceptTypes(UPLOAD_TYPES)}
            error={errors.attachment}
            disabled={saving}
            file={picked?.file ?? null}
            currentUrl={attachment === null ? attachmentUrl : null}
            onSelect={selectAttachment}
            onRemove={() => {
              setAttachment('removed')
              setErrors((prev) => ({ ...prev, attachment: undefined }))
            }}
          />
        </form>
      )}
    </Dialog>
  )
}
