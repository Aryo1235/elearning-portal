'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass } from '@/components/ui/field'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { currentAcademicYear, gradeRoman } from '@/lib/format'
import { CLASS_LIMITS } from '@/lib/schemas/limits'
import type { AdminClass } from '@/types/api'

type FieldKey = 'name' | 'gradeLevel' | 'academicYear'
type FormErrors = Partial<Record<FieldKey | 'form', string>>

/** Urutan field di form, untuk memindahkan fokus ke field pertama yang salah. */
const fieldOrder: FieldKey[] = ['name', 'gradeLevel', 'academicYear']
const fieldId: Record<FieldKey, string> = { name: 'c-name', gradeLevel: 'c-grade', academicYear: 'c-year' }

/** Sama dengan aturan server: dua tahun berurutan, mis. 2026/2027. */
function isAcademicYear(value: string) {
  const match = /^(\d{4})\/(\d{4})$/.exec(value)
  return match !== null && Number(match[2]) === Number(match[1]) + 1
}

/** Atribut aksesibilitas (DESIGN.md 5.5). `Field` menampilkan error menggantikan hint, jadi yang dirujuk salah satunya. */
function describedBy(id: string, error?: string, hint?: boolean) {
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': described }
}

/**
 * Form tambah dan ubah kelas (FR-ADM-06) di dalam dialog. Tingkat hanya VII, VIII, IX (KT-07 a). Saat mengubah,
 * status aktif ada di form, dan bagian bawah menjelaskan apakah kelas boleh dihapus (KT-26).
 */
