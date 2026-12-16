'use client'

import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { gradeRoman } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import type { AdminClass } from '@/types/api'
import { ClassFormDialog } from './class-form'

type FormState = { mode: 'add' } | { mode: 'edit'; cls: AdminClass } | null

const rowId = (classId: string) => `class-row-${classId}`

/**
 * Kelola kelas VII, VIII, IX (FR-ADM-06). Daftar dikelompokkan menurut keadaan: aktif lalu nonaktif.
 * Kelas yang sudah punya siswa, mapel, atau data belajar hanya bisa dinonaktifkan (KT-26).
 */
export default function AdminClassesClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.adminClasses
  const { data, loading, error, reload } = useFetch<AdminClass[]>('/api/admin/classes')
  const [formState, setFormState] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<AdminClass | null>(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [notice, setNotice] = useState('')

  // Setelah kelas dihapus (atau ternyata sudah dihapus saat diubah) barisnya hilang, jadi fokus dipindah ke
  // tombol "Tambah kelas" begitu dialog tertutup, bukan jatuh ke body.
  const addRef = useRef<HTMLButtonElement>(null)
  const focusAddAfterClose = useRef(false)
  useEffect(() => {
    if (deleting === null && formState === null && focusAddAfterClose.current) {
      focusAddAfterClose.current = false
      addRef.current?.focus()
    }
  }, [deleting, formState])

  // Setelah kelas diubah, fokus kembali ke barisnya, juga bila baris itu pindah ke kelompok nonaktif.
  const focusRowAfterSave = useRef<string | null>(null)
  useEffect(() => {
    if (!data || !focusRowAfterSave.current) return
    const row = document.getElementById(rowId(focusRowAfterSave.current))
    if (row) {
      focusRowAfterSave.current = null
      row.focus()
    }
  }, [data])

  // Kerangka hanya saat pertama memuat. Saat memuat ulang sesudah menyimpan, daftar lama tetap tampil
  // sampai data baru datang, supaya baris tidak berkedip dan tombol yang sedang fokus tidak hilang.
  const firstLoad = loading && !data
  const classes = data ?? []
  const active = classes.filter((c) => c.isActive)
  const inactive = classes.filter((c) => !c.isActive)

  const lead = firstLoad
    ? t.leadLoading
    : error
      ? undefined
      : classes.length === 0
        ? t.leadNone
        : inactive.length > 0
          ? fill(t.leadActiveInactive, { active: active.length, inactive: inactive.length })
          : fill(t.leadActive, { active: active.length })

  const openForm = (state: Exclude<FormState, null>) => {
    setNotice('')
    setFormState(state)
  }

  const openDelete = (cls: AdminClass) => {
    setFormState(null)
    setDeleteError('')
    setDeleting(cls)
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true)
    setDeleteError('')
    try {
      const response = await fetch(`/api/admin/classes/${deleting.id}`, { method: 'DELETE' })
      // 404: kelas sudah dihapus dari tempat lain; hasil akhirnya sama.
      if (response.ok || response.status === 404) {
        setNotice(fill(t.deleted, { name: deleting.name }))
        focusAddAfterClose.current = true
        setDeleting(null)
        reload()
        return
      }
      if (response.status === 409) {
        setDeleteError(t.deleteInUse)
        reload()
        return
      }
      setDeleteError(
        response.status === 401 || response.status === 403 ? dict.errors.authSessionRequired : t.deleteError,
      )
    } catch {
      setDeleteError(t.deleteError)
    } finally {
      setBusy(false)
    }
  }

  const groups = [
    { key: 'active', title: t.groupActive, items: active },
    { key: 'inactive', title: t.groupInactive, items: inactive },
  ].filter((group) => group.items.length > 0)

  return (
    <AppShell user={user}>
      <PageHeader
        title={t.title}
        lead={lead}
        action={
          <Button ref={addRef} onClick={() => openForm({ mode: 'add' })}>
            <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {t.add}
          </Button>
        }
      />

      <div role="status" aria-live="polite">
        {notice && <p className="mb-8 text-base leading-[26px] text-ink">{notice}</p>}
      </div>

      {firstLoad ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : classes.length === 0 ? (
        <EmptyState message={t.empty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <section key={group.key} aria-labelledby={`classes-${group.key}`}>
              <SectionTitle id={`classes-${group.key}`}>{group.title}</SectionTitle>
              <RowList>
                {group.items.map((cls) => (
                  <Row
                    key={cls.id}
                    leading={<MonoDate big={gradeRoman(cls.gradeLevel)} small={t.gradeShort} />}
                    title={
                      <>
                        {cls.name}
                        {/* Nama kelas boleh sama di tahun ajaran lain, jadi tahunnya ikut dibacakan pada tombol baris. */}
                        <span className="sr-only">, {fill(t.yearMeta, { year: cls.academicYear })}</span>
                      </>
                    }
                    meta={
                      <>
                        {/* Tingkat di kiri disembunyikan dari pembaca layar, jadi ditulis di sini. */}
                        <span className="sr-only">{fill(t.gradeSr, { grade: gradeRoman(cls.gradeLevel) })}, </span>
                        {fill(t.yearMeta, { year: cls.academicYear })}
                        <span aria-hidden="true"> · </span>
                        {fill(t.studentsMeta, { n: cls.counts.students })}
                        <span aria-hidden="true"> · </span>
                        {fill(t.subjectsMeta, { n: cls.counts.subjects })}
                      </>
                    }
                    onClick={() => openForm({ mode: 'edit', cls })}
                    actionLabel={t.edit}
                    targetId={rowId(cls.id)}
                  />
                ))}
              </RowList>
            </section>
          ))}
        </div>
      )}

      {formState && (
        <ClassFormDialog
          key={formState.mode === 'edit' ? formState.cls.id : 'add'}
          editing={formState.mode === 'edit' ? formState.cls : null}
          onClose={() => setFormState(null)}
          onSaved={(saved, created) => {
            if (!created) focusRowAfterSave.current = saved.id
            setFormState(null)
            setNotice(fill(created ? t.created : t.saved, { name: saved.name }))
            reload()
          }}
          onGone={() => {
            if (formState.mode === 'edit') setNotice(fill(t.errorGone, { name: formState.cls.name }))
            focusAddAfterClose.current = true
            setFormState(null)
            reload()
          }}
          onDelete={() => formState.mode === 'edit' && openDelete(formState.cls)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={fill(t.deleteTitle, { name: deleting?.name ?? '' })}
        body={fill(t.deleteBody, { name: deleting?.name ?? '', year: deleting?.academicYear ?? '' })}
        confirmLabel={t.delete}
        busyLabel={t.deleting}
        busy={busy}
        error={deleteError}
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </AppShell>
  )
}
