'use client'

import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass } from '@/components/ui/field'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { userInUse } from '@/lib/account-rules'
import { USER_LIMITS } from '@/lib/schemas/limits'
import { cn } from '@/lib/utils'
import type { AdminSubjectClass, AdminUser, AdminUserRole } from '@/types/api'
import { ChildrenField } from './children-field'

type FieldKey = 'name' | 'email' | 'password' | 'classId' | 'children'
type FormErrors = Partial<Record<FieldKey | 'form', string>>

/** Urutan field di form, untuk memindahkan fokus ke field pertama yang salah. */
const fieldOrder: FieldKey[] = ['name', 'email', 'password', 'classId', 'children']
const fieldId: Record<FieldKey, string> = {
  name: 'u-name',
  email: 'u-email',
  password: 'u-password',
  classId: 'u-class',
  children: 'u-child-pick',
}

/** Pemeriksaan bentuk email yang longgar; server tetap pemeriksa akhir. */
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const passwordBytes = (value: string) => new TextEncoder().encode(value).length

/** Atribut aksesibilitas (DESIGN.md 5.8). `Field` menampilkan error menggantikan hint, jadi yang dirujuk salah satunya. */
function describedBy(id: string, error?: string, hint?: boolean) {
  const described = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': described }
}

/**
 * Form tambah dan ubah akun (FR-ADM-02 sampai FR-ADM-04) di dalam dialog: nama, email, kata sandi, kelas untuk siswa
 * (wajib, KT-18 a), dan anak yang terhubung untuk orang tua (boleh kosong, KT-29 a). Saat mengubah, kata sandi boleh
 * dikosongkan (tidak diganti) atau diisi untuk mereset kata sandi pemilik akun, status aktif ada di form, dan bagian
 * bawah menjelaskan apakah akun boleh dihapus (KT-26).
 */
