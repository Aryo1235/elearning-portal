'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { SegmentLinks } from '@/components/segment-links'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Field, controlClass } from '@/components/ui/field'
import { PersonAvatar } from '@/components/ui/person-avatar'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { cn } from '@/lib/utils'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { AdminUser, AdminUserRole, AdminUsersData } from '@/types/api'
import { UserFormDialog } from './user-form'

/** Tab jenis akun; kuncinya dipakai di alamat halaman (`?peran=`). */
const TABS = [
  { key: 'guru', role: 'TEACHER' },
  { key: 'siswa', role: 'STUDENT' },
  { key: 'orangtua', role: 'PARENT' },
] as const satisfies readonly { key: string; role: AdminUserRole }[]

type FormState = { mode: 'add' } | { mode: 'edit'; user: AdminUser } | null

const ALL_CLASSES = 'all'
const NO_CLASS = 'none'

const rowId = (userId: string) => `user-row-${userId}`
const tabHref = (key: string) => `/admin/users?${new URLSearchParams({ peran: key })}`

/**
 * Kelola akun guru, siswa, dan orang tua (FR-ADM-02 sampai FR-ADM-04; KT-22 a: semua akun dibuat admin). Jenis akun
 * dipilih lewat `?peran=`; akun dikelompokkan aktif lalu nonaktif dan bisa dicari menurut nama atau email (orang tua
 * juga menurut nama anaknya). Akun siswa bisa disaring per kelas. Anak orang tua diatur di form akun orang tua. Akun
 * yang sudah punya data belajar hanya bisa dinonaktifkan (KT-26).
 */
