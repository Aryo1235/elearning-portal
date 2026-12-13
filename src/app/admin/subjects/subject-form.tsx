'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { SUBJECT_LIMITS } from '@/lib/schemas/limits'
import type { AdminSubject, AdminSubjectClass, AdminTeacherOption } from '@/types/api'

type FieldKey = 'name' | 'description' | 'classId' | 'teacherId' | 'kkm'
type FormErrors = Partial<Record<FieldKey | 'form', string>>

/** Urutan field di form, untuk memindahkan fokus ke field pertama yang salah. */
const fieldOrder: FieldKey[] = ['name', 'description', 'classId', 'teacherId', 'kkm']
const fieldId: Record<FieldKey, string> = {
  name: 's-name',
  description: 's-description',
  classId: 's-class',
  teacherId: 's-teacher',
  kkm: 's-kkm',
}

/** Sama dengan aturan server: bilangan bulat 0 sampai 100. */
function parseKkm(value: string): number | null {
  if (!/^\d{1,3}$/.test(value.trim())) return null
  const kkm = Number(value.trim())
  return kkm >= SUBJECT_LIMITS.minKkm && kkm <= SUBJECT_LIMITS.maxKkm ? kkm : null
}

/** Atribut aksesibilitas (DESIGN.md 5.5). `Field` menampilkan error menggantikan hint, jadi yang dirujuk salah satunya. */
function describedBy(id: string, error?: string, hint?: boolean) {
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': described }
}

/**
 * Form tambah dan ubah mapel (FR-ADM-05) di dalam dialog: nama, deskripsi, kelas, guru pengampu (boleh kosong),
 * dan KKM (KT-13). Kelas hanya bisa diganti selama mapel belum punya materi, tugas, kuis, atau nilai. Saat
 * mengubah, status aktif ada di form, dan bagian bawah menjelaskan apakah mapel boleh dihapus (KT-26).
 */