export function UserFormDialog({
  role,
  editing,
  currentCounts,
  currentChildIds,
  students,
  listError,
  onRetryList,
  classes,
  defaultClassId,
  classLabel,
  onClose,
  onSaved,
  onGone,
  onStale,
  onDelete,
}: {
  role: AdminUserRole
  /** null: tambah akun baru dengan role `role`. */
  editing: AdminUser | null
  /**
   * Jumlah data akun dari daftar terbaru (mis. sesudah ditolak 409 lalu dimuat ulang). `editing` tetap dipakai
   * sebagai pembanding perubahan, supaya field yang tidak disentuh tidak ikut terkirim.
   */
  currentCounts?: AdminUser['counts']
  /** Anak orang tua ini menurut daftar terbaru; perubahan di form dihitung terhadap daftar ini, bukan `editing`. */
  currentChildIds?: string[]
  /** Semua akun siswa, untuk memilih anak orang tua. */
  students: AdminUser[]
  /** Daftar akun gagal dimuat ulang: `students` dan `currentChildIds` adalah hasil terakhir yang berhasil. */
  listError: boolean
  onRetryList: () => void
  classes: AdminSubjectClass[]
  /** Kelas yang sedang dipakai sebagai saringan, jadi pilihan awal saat menambah siswa. */
  defaultClassId: string
  classLabel: (classId: string) => string
  onClose: () => void
  onSaved: (saved: AdminUser, created: boolean) => void
  /** Akun ternyata sudah dihapus: dialog ditutup dan daftar dimuat ulang. */
  onGone: () => void
  /** Pilihan kelas sudah berubah di server: muat ulang daftar tanpa menutup dialog. */
  onStale: () => void
  onDelete: () => void
}) {
  const { dict } = useLanguage()
  const t = dict.adminUsers
  const isStudent = role === 'STUDENT'
  const isParent = role === 'PARENT'
  const [form, setForm] = useState(() => ({
    name: editing?.name ?? '',
    email: editing?.email ?? '',
    password: '',
    classId: editing?.classId ?? defaultClassId,
    isActive: editing?.isActive ?? true,
  }))
  // Perubahan anak disimpan sebagai niat admin (ditambah, dilepas), bukan daftar lengkap: bila daftar dimuat ulang
  // sesudah admin lain mengubah tautan, perubahan itu tidak tertimpa dan anak yang ternyata sudah terhubung tidak
  // dikirim lagi.
  const [childChanges, setChildChanges] = useState<{ added: string[]; removed: string[] }>({ added: [], removed: [] })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const formErrorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (errors.form) formErrorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [errors.form])

  // Nilai yang tampil di select selalu sama dengan yang dikirim: kelas yang hilang dari daftar sesudah dimuat ulang
  // dianggap kosong. Kelas siswa yang sudah nonaktif tetap tampil, tetapi tidak bisa dipilih lagi.
  const classValue = classes.some((c) => c.id === form.classId) ? form.classId : ''
  const classOptions = classes.filter((c) => c.isActive || c.id === editing?.classId || c.id === classValue)

  const counts = currentCounts ?? editing?.counts
  const inUse = counts ? userInUse({ role, counts }) : false

  const studentIds = new Set(students.map((s) => s.id))
  const linkedIds = currentChildIds ?? editing?.childIds ?? []
  const shownChildIds = [
    ...linkedIds.filter((id) => !childChanges.removed.includes(id)),
    ...childChanges.added.filter((id) => !linkedIds.includes(id)),
  ].filter((id) => studentIds.has(id))
  const linkIds = childChanges.added.filter((id) => !linkedIds.includes(id) && studentIds.has(id))
  const unlinkIds = childChanges.removed.filter((id) => linkedIds.includes(id))
  const studentNames = (ids: string[]) =>
    ids.flatMap((id) => students.find((s) => s.id === id)?.name ?? []).join(', ')

  const addChild = (id: string) => {
    setChildChanges((prev) => ({
      added: linkedIds.includes(id) ? prev.added : [...prev.added.filter((x) => x !== id), id],
      removed: prev.removed.filter((x) => x !== id),
    }))
    setErrors((prev) => ({ ...prev, children: undefined }))
  }

  const removeChild = (id: string) => {
    setChildChanges((prev) => ({
      added: prev.added.filter((x) => x !== id),
      removed: linkedIds.includes(id) ? [...prev.removed.filter((x) => x !== id), id] : prev.removed,
    }))
    setErrors((prev) => ({ ...prev, children: undefined }))
  }

  const close = () => {
    if (!saving) onClose()
  }

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const passwordError = (value: string): string | undefined => {
    if (!value) return editing ? undefined : t.passwordRequired
    if (passwordBytes(value) > USER_LIMITS.passwordMaxBytes) return t.passwordLong
    return undefined
  }

  const validate = (): FormErrors => {
    const found: FormErrors = {}
    const email = form.email.trim()
    if (!form.name.trim()) found.name = t.nameRequired
    if (!email) found.email = t.emailRequired
    else if (!looksLikeEmail(email)) found.email = t.emailInvalid
    const password = passwordError(form.password)
    if (password) found.password = password
    // Kelas wajib saat membuat siswa (KT-18 a) dan tidak boleh dikosongkan. Siswa lama yang memang belum punya kelas
    // tetap bisa diubah datanya (mis. dinonaktifkan) tanpa harus ditempatkan dulu.
    if (isStudent && !classValue && (!editing || editing.classId)) found.classId = t.classRequired
    return found
  }

  const showErrors = (found: FormErrors) => {
    setErrors(found)
    const first = fieldOrder.find((key) => found[key])
    if (first) requestAnimationFrame(() => document.getElementById(fieldId[first])?.focus())
  }

  /** Penolakan server diterjemahkan ke pesan per field dalam bahasa aktif. */
  const showRejection = async (response: Response, sentLinkIds: string[]) => {
    const body = (await response.json().catch(() => ({}))) as {
      code?: string
      fields?: Record<string, string>
      studentIds?: string[]
    }
    if (response.status === 409 && body.code === 'duplicate') {
      showErrors({ email: fill(t.duplicate, { email: form.email.trim().toLowerCase() }) })
      return
    }
    // Anak yang dipilih ternyata sudah terhubung (UJ-12): daftar dimuat ulang, jadi anak itu pindah ke daftar yang
    // sudah terhubung dan tidak ikut terkirim saat admin menyimpan lagi. Tidak ada perubahan lain yang tersimpan.
    if (response.status === 409 && body.code === 'already_linked') {
      const ids = body.studentIds?.length ? body.studentIds : sentLinkIds
      showErrors({ children: fill(t.alreadyLinked, { names: studentNames(ids) }) })
      onStale()
      return
    }
    if (response.status === 400 && body.code === 'student_not_found') {
      showErrors({ children: fill(t.studentGone, { names: studentNames(body.studentIds ?? []) }) })
      onStale()
      return
    }
    if (response.status === 400) {
      const fields = body.fields ?? {}
      const found: FormErrors = {}
      if (fields.name) found.name = form.name.trim() ? t.textInvalid : t.nameRequired
      if (fields.email) found.email = form.email.trim() ? t.emailInvalid : t.emailRequired
      if (fields.password) found.password = passwordError(form.password) ?? t.textInvalid
      if (fields.classId) found.classId = classValue ? t.classNotActive : t.classRequired
      if (fields.studentIds || fields.linkStudentIds || fields.unlinkStudentIds) found.children = t.errorInvalid
      if (Object.keys(found).length === 0) found.form = t.errorInvalid
      showErrors(found)
      if (fields.classId) onStale()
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
    const email = form.email.trim().toLowerCase()
    // Saat mengubah, hanya field yang benar-benar diganti yang dikirim, supaya perubahan dari tab atau admin lain
    // sejak dialog dibuka tidak tertimpa nilai lama (mis. admin hanya menonaktifkan akun).
    const payload = editing
      ? {
          ...(name !== editing.name ? { name } : {}),
          ...(email !== editing.email ? { email } : {}),
          ...(form.password ? { password: form.password } : {}),
          ...(isStudent && classValue && classValue !== editing.classId ? { classId: classValue } : {}),
          ...(form.isActive !== editing.isActive ? { isActive: form.isActive } : {}),
          ...(isParent && linkIds.length > 0 ? { linkStudentIds: linkIds } : {}),
          ...(isParent && unlinkIds.length > 0 ? { unlinkStudentIds: unlinkIds } : {}),
        }
      : {
          role,
          name,
          email,
          password: form.password,
          ...(isStudent ? { classId: classValue } : {}),
          ...(isParent && linkIds.length > 0 ? { studentIds: linkIds } : {}),
        }
    if (editing && Object.keys(payload).length === 0) {
      onClose()
      return
    }
    setSaving(true)
    setErrors({})
    try {
      const response = await fetch(editing ? `/api/admin/users/${editing.id}` : '/api/admin/users', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        await showRejection(response, linkIds)
        return
      }
      onSaved((await response.json()) as AdminUser, !editing)
    } catch {
      setErrors({ form: dict.common.saveError })
    } finally {
      setSaving(false)
    }
  }

  // Hanya alasan yang berlaku yang disebut: guru yang mengampu 2 mapel tanpa materi tidak ditulis "0 materi".
  const blockedReasons = counts
    ? (role === 'TEACHER'
        ? [
            { key: 'subjects', n: counts.subjects, text: t.blockedSubjects },
            { key: 'content', n: counts.content, text: t.blockedContent },
            { key: 'reviews', n: counts.reviews, text: t.blockedReviews },
          ]
        : role === 'STUDENT'
          ? [
              { key: 'submissions', n: counts.submissions, text: t.blockedSubmissions },
              { key: 'grades', n: counts.grades, text: t.blockedGrades },
            ]
          : []
      ).filter((reason) => reason.n > 0)
    : []

  const addTitle = role === 'TEACHER' ? t.addTitleTeacher : isStudent ? t.addTitleStudent : t.addTitleParent
  const passwordLabel = showPassword ? t.hidePassword : t.showPassword
  const saveLabel = editing ? dict.assignments.saveChanges : t.saveNew

  return (
    <Dialog
      open
      onClose={close}
      title={editing ? fill(t.editTitle, { name: editing.name }) : addTitle}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={saving}>
            {dict.common.cancel}
          </Button>
          <Button type="submit" form="user-form" disabled={saving}>
            {saving ? dict.common.saving : saveLabel}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} noValidate className="space-y-6">
        <div ref={formErrorRef} className="empty:hidden">
          {errors.form && <FormMessage>{errors.form}</FormMessage>}
        </div>
        <Field id="u-name" label={t.fieldName} required error={errors.name}>
          <input
            id="u-name"
            required
            maxLength={USER_LIMITS.name}
            autoComplete="off"
            value={form.name}
            {...describedBy('u-name', errors.name)}
            onChange={(e) => update('name', e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field id="u-email" label={t.fieldEmail} required error={errors.email} hint={t.emailHint}>
          <input
            id="u-email"
            type="email"
            required
            maxLength={USER_LIMITS.email}
            autoComplete="off"
            spellCheck={false}
            value={form.email}
            {...describedBy('u-email', errors.email, true)}
            onChange={(e) => update('email', e.target.value)}
            className={controlClass}
          />
        </Field>
        <Field
          id="u-password"
          label={editing ? t.fieldNewPassword : t.fieldPassword}
          required={!editing}
          error={errors.password}
          hint={editing ? t.newPasswordHint : t.passwordHint}
        >
          <div className="relative">
            <input
              id="u-password"
              type={showPassword ? 'text' : 'password'}
              required={!editing}
              autoComplete="new-password"
              spellCheck={false}
              value={form.password}
              {...describedBy('u-password', errors.password, true)}
              onChange={(e) => update('password', e.target.value)}
              className={cn(
                controlClass,
                'pr-14',
                // Sama dengan halaman masuk: titik bawaan Urbanist terlalu kecil, Verdana 20px memberi titik yang jelas.
                !showPassword && form.password && 'font-[Verdana,sans-serif] text-xl tracking-[0.12em]',
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-controls="u-password"
              aria-pressed={showPassword}
              aria-label={passwordLabel}
              title={passwordLabel}
              className="absolute top-1/2 right-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-[8px] text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline-offset-0"
            >
              {showPassword ? (
                <EyeOff className="size-5" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Eye className="size-5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>
        {isStudent && (
          <Field
            id="u-class"
            label={t.fieldClass}
            required
            error={errors.classId}
            hint={editing ? t.moveClassHint : t.classHint}
          >
            <select
              id="u-class"
              required
              value={classValue}
              {...describedBy('u-class', errors.classId, true)}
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
        )}
        {isParent && (
          <ChildrenField
            students={students}
            shownIds={shownChildIds}
            linkedIds={linkedIds}
            classes={classes}
            classLabel={classLabel}
            error={errors.children}
            loadError={listError}
            onRetry={onRetryList}
            saveLabel={saveLabel}
            disabled={saving}
            onAdd={addChild}
            onRemove={removeChild}
          />
        )}
        {editing && (
          <div>
            <label htmlFor="u-active" className="flex min-h-11 cursor-pointer items-center gap-3 text-base leading-[26px] text-ink">
              <input
                id="u-active"
                type="checkbox"
                checked={form.isActive}
                aria-describedby="u-active-hint"
                onChange={(e) => update('isActive', e.target.checked)}
                className="size-5 shrink-0 accent-action"
              />
              {t.fieldActive}
            </label>
            <p id="u-active-hint" className="text-sm leading-[22px] text-muted">
              {t.activeHint}
            </p>
          </div>
        )}
      </form>

      {editing && counts && (
        <section aria-labelledby="u-delete-heading" className="mt-8 border-t border-rule pt-6">
          <h3 id="u-delete-heading" className="text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink">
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
              {counts.subjects > 0 && <p className="mt-1">{t.deleteSubjectsHint}</p>}
            </div>
          ) : (
            <p className="mt-1 text-sm leading-[22px] text-muted">
              {role === 'PARENT' && counts.links > 0 ? fill(t.deleteParentNote, { n: counts.links }) : t.deleteEmptyNote}
              {/* Hapus siswa ikut menghapus hubungannya dengan orang tua (cascade); orang tua kehilangan anak itu. */}
              {role === 'STUDENT' && counts.links > 0 && <> {fill(t.deleteStudentLinksNote, { n: counts.links })}</>}
            </p>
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