export default function AdminUsersClient({ user, tab }: { user: ShellUser; tab?: string }) {
  const { dict } = useLanguage()
  const t = dict.adminUsers
  const { data, loading, error, reload } = useFetch<AdminUsersData>('/api/admin/users')
  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState(ALL_CLASSES)
  const [formState, setFormState] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<AdminUser | null>(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [notice, setNotice] = useState('')

  // ?peran yang tidak dikenal diabaikan: tampilkan tab guru.
  const current = TABS.find((item) => item.key === tab) ?? TABS[0]
  const role = current.role
  const users = data?.users ?? []
  const classes = data?.classes ?? []
  // Daftar terakhir yang berhasil dimuat, untuk dialog yang sedang terbuka. Bila muat ulang sesudah menyimpan gagal,
  // pilihan kelas dan siswa di dialog tidak ikut kosong, jadi anak yang baru dipilih tidak terbuang diam-diam.
  const [lastGood, setLastGood] = useState<AdminUsersData | null>(null)
  if (data && data !== lastGood) setLastGood(data)
  const dialogUsers = lastGood?.users ?? users
  const dialogClasses = lastGood?.classes ?? classes
  const students = users.filter((u) => u.role === 'STUDENT')
  /** Nama anak orang tua, urut abjad, untuk baris daftar dan pencarian. */
  const childNames = (u: AdminUser) =>
    u.childIds
      .flatMap((id) => students.find((s) => s.id === id)?.name ?? [])
      .sort((a, b) => a.localeCompare(b))

  /** Nama kelas, ditambah tahun ajaran bila ada kelas lain dengan nama yang sama (mis. VII-A dua tahun ajaran). */
  const classLabel = (id: string) => {
    const cls = classes.find((c) => c.id === id)
    if (!cls) return ''
    const twin = classes.some((c) => c.id !== cls.id && c.name.toLowerCase() === cls.name.toLowerCase())
    return twin ? fill(t.classWithYear, { name: cls.name, year: cls.academicYear }) : cls.name
  }

  // Setelah akun dihapus (atau ternyata sudah dihapus saat diubah) barisnya hilang, jadi fokus dipindah ke tombol
  // tambah begitu dialog tertutup, bukan jatuh ke body.
  const addRef = useRef<HTMLButtonElement>(null)
  const focusAddAfterClose = useRef(false)
  useEffect(() => {
    if (deleting === null && formState === null && focusAddAfterClose.current) {
      focusAddAfterClose.current = false
      // Tanpa tombol tambah (tab Siswa tanpa kelas aktif) fokus ke isi halaman, bukan jatuh ke body.
      ;(addRef.current ?? document.getElementById('isi'))?.focus()
    }
  }, [deleting, formState])

  // Setelah akun diubah, fokus kembali ke barisnya, juga bila baris itu pindah kelompok.
  const focusRowAfterSave = useRef<string | null>(null)
  useEffect(() => {
    if (!data || !focusRowAfterSave.current) return
    const row = document.getElementById(rowId(focusRowAfterSave.current))
    focusRowAfterSave.current = null
    // Baris yang kini tersaring keluar (mis. siswa dipindah ke kelas lain): fokus ke tombol tambah atau isi halaman.
    ;(row ?? addRef.current ?? document.getElementById('isi'))?.focus()
  }, [data])

  // Kerangka hanya saat pertama memuat. Saat memuat ulang sesudah menyimpan, daftar lama tetap tampil.
  const firstLoad = loading && !data
  const countOf = (r: AdminUserRole) => users.filter((u) => u.role === r).length
  // Siswa baru wajib langsung masuk kelas aktif (KT-18 a). Tanpa kelas aktif tombol tambah siswa tidak ditampilkan.
  const hasActiveClass = classes.some((c) => c.isActive)
  const canAdd = role !== 'STUDENT' || hasActiveClass

  const lead = firstLoad
    ? t.leadLoading
    : error
      ? undefined
      : fill(t.lead, { teachers: countOf('TEACHER'), students: countOf('STUDENT'), parents: countOf('PARENT') })

  const inRole = users.filter((u) => u.role === role)
  const anyWithoutClass = role === 'STUDENT' && inRole.some((u) => !u.classId)
  // Saringan kelas yang kelasnya hilang sesudah dimuat ulang kembali ke "Semua kelas".
  const activeClassFilter =
    role !== 'STUDENT' ||
    (classFilter === NO_CLASS && !anyWithoutClass) ||
    (classFilter !== NO_CLASS && !classes.some((c) => c.id === classFilter))
      ? ALL_CLASSES
      : classFilter
  const q = query.trim().toLowerCase()
  const matchesQuery = (u: AdminUser) =>
    u.name.toLowerCase().includes(q) ||
    u.email.includes(q) ||
    (u.role === 'PARENT' && childNames(u).some((name) => name.toLowerCase().includes(q)))
  const shown = inRole.filter(
    (u) =>
      (!q || matchesQuery(u)) &&
      (activeClassFilter === ALL_CLASSES ||
        (activeClassFilter === NO_CLASS ? !u.classId : u.classId === activeClassFilter)),
  )
  const filtering = Boolean(q) || activeClassFilter !== ALL_CLASSES
  // Hanya saringan kelas yang dipakai: sebut kelasnya, bukan "pencarian".
  const noMatchMessage =
    !q && activeClassFilter !== ALL_CLASSES && activeClassFilter !== NO_CLASS
      ? fill(t.noStudentsInClass, { name: classLabel(activeClassFilter) })
      : t.noMatch
  const groups = [
    { key: 'active', title: t.groupActive, items: shown.filter((u) => u.isActive) },
    { key: 'inactive', title: t.groupInactive, items: shown.filter((u) => !u.isActive) },
  ].filter((group) => group.items.length > 0)

  const addLabel = role === 'TEACHER' ? t.addTeacher : role === 'STUDENT' ? t.addStudent : t.addParent
  const emptyMessage = role === 'TEACHER' ? t.emptyTeachers : role === 'STUDENT' ? t.emptyStudents : t.emptyParents

  const openForm = (state: Exclude<FormState, null>) => {
    setNotice('')
    setFormState(state)
  }

  const openDelete = (target: AdminUser) => {
    setFormState(null)
    setDeleteError('')
    setDeleting(target)
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setBusy(true)
    setDeleteError('')
    try {
      const response = await fetch(`/api/admin/users/${deleting.id}`, { method: 'DELETE' })
      // 404: akun sudah dihapus dari tempat lain; hasil akhirnya sama.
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

  const roleMeta = (u: AdminUser) => {
    if (u.role === 'TEACHER') return u.counts.subjects > 0 ? fill(t.subjectsMeta, { n: u.counts.subjects }) : t.noSubjectsMeta
    if (u.role === 'PARENT') {
      const names = childNames(u)
      if (names.length === 0) return t.noChildrenMeta
      // Dua nama pertama ditulis, sisanya dihitung, supaya baris tetap satu sampai dua baris di layar sempit.
      return names.length <= 2
        ? fill(t.childrenMeta, { names: names.join(', ') })
        : fill(t.childrenMetaMore, { names: names.slice(0, 2).join(', '), n: names.length - 2 })
    }
    const cls = u.classId ? classes.find((c) => c.id === u.classId) : undefined
    if (!cls) return t.noClassMeta
    return fill(cls.isActive ? t.classMeta : t.classInactiveMeta, { name: classLabel(cls.id) })
  }

  return (
    <AppShell user={user}>
      <PageHeader
        title={t.title}
        lead={lead}
        action={
          (firstLoad || error || canAdd) && (
            <Button ref={addRef} onClick={() => openForm({ mode: 'add' })} disabled={firstLoad || Boolean(error)}>
              <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {addLabel}
            </Button>
          )
        }
      />

      <div role="status" aria-live="polite">
        {/* Email panjang di pesan dipatahkan supaya tidak keluar layar di 320px. */}
        {notice && <p className="mb-8 text-base leading-[26px] text-ink [overflow-wrap:anywhere]">{notice}</p>}
      </div>

      <SegmentLinks
        label={t.pickRole}
        className="mb-8 sm:mb-10"
        items={TABS.map((item) => ({
          key: item.key,
          href: tabHref(item.key),
          label: item.role === 'TEACHER' ? t.tabTeachers : item.role === 'STUDENT' ? t.tabStudents : t.tabParents,
          current: item.key === current.key,
        }))}
      />

      {firstLoad ? (
        <ListSkeleton rows={5} />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : (
        <>
          {!canAdd && (
            <p className="mb-8 text-base leading-[26px] text-muted">
              {t.noActiveClass}{' '}
              <Link href="/admin/classes" className="link font-medium text-ink">
                {t.openClasses}
              </Link>
            </p>
          )}
          {inRole.length === 0 ? (
            <EmptyState message={emptyMessage} />
          ) : (
            <>
              <div className={role === 'STUDENT' ? 'mb-8 max-w-3xl' : 'mb-8 max-w-md'}>
                <div className={role === 'STUDENT' ? 'grid gap-4 sm:grid-cols-2' : undefined}>
                  <Field id="user-search" label={role === 'PARENT' ? t.searchParents : t.search}>
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" strokeWidth={1.9} aria-hidden="true" />
                      <input
                        id="user-search"
                        type="search"
                        autoComplete="off"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-describedby="user-filter-count"
                        className={cn(controlClass, 'pl-12')}
                      />
                    </div>
                  </Field>
                  {role === 'STUDENT' && (
                    <Field id="user-class-filter" label={t.filterClass}>
                      <select
                        id="user-class-filter"
                        value={activeClassFilter}
                        onChange={(e) => setClassFilter(e.target.value)}
                        aria-describedby="user-filter-count"
                        className={controlClass}
                      >
                        <option value={ALL_CLASSES}>{t.allClasses}</option>
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.isActive ? classLabel(c.id) : fill(t.inactiveOption, { name: classLabel(c.id) })}
                          </option>
                        ))}
                        {anyWithoutClass && <option value={NO_CLASS}>{t.noClassOption}</option>}
                      </select>
                    </Field>
                  )}
                </div>
                <p id="user-filter-count" role="status" className="mt-2 text-sm leading-[22px] text-muted">
                  {filtering && shown.length > 0 && fill(t.filteredCount, { shown: shown.length, total: inRole.length })}
                  {/* Hasil kosong juga diumumkan; teks yang terlihat ada di keadaan kosong di bawah. */}
                  {filtering && shown.length === 0 && <span className="sr-only">{noMatchMessage}</span>}
                </p>
              </div>

              {groups.length === 0 ? (
                <EmptyState message={noMatchMessage} />
              ) : (
                <div className="space-y-10 sm:space-y-12">
                  {groups.map((group) => (
                    <section key={group.key} aria-labelledby={`users-${group.key}`}>
                      <SectionTitle id={`users-${group.key}`}>{group.title}</SectionTitle>
                      <RowList>
                        {group.items.map((u) => (
                          <Row
                            key={u.id}
                            leading={<PersonAvatar name={u.name} />}
                            title={u.name}
                            meta={
                              <>
                                {/* Email panjang tanpa spasi dipatahkan di mana saja supaya tidak keluar layar di 320px. */}
                                <span className="[overflow-wrap:anywhere]">{u.email}</span>
                                <span aria-hidden="true"> · </span>
                                {roleMeta(u)}
                              </>
                            }
                            onClick={() => openForm({ mode: 'edit', user: u })}
                            actionLabel={t.edit}
                            targetId={rowId(u.id)}
                          />
                        ))}
                      </RowList>
                    </section>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}

      {formState && (
        <UserFormDialog
          key={formState.mode === 'edit' ? formState.user.id : `add-${role}`}
          role={formState.mode === 'edit' ? formState.user.role : role}
          editing={formState.mode === 'edit' ? formState.user : null}
          currentCounts={
            formState.mode === 'edit' ? dialogUsers.find((u) => u.id === formState.user.id)?.counts : undefined
          }
          currentChildIds={
            formState.mode === 'edit' ? dialogUsers.find((u) => u.id === formState.user.id)?.childIds : undefined
          }
          students={dialogUsers.filter((u) => u.role === 'STUDENT')}
          listError={error !== null}
          onRetryList={reload}
          classes={dialogClasses}
          defaultClassId={
            activeClassFilter !== ALL_CLASSES && classes.some((c) => c.id === activeClassFilter && c.isActive)
              ? activeClassFilter
              : ''
          }
          classLabel={classLabel}
          onClose={() => setFormState(null)}
          onSaved={(saved, created) => {
            if (created) {
              // Saringan dikosongkan supaya akun baru langsung terlihat di daftar.
              setQuery('')
              setClassFilter(ALL_CLASSES)
            } else {
              focusRowAfterSave.current = saved.id
            }
            setFormState(null)
            setNotice(
              !created
                ? fill(t.saved, { name: saved.name })
                : saved.role === 'STUDENT' && saved.classId
                  ? fill(t.createdStudent, { name: saved.name, className: classLabel(saved.classId), email: saved.email })
                  : saved.role === 'PARENT' && saved.childIds.length > 0
                    ? fill(t.createdParent, { name: saved.name, n: saved.childIds.length, email: saved.email })
                    : fill(t.created, { name: saved.name, email: saved.email }),
            )
            reload()
          }}
          onGone={() => {
            if (formState.mode === 'edit') setNotice(fill(t.errorGone, { name: formState.user.name }))
            focusAddAfterClose.current = true
            setFormState(null)
            reload()
          }}
          onStale={reload}
          onDelete={() => formState.mode === 'edit' && openDelete(formState.user)}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={fill(t.deleteTitle, { name: deleting?.name ?? '' })}
        body={fill(t.deleteBody, { name: deleting?.name ?? '', email: deleting?.email ?? '' })}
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
