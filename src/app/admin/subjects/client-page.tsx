'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { SegmentLinks } from '@/components/segment-links'
import { Button, buttonClasses } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { AdminSubject, AdminSubjectsData } from '@/types/api'
import { SubjectFormDialog } from './subject-form'

type FormState = { mode: 'add' } | { mode: 'edit'; subject: AdminSubject } | null

const rowId = (subjectId: string) => `subject-row-${subjectId}`
const classHref = (classId: string) => `/admin/subjects?${new URLSearchParams({ kelas: classId })}`

/**
 * Kelola mata pelajaran per kelas (FR-ADM-05, KT-08 a: satu mapel terikat ke satu kelas). Kelas dipilih lewat
 * `?kelas=<id>`; mapel kelas itu dikelompokkan aktif lalu nonaktif. Kolom kiri baris menampilkan KKM (KT-13).
 * Mapel yang sudah punya materi, tugas, kuis, atau nilai hanya bisa dinonaktifkan (KT-26).
 */
export default function AdminSubjectsClient({ user, classId }: { user: ShellUser; classId?: string }) {
  const { dict } = useLanguage()
  const t = dict.adminSubjects
  const router = useRouter()
  const { data, loading, error, reload } = useFetch<AdminSubjectsData>('/api/admin/subjects')
  const [formState, setFormState] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<AdminSubject | null>(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [notice, setNotice] = useState('')

  const classes = data?.classes ?? []
  const subjects = data?.subjects ?? []
  const teachers = data?.teachers ?? []
  // ?kelas yang tidak dikenal diabaikan: tampilkan kelas aktif pertama.
  const selected = classes.find((c) => c.id === classId) ?? classes.find((c) => c.isActive) ?? classes[0]

  /** Nama kelas, ditambah tahun ajaran bila ada kelas lain dengan nama yang sama (mis. VII-A dua tahun ajaran). */
  const classLabel = (id: string) => {
    const cls = classes.find((c) => c.id === id)
    if (!cls) return ''
    const twin = classes.some((c) => c.id !== cls.id && c.name.toLowerCase() === cls.name.toLowerCase())
    return twin ? fill(t.classWithYear, { name: cls.name, year: cls.academicYear }) : cls.name
  }

  // Setelah mapel dihapus (atau ternyata sudah dihapus saat diubah) barisnya hilang, jadi fokus dipindah ke
  // tombol "Tambah mapel" begitu dialog tertutup, bukan jatuh ke body.
  const addRef = useRef<HTMLButtonElement>(null)
  const focusAddAfterClose = useRef(false)
  useEffect(() => {
    if (deleting === null && formState === null && focusAddAfterClose.current) {
      focusAddAfterClose.current = false
      addRef.current?.focus()
    }
  }, [deleting, formState])

  // Setelah mapel diubah, fokus kembali ke barisnya, juga bila baris itu pindah kelompok atau pindah kelas.
  const focusRowAfterSave = useRef<string | null>(null)
  const selectedId = selected?.id
  useEffect(() => {
    if (!data || !focusRowAfterSave.current) return
    const row = document.getElementById(rowId(focusRowAfterSave.current))
    if (row) {
      focusRowAfterSave.current = null
      row.focus()
    }
  }, [data, selectedId])

  // Kerangka hanya saat pertama memuat. Saat memuat ulang sesudah menyimpan, daftar lama tetap tampil.
  const firstLoad = loading && !data
  const active = subjects.filter((s) => s.isActive)
  const inactive = subjects.filter((s) => !s.isActive)
  const classesWithActive = new Set(active.map((s) => s.classId)).size
  // Mapel baru hanya bisa masuk ke kelas aktif. Tanpa kelas aktif tombol tambah tidak ditampilkan.
  const hasActiveClass = classes.some((c) => c.isActive)

  const lead = firstLoad
    ? t.leadLoading
    : error
      ? undefined
      : subjects.length === 0
        ? t.leadNone
        : inactive.length > 0
          ? fill(t.leadActiveInactive, { active: active.length, inactive: inactive.length, classes: classesWithActive })
          : fill(t.leadActive, { active: active.length, classes: classesWithActive })

  const openForm = (state: Exclude<FormState, null>) => {
    setNotice('')
    setFormState(state)
  }

  const openDelete = (subject: AdminSubject) => {
    setFormState(null)
    setDeleteError('')
    setDeleting(subject)
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true)
    setDeleteError('')
    try {
      const response = await fetch(`/api/admin/subjects/${deleting.id}`, { method: 'DELETE' })
      // 404: mapel sudah dihapus dari tempat lain; hasil akhirnya sama.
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

  const inClass = selected ? subjects.filter((s) => s.classId === selected.id) : []
  const groups = [
    { key: 'active', title: t.groupActive, items: inClass.filter((s) => s.isActive) },
    { key: 'inactive', title: t.groupInactive, items: inClass.filter((s) => !s.isActive) },
  ].filter((group) => group.items.length > 0)

  const teacherMeta = (subject: AdminSubject) => {
    const teacher = teachers.find((item) => item.id === subject.teacherId)
    if (!teacher) return t.noTeacherMeta
    return fill(teacher.isActive ? t.teacherMeta : t.teacherInactiveMeta, { name: teacher.name })
  }

  return (
    <AppShell user={user}>
      <PageHeader
        title={t.title}
        lead={lead}
        action={
          (firstLoad || error || hasActiveClass) && (
            <Button ref={addRef} onClick={() => openForm({ mode: 'add' })} disabled={firstLoad || Boolean(error)}>
              <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {t.add}
            </Button>
          )
        }
      />

      <div role="status" aria-live="polite">
        {notice && <p className="mb-8 text-base leading-[26px] text-ink">{notice}</p>}
      </div>

      {firstLoad ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : !selected ? (
        <EmptyState
          message={t.noClasses}
          action={
            <Link href="/admin/classes" className={buttonClasses('secondary')}>
              {t.openClasses}
            </Link>
          }
        />
      ) : (
        <>
          {!hasActiveClass && (
            <p className="mb-8 text-base leading-[26px] text-muted">
              {t.noActiveClass}{' '}
              <Link href="/admin/classes" className="link font-medium text-ink">
                {t.openClasses}
              </Link>
            </p>
          )}
          <SegmentLinks
            label={t.pickClass}
            className="mb-8 sm:mb-10"
            items={classes.map((c) => ({
              key: c.id,
              href: classHref(c.id),
              label: c.isActive ? classLabel(c.id) : fill(t.classInactive, { label: classLabel(c.id) }),
              current: c.id === selected.id,
            }))}
          />
          {groups.length === 0 ? (
            <EmptyState message={fill(t.emptyClass, { name: classLabel(selected.id) })} />
          ) : (
            <div className="space-y-10 sm:space-y-12">
              {groups.map((group) => (
                <section key={group.key} aria-labelledby={`subjects-${group.key}`}>
                  <SectionTitle id={`subjects-${group.key}`}>{group.title}</SectionTitle>
                  <RowList>
                    {group.items.map((subject) => (
                      <Row
                        key={subject.id}
                        leading={<MonoDate big={String(subject.kkm)} small={t.kkmShort} />}
                        title={subject.name}
                        meta={
                          <>
                            {/* KKM di kiri disembunyikan dari pembaca layar, jadi ditulis di sini. */}
                            <span className="sr-only">{fill(t.kkmSr, { kkm: subject.kkm })}, </span>
                            {teacherMeta(subject)}
                            <span aria-hidden="true"> · </span>
                            {fill(t.contentMeta, { n: subject.counts.content })}
                          </>
                        }
                        onClick={() => openForm({ mode: 'edit', subject })}
                        actionLabel={t.edit}
                        targetId={rowId(subject.id)}
                      />
                    ))}
                  </RowList>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {formState && (
        <SubjectFormDialog
          key={formState.mode === 'edit' ? formState.subject.id : 'add'}
          editing={formState.mode === 'edit' ? formState.subject : null}
          currentCounts={
            formState.mode === 'edit' ? subjects.find((s) => s.id === formState.subject.id)?.counts : undefined
          }
          classes={classes}
          teachers={teachers}
          defaultClassId={selected?.isActive ? selected.id : ''}
          classLabel={classLabel}
          onClose={() => setFormState(null)}
          onSaved={(saved, created) => {
            if (!created) focusRowAfterSave.current = saved.id
            setFormState(null)
            setNotice(
              created
                ? fill(t.created, { name: saved.name, className: classLabel(saved.classId) })
                : fill(t.saved, { name: saved.name }),
            )
            // Mapel yang disimpan di kelas lain langsung terlihat: halaman pindah ke kelas itu.
            if (saved.classId !== selected?.id) router.replace(classHref(saved.classId), { scroll: false })
            reload()
          }}
          onGone={() => {
            if (formState.mode === 'edit') setNotice(fill(t.errorGone, { name: formState.subject.name }))
            focusAddAfterClose.current = true
            setFormState(null)
            reload()
          }}
          onStale={reload}
          onDelete={() => formState.mode === 'edit' && openDelete(formState.subject)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={fill(t.deleteTitle, { name: deleting?.name ?? '' })}
        body={fill(t.deleteBody, { name: deleting?.name ?? '', className: deleting ? classLabel(deleting.classId) : '' })}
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