export function SubjectFormDialog({
  editing,
  currentCounts,
  classes,
  teachers,
  defaultClassId,
  classLabel,
  onClose,
  onSaved,
  onGone,
  onStale,
  onDelete,
}: {
  /** null: tambah mapel baru. */
  editing: AdminSubject | null
  /**
   * Jumlah isi mapel dari daftar terbaru (mis. sesudah ditolak 409 lalu dimuat ulang). `editing` tetap dipakai
   * sebagai pembanding perubahan, supaya field yang tidak disentuh tidak ikut terkirim.
   */
  currentCounts?: AdminSubject['counts']
  classes: AdminSubjectClass[]
  teachers: AdminTeacherOption[]
  /** Kelas yang sedang dibuka di halaman, jadi pilihan awal saat menambah mapel. */
  defaultClassId: string
  classLabel: (classId: string) => string
  onClose: () => void
  onSaved: (saved: AdminSubject, created: boolean) => void
  /** Mapel ternyata sudah dihapus: dialog ditutup dan daftar dimuat ulang. */
  onGone: () => void
  /** Pilihan kelas atau guru sudah berubah di server: muat ulang daftar tanpa menutup dialog. */
  onStale: () => void
  onDelete: () => void
}) {
  const { dict } = useLanguage()
  const t = dict.adminSubjects
  const [form, setForm] = useState(() => ({
    name: editing?.name ?? '',
    description: editing?.description ?? '',
    classId: editing?.classId ?? defaultClassId,
    teacherId: editing?.teacherId ?? '',
    kkm: String(editing?.kkm ?? SUBJECT_LIMITS.defaultKkm),
    isActive: editing?.isActive ?? true,
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const formErrorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (errors.form) formErrorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [errors.form])

  const counts = currentCounts ?? editing?.counts
  const inUse = counts ? counts.content > 0 || counts.grades > 0 : false
  const classLocked = Boolean(editing) && inUse

  // Nilai yang tampil di select selalu sama dengan yang dikirim. Kelas terkunci memakai kelas tersimpan. Pilihan
  // yang hilang dari daftar sesudah dimuat ulang (kelas atau guru dihapus) dianggap kosong, kecuali guru yang
  // memang tersimpan di mapel ini, supaya mapel tidak diam-diam kehilangan gurunya.
  const classValue =
    classLocked && editing ? editing.classId : classes.some((c) => c.id === form.classId) ? form.classId : ''
  const teacherValue =
    !form.teacherId || form.teacherId === editing?.teacherId || teachers.some((item) => item.id === form.teacherId)
      ? form.teacherId
      : ''

  // Kelas atau guru yang tersimpan atau sedang terpilih tetap tampil walau sudah nonaktif, tetapi tidak bisa dipilih.
  const classOptions = classes.filter((c) => c.isActive || c.id === editing?.classId || c.id === classValue)
  const teacherOptions = teachers.filter(
    (teacher) => teacher.isActive || teacher.id === editing?.teacherId || teacher.id === teacherValue,
  )

  const close = () => {
    if (!saving) onClose()
  }

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validate = (): FormErrors => {
    const found: FormErrors = {}
    if (!form.name.trim()) found.name = t.nameRequired
    if (!classValue) found.classId = t.classRequired
    if (parseKkm(form.kkm) === null) found.kkm = t.kkmInvalid
    return found
  }

  const showErrors = (found: FormErrors) => {
    setErrors(found)
    const first = fieldOrder.find((key) => found[key])
    if (first) requestAnimationFrame(() => document.getElementById(fieldId[first])?.focus())
  }

  /** Penolakan server diterjemahkan ke pesan per field dalam bahasa aktif. */
  const showRejection = async (response: Response) => {
    const body = (await response.json().catch(() => ({}))) as { code?: string; fields?: Record<string, string> }
    if (response.status === 409 && body.code === 'duplicate') {
      showErrors({ name: fill(t.duplicate, { name: form.name.trim(), className: classLabel(classValue) }) })
      return
    }
    if (response.status === 409 && body.code === 'class_locked') {
      showErrors({ classId: t.classLocked })
      onStale()
      return
    }
    if (response.status === 400) {
      const fields = body.fields ?? {}
      const found: FormErrors = {}
      if (fields.name) found.name = form.name.trim() ? t.textInvalid : t.nameRequired
      if (fields.description) found.description = t.textInvalid
      if (fields.classId) found.classId = classValue ? t.classNotActive : t.classRequired
      if (fields.teacherId) found.teacherId = t.teacherNotActive
      if (fields.kkm) found.kkm = t.kkmInvalid
      if (Object.keys(found).length === 0) found.form = t.errorInvalid
      showErrors(found)
      if (fields.classId || fields.teacherId) onStale()
      return
    }
    if (response.status === 404 && editing) {
      onGone()
      return
    }
    setErrors({
      form: response.status === 401 || response.status === 403 ? dict.errors.authSessionRequired : dict.common.saveError,
    })
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving) return
    const found = validate()
    if (Object.keys(found).length > 0) {
      showErrors(found)
      return
    }
    const name = form.name.trim()
    const description = form.description.trim() || null
    const teacherId = teacherValue || null
    const kkm = parseKkm(form.kkm) as number
    // Saat mengubah, hanya field yang benar-benar diganti yang dikirim, supaya perubahan dari tab atau admin lain
    // sejak dialog dibuka tidak tertimpa nilai lama (mis. admin hanya menonaktifkan mapel).
    const payload = editing
      ? {
          ...(name !== editing.name ? { name } : {}),
          ...(description !== (editing.description || null) ? { description } : {}),
          ...(classValue !== editing.classId ? { classId: classValue } : {}),
          ...(teacherId !== editing.teacherId ? { teacherId } : {}),
          ...(kkm !== editing.kkm ? { kkm } : {}),
          ...(form.isActive !== editing.isActive ? { isActive: form.isActive } : {}),
        }
      : { name, description, classId: classValue, teacherId, kkm }
    if (editing && Object.keys(payload).length === 0) {
      onClose()
      return
    }
    setSaving(true)
    setErrors({})
    try {
      const response = await fetch(editing ? `/api/admin/subjects/${editing.id}` : '/api/admin/subjects', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        await showRejection(response)
        return
      }
      onSaved((await response.json()) as AdminSubject, !editing)
    } catch {
      setErrors({ form: dict.common.saveError })
    } finally {
      setSaving(false)
    }
  }

  // Hanya alasan yang berlaku yang disebut: mapel berisi 3 materi tanpa nilai tidak ditulis "0 nilai".
  const blockedReasons = counts
    ? [
        { key: 'content', n: counts.content, text: t.blockedContent },
        { key: 'grades', n: counts.grades, text: t.blockedGrades },
      ].filter((reason) => reason.n > 0)
    : []

  return (
    <Dialog
      open
      onClose={close}
      title={editing ? fill(t.editTitle, { name: editing.name }) : t.addTitle}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            {dict.common.cancel}
          </Button>
          <Button type="submit" form="subject-form" disabled={saving}>
            {saving ? dict.common.saving : editing ? dict.assignments.saveChanges : t.saveNew}
          </Button>
        </>
      }
    >
      <form id="subject-form" onSubmit={handleSubmit} noValidate className="space-y-6">
        <div ref={formErrorRef} className="empty:hidden">
          {errors.form && <FormMessage>{errors.form}</FormMessage>}
        </div>
        <Field id="s-name" label={t.fieldName} required error={errors.name} hint={t.nameHint}>
          <input
            id="s-name"
            required
            maxLength={SUBJECT_LIMITS.name}
            autoComplete="off"
            value={form.name}
            {...describedBy('s-name', errors.name, true)}
            onChange={(e) => update('name', e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field id="s-description" label={t.fieldDescription} error={errors.description}>
          <textarea
            id="s-description"
            rows={2}
            maxLength={SUBJECT_LIMITS.description}
            value={form.description}
            {...describedBy('s-description', errors.description)}
            onChange={(e) => update('description', e.target.value)}
            className={textareaClass}
          />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            id="s-class"
            label={t.fieldClass}
            required
            error={errors.classId}
            hint={classLocked ? t.classLockedHint : undefined}
          >
            <select
              id="s-class"
              required
              disabled={classLocked}
              value={classValue}
              {...describedBy('s-class', errors.classId, classLocked)}
              onChange={(e) => update('classId', e.target.value)}
              className={controlClass}
            >
              <option value="" disabled>
                {t.classPlaceholder}
              </option>
              {classOptions.map((c) => (
                <option key={c.id} value={c.id} disabled={!c.isActive}>
                  {c.isActive ? classLabel(c.id) : fill(t.inactiveOption, { name: classLabel(c.id) })}
                </option>
              ))}
            </select>
          </Field>
          <Field id="s-kkm" label={t.fieldKkm} required error={errors.kkm} hint={t.kkmHint}>
            <input
              id="s-kkm"
              type="number"
              inputMode="numeric"
              min={SUBJECT_LIMITS.minKkm}
              max={SUBJECT_LIMITS.maxKkm}
              step={1}
              required
              value={form.kkm}
              {...describedBy('s-kkm', errors.kkm, true)}
              onChange={(e) => update('kkm', e.target.value)}
              className={controlClass}
            />
          </Field>
        </div>
        <Field id="s-teacher" label={t.fieldTeacher} error={errors.teacherId} hint={t.teacherHint}>
          <select
            id="s-teacher"
            value={teacherValue}
            {...describedBy('s-teacher', errors.teacherId, true)}
            onChange={(e) => update('teacherId', e.target.value)}
            className={controlClass}
          >
            <option value="">{t.noTeacherOption}</option>
            {teacherOptions.map((teacher) => (
              <option key={teacher.id} value={teacher.id} disabled={!teacher.isActive}>
                {teacher.isActive ? teacher.name : fill(t.inactiveOption, { name: teacher.name })}
              </option>
            ))}
          </select>
        </Field>
        {editing && (
          <div>
            <label htmlFor="s-active" className="flex min-h-11 cursor-pointer items-center gap-3 text-base leading-[26px] text-ink">
              <input
                id="s-active"
                type="checkbox"
                checked={form.isActive}
                aria-describedby="s-active-hint"
                onChange={(e) => update('isActive', e.target.checked)}
                className="size-5 shrink-0 accent-action"
              />
              {t.fieldActive}
            </label>
            <p id="s-active-hint" className="text-sm leading-[22px] text-muted">
              {t.activeHint}
            </p>
          </div>
        )}
      </form>

      {editing && counts && (
        <section aria-labelledby="s-delete-heading" className="mt-8 border-t border-rule pt-6">
          <h3 id="s-delete-heading" className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
            {t.deleteSection}
          </h3>
          {inUse ? (
            <div className="mt-1 text-sm leading-[22px] text-muted">
              <p>{t.deleteBlockedIntro}</p>
              <ul className="mt-1 list-disc pl-5">
                {blockedReasons.map((reason) => (
                  <li key={reason.key}>{fill(reason.text, { n: reason.n })}</li>
                ))}
              </ul>
              <p className="mt-1">{t.deleteBlockedHint}</p>
            </div>
          ) : (
            <p className="mt-1 text-sm leading-[22px] text-muted">{t.deleteEmptyNote}</p>
          )}
          {!inUse && (
            <Button variant="danger" size="sm" className="mt-4" onClick={onDelete} disabled={saving}>
              {t.delete}
            </Button>
          )}
        </section>
      )}
    </Dialog>
  )
}