export function ClassFormDialog({
  editing,
  onClose,
  onSaved,
  onGone,
  onDelete,
}: {
  /** null: tambah kelas baru. */
  editing: AdminClass | null
  onClose: () => void
  onSaved: (saved: AdminClass, created: boolean) => void
  /** Kelas ternyata sudah dihapus: dialog ditutup dan daftar dimuat ulang. */
  onGone: () => void
  onDelete: () => void
}) {
  const { dict } = useLanguage()
  const t = dict.adminClasses
  const [form, setForm] = useState(() => ({
    name: editing?.name ?? '',
    gradeLevel: editing ? String(editing.gradeLevel) : '',
    academicYear: editing?.academicYear ?? currentAcademicYear(),
    isActive: editing?.isActive ?? true,
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const formErrorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (errors.form) formErrorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [errors.form])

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
    if (!form.gradeLevel) found.gradeLevel = t.gradeRequired
    const year = form.academicYear.trim()
    if (!year) found.academicYear = t.yearRequired
    else if (!isAcademicYear(year)) found.academicYear = t.yearInvalid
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
      showErrors({ name: fill(t.duplicate, { name: form.name.trim(), year: form.academicYear.trim() }) })
      return
    }
    if (response.status === 400) {
      const fields = body.fields ?? {}
      const found: FormErrors = {}
      if (fields.name) found.name = form.name.trim() ? t.textInvalid : t.nameRequired
      if (fields.gradeLevel) found.gradeLevel = t.gradeRequired
      if (fields.academicYear) found.academicYear = form.academicYear.trim() ? t.yearInvalid : t.yearRequired
      if (Object.keys(found).length === 0) found.form = t.errorInvalid
      showErrors(found)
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
    const gradeLevel = Number(form.gradeLevel)
    const academicYear = form.academicYear.trim()
    // Saat mengubah, hanya field yang benar-benar diganti yang dikirim, supaya perubahan dari tab atau admin lain
    // sejak dialog dibuka tidak tertimpa nilai lama (mis. admin hanya menonaktifkan kelas).
    const payload = editing
      ? {
          ...(name !== editing.name ? { name } : {}),
          ...(gradeLevel !== editing.gradeLevel ? { gradeLevel } : {}),
          ...(academicYear !== editing.academicYear ? { academicYear } : {}),
          ...(form.isActive !== editing.isActive ? { isActive: form.isActive } : {}),
        }
      : { name, gradeLevel, academicYear }
    if (editing && Object.keys(payload).length === 0) {
      onClose()
      return
    }
    setSaving(true)
    setErrors({})
    try {
      const response = await fetch(editing ? `/api/admin/classes/${editing.id}` : '/api/admin/classes', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        await showRejection(response)
        return
      }
      onSaved((await response.json()) as AdminClass, !editing)
    } catch {
      setErrors({ form: dict.common.saveError })
    } finally {
      setSaving(false)
    }
  }

  const counts = editing?.counts
  // Hanya alasan yang berlaku yang disebut: kelas berisi 3 mapel tanpa siswa tidak ditulis "0 siswa".
  const blockedReasons = counts
    ? [
        { key: 'students', n: counts.students, text: t.blockedStudents },
        { key: 'subjects', n: counts.subjects, text: t.blockedSubjects },
        { key: 'content', n: counts.content, text: t.blockedContent },
      ].filter((reason) => reason.n > 0)
    : []
  const inUse = blockedReasons.length > 0
  // Tingkat di luar VII-IX dari data lama tetap tampil apa adanya (tidak bisa dipilih lagi), bukan diam-diam
  // tampil sebagai VII. Selama tidak diganti, tingkat itu tidak ikut dikirim.
  const legacyGrade =
    editing && !(CLASS_LIMITS.gradeLevels as readonly number[]).includes(editing.gradeLevel) ? editing.gradeLevel : null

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
          <Button type="submit" form="class-form" disabled={saving}>
            {saving ? dict.common.saving : editing ? dict.assignments.saveChanges : t.saveNew}
          </Button>
        </>
      }
    >
      <form id="class-form" onSubmit={handleSubmit} noValidate className="space-y-6">
        <div ref={formErrorRef} className="empty:hidden">
          {errors.form && <FormMessage>{errors.form}</FormMessage>}
        </div>
        <Field id="c-name" label={t.fieldName} required error={errors.name} hint={t.nameHint}>
          <input
            id="c-name"
            required
            maxLength={CLASS_LIMITS.name}
            autoComplete="off"
            value={form.name}
            {...describedBy('c-name', errors.name, true)}
            onChange={(e) => update('name', e.target.value)}
            className={controlClass}
          />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="c-grade" label={t.fieldGrade} required error={errors.gradeLevel}>
            <select
              id="c-grade"
              required
              value={form.gradeLevel}
              {...describedBy('c-grade', errors.gradeLevel)}
              onChange={(e) => update('gradeLevel', e.target.value)}
              className={controlClass}
            >
              <option value="" disabled>
                {t.gradePlaceholder}
              </option>
              {legacyGrade !== null && (
                <option value={String(legacyGrade)} disabled>
                  {gradeRoman(legacyGrade)}
                </option>
              )}
              {CLASS_LIMITS.gradeLevels.map((level) => (
                <option key={level} value={String(level)}>
                  {gradeRoman(level)}
                </option>
              ))}
            </select>
          </Field>
          <Field id="c-year" label={t.fieldYear} required error={errors.academicYear} hint={t.yearHint}>
            <input
              id="c-year"
              required
              maxLength={9}
              autoComplete="off"
              value={form.academicYear}
              {...describedBy('c-year', errors.academicYear, true)}
              onChange={(e) => update('academicYear', e.target.value)}
              className={controlClass}
            />
          </Field>
        </div>
        {editing && (
          <div>
            <label htmlFor="c-active" className="flex min-h-11 cursor-pointer items-center gap-3 text-base leading-[26px] text-ink">
              <input
                id="c-active"
                type="checkbox"
                checked={form.isActive}
                aria-describedby="c-active-hint"
                onChange={(e) => update('isActive', e.target.checked)}
                className="size-5 shrink-0 accent-action"
              />
              {t.fieldActive}
            </label>
            <p id="c-active-hint" className="text-sm leading-[22px] text-muted">
              {t.activeHint}
            </p>
          </div>
        )}
      </form>

      {editing && counts && (
        <section aria-labelledby="c-delete-heading" className="mt-8 border-t border-rule pt-6">
          <h3 id="c-delete-heading" className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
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
