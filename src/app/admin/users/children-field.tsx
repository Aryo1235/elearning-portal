'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FormMessage, controlClass } from '@/components/ui/field'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'
import type { AdminSubjectClass, AdminUser } from '@/types/api'

const byName = (a: AdminUser, b: AdminUser) => a.name.localeCompare(b.name) || a.email.localeCompare(b.email)

/**
 * Anak yang terhubung ke akun orang tua (FR-ADM-04), di dalam form akun orang tua. Perubahan hanya disimpan di form
 * sampai admin menekan tombol simpan, jadi Batal membatalkan semuanya. Siswa dipilih dari daftar yang dikelompokkan
 * per kelas. Siswa yang sudah ada di daftar tetap tampil di pilihan dengan keterangan "sudah terhubung" atau "sudah
 * dipilih" tetapi tidak bisa dipilih lagi (UJ-12). Siswa nonaktif boleh dipilih (KT-29 b). Bila daftar akun gagal
 * dimuat ulang, bagian ini memakai daftar terakhir yang berhasil dan menawarkan muat ulang.
 */
export function ChildrenField({
  students,
  shownIds,
  linkedIds,
  classes,
  classLabel,
  error,
  loadError,
  onRetry,
  saveLabel,
  disabled,
  onAdd,
  onRemove,
}: {
  /** Semua akun siswa, aktif dan nonaktif. */
  students: AdminUser[]
  /** Anak yang tampil di daftar: yang sudah terhubung dan belum dilepas, ditambah yang baru dipilih. */
  shownIds: string[]
  /** Anak yang sudah terhubung di server, untuk membedakan "sudah terhubung" dari "sudah dipilih". */
  linkedIds: string[]
  classes: AdminSubjectClass[]
  classLabel: (classId: string) => string
  /** Penolakan dari server (mis. "Sudah terhubung"); didahulukan dari galat pilihan di form ini. */
  error?: string
  loadError: boolean
  onRetry: () => void
  /** Nama tombol simpan di form ini, untuk keterangan kapan perubahan tersimpan. */
  saveLabel: string
  disabled: boolean
  onAdd: (studentId: string) => void
  onRemove: (studentId: string) => void
}) {
  const { dict } = useLanguage()
  const t = dict.adminUsers
  const [pick, setPick] = useState('')
  const [pickError, setPickError] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const selectRef = useRef<HTMLSelectElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const byId = new Map(students.map((s) => [s.id, s]))
  const shownSet = new Set(shownIds)
  const linkedSet = new Set(linkedIds)
  const shown = shownIds.flatMap((id) => byId.get(id) ?? []).sort(byName)

  // Siswa yang kelasnya tidak ada di daftar kelas dianggap belum punya kelas, supaya tetap bisa dipilih.
  const classOf = (s: AdminUser) => (s.classId && classes.some((c) => c.id === s.classId) ? s.classId : null)
  const groups = [
    ...classes.map((c) => ({
      key: c.id,
      label: c.isActive ? classLabel(c.id) : fill(t.inactiveOption, { name: classLabel(c.id) }),
      items: students.filter((s) => classOf(s) === c.id),
    })),
    { key: 'none', label: t.noClassOption, items: students.filter((s) => !classOf(s)) },
  ]
    .filter((group) => group.items.length > 0)
    .map((group) => ({ ...group, items: [...group.items].sort(byName) }))

  const optionLabel = (s: AdminUser, siblings: AdminUser[]) => {
    // Dua siswa bernama sama di kelas yang sama dibedakan dengan email.
    const twin = siblings.some((o) => o.id !== s.id && o.name.toLowerCase() === s.name.toLowerCase())
    let label = twin ? fill(t.studentWithEmail, { name: s.name, email: s.email }) : s.name
    if (!s.isActive) label = fill(t.inactiveOption, { name: label })
    if (shownSet.has(s.id)) label = fill(linkedSet.has(s.id) ? t.optionLinked : t.optionChosen, { name: label })
    return label
  }

  const childMeta = (s: AdminUser) => {
    const cls = classOf(s)
    const place = cls ? fill(t.classMeta, { name: classLabel(cls) }) : t.noClassMeta
    return s.isActive ? place : `${place} · ${t.childInactive}`
  }

  // Pilihan yang sudah masuk daftar (atau siswanya hilang sesudah dimuat ulang) dianggap kosong.
  const pickValue = pick && byId.has(pick) && !shownSet.has(pick) ? pick : ''
  // Pesan server lebih penting daripada "Pilih siswa dulu." yang mungkin masih tersisa dari klik sebelumnya.
  const shownError = error || pickError

  const add = () => {
    const student = pickValue ? byId.get(pickValue) : undefined
    if (!student) {
      setPickError(t.pickChildRequired)
      selectRef.current?.focus()
      return
    }
    onAdd(student.id)
    setPick('')
    setPickError('')
    setAnnouncement(fill(t.childAdded, { name: student.name }))
    selectRef.current?.focus()
  }

  const remove = (student: AdminUser, index: number) => {
    onRemove(student.id)
    setPickError('')
    setAnnouncement(fill(t.childRemoved, { name: student.name }))
    // Tombolnya hilang bersama barisnya: fokus pindah ke baris berikutnya, baris sebelumnya, atau pilihan siswa.
    requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('button[data-remove-child]')
      ;(buttons?.[index] ?? buttons?.[index - 1] ?? selectRef.current)?.focus()
    })
  }

  return (
    <section aria-labelledby="u-children-heading">
      <h3 id="u-children-heading" className="text-[13px] leading-[18px] font-medium text-ink">
        {t.childrenTitle}
      </h3>
      <p className="mt-1 text-sm leading-[22px] text-muted">{t.childrenHint}</p>
      {loadError && (
        <div className="mt-3">
          <FormMessage>{t.childrenLoadError}</FormMessage>
          <Button variant="link" onClick={onRetry} disabled={disabled}>
            {t.childrenRetry}
          </Button>
        </div>
      )}

      {shown.length === 0 ? (
        <p className="mt-3 text-base leading-[26px] text-muted">{t.childrenEmpty}</p>
      ) : (
        <ul ref={listRef} className="mt-3 border-b border-rule">
          {shown.map((s, index) => (
            <li key={s.id} className="flex items-center justify-between gap-4 border-t border-rule py-2">
              <div className="min-w-0">
                <p className="text-base leading-[26px] font-medium text-ink [overflow-wrap:anywhere]">{s.name}</p>
                <p className="text-sm leading-[22px] text-muted">{childMeta(s)}</p>
              </div>
              <Button
                variant="link"
                className="min-w-11 shrink-0 justify-center"
                data-remove-child
                aria-label={fill(t.removeChildLabel, { name: s.name })}
                onClick={() => remove(s, index)}
                disabled={disabled}
              >
                {t.removeChild}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {students.length === 0 ? (
        <>
          <p className="mt-4 text-base leading-[26px] text-muted">{t.emptyStudents}</p>
          {shownError && <p className="mt-2 text-sm leading-[22px] text-danger">{shownError}</p>}
        </>
      ) : (
        <Field id="u-child-pick" label={t.pickChild} error={shownError} hint={t.pickChildHint} className="mt-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              id="u-child-pick"
              ref={selectRef}
              value={pickValue}
              aria-invalid={shownError ? true : undefined}
              aria-describedby={shownError ? 'u-child-pick-error' : 'u-child-pick-hint'}
              onChange={(e) => {
                setPick(e.target.value)
                setPickError('')
              }}
              className={cn(controlClass, 'sm:min-w-0 sm:flex-1')}
            >
              <option value="" disabled>
                {t.pickChildPlaceholder}
              </option>
              {groups.map((group) => (
                <optgroup key={group.key} label={group.label}>
                  {group.items.map((s) => (
                    <option key={s.id} value={s.id} disabled={shownSet.has(s.id)}>
                      {optionLabel(s, group.items)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <Button variant="secondary" className="min-h-12 shrink-0" onClick={add} disabled={disabled}>
              {t.addChild}
            </Button>
          </div>
        </Field>
      )}

      <p className="mt-3 text-sm leading-[22px] text-muted">{fill(t.childrenPending, { button: saveLabel })}</p>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
