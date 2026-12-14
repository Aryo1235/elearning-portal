'use client'

import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import {
  MaterialDate,
  MaterialDetail,
  MaterialMeta,
  useMaterialDescription,
  useMaterialTypeLabel,
} from '@/components/material-detail'
import { SubjectSelect } from '@/components/subject-select'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { MATERIAL_LIMITS } from '@/lib/schemas/limits'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { Material, TeacherOptions } from '@/types/api'

type FileType = 'TEXT' | 'PDF' | 'VIDEO' | 'IMAGE'
const FILE_TYPES: FileType[] = ['TEXT', 'PDF', 'VIDEO', 'IMAGE']

interface FormState {
  title: string
  description: string
  content: string
  subjectId: string
  classId: string
  status: 'DRAFT' | 'PUBLISHED'
  fileType: FileType
}

const emptyForm: FormState = {
  title: '',
  description: '',
  content: '',
  subjectId: '',
  classId: '',
  status: 'DRAFT',
  fileType: 'TEXT',
}

/** Isian form ubah dari materi tersimpan. Jenis yang kosong di database tampil sebagai Teks. */
const formFromMaterial = (material: Material): FormState => ({
  title: material.title,
  description: material.description ?? '',
  content: material.content ?? '',
  subjectId: '',
  classId: '',
  status: material.status,
  fileType: FILE_TYPES.includes(material.fileType as FileType) ? (material.fileType as FileType) : 'TEXT',
})

const rowId = (materialId: string) => `material-row-${materialId}`

type FormMode = { mode: 'add' } | { mode: 'edit'; material: Material } | null

/**
 * Kelola materi guru (FR-GRU-02). Baris membuka dialog isi materi; dari sana pembuatnya bisa Ubah materi (judul,
 * ringkasan, isi, jenis, status; mapel dan kelas tetap) atau Hapus materi (permanen, dengan konfirmasi).
 */
export default function TeacherMaterialsClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.materials
  const typeLabel = useMaterialTypeLabel()
  const describe = useMaterialDescription()
  const list = useFetch<Material[]>('/api/materials')
  const options = useFetch<TeacherOptions>('/api/teacher/data')

  // Dialog isi menyimpan id saja dan membaca materinya dari daftar terbaru, supaya isinya ikut berubah setelah daftar
  // dimuat ulang dan dialog tertutup sendiri bila materinya sudah dihapus.
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [formMode, setFormMode] = useState<FormMode>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<Material | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [notice, setNotice] = useState('')
  const errorRef = useRef<HTMLDivElement>(null)
  const editing = formMode?.mode === 'edit' ? formMode.material : null
  const materials = list.data ?? []
  const selected = (selectedId && materials.find((m) => m.id === selectedId)) || null
  // Selama daftar dimuat ulang, isi dialog bisa jadi sudah basi: Ubah dan Hapus ditahan sampai data baru datang.
  const reloading = list.loading && list.data !== null

  // Isi dialog bisa di-scroll; pesan gagal simpan ada di bawah form, jadi digeser ke layar saat muncul.
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [error])

  // Setelah materi dihapus (atau ternyata sudah dihapus saat diubah) barisnya hilang, jadi fokus dipindah ke
  // tombol "Tambah materi" begitu dialog tertutup, bukan jatuh ke body.
  const addRef = useRef<HTMLButtonElement>(null)
  const focusAddAfterClose = useRef(false)
  useEffect(() => {
    if (deleting === null && formMode === null && selected === null && focusAddAfterClose.current) {
      focusAddAfterClose.current = false
      addRef.current?.focus()
    }
  }, [deleting, formMode, selected])

  // Materi di dialog isi ternyata sudah dihapus (dibuka dari daftar lama saat daftar dimuat ulang): dialog tertutup
  // sendiri begitu daftar baru datang, jadi fokus dipindah ke Tambah materi dan id lamanya dilepas.
  const detailGone = selectedId !== null && !reloading && list.data !== null && selected === null
  useEffect(() => {
    if (!detailGone) return
    setSelectedId(null)
    addRef.current?.focus()
  }, [detailGone])

  // Setelah materi diubah, fokus kembali ke barisnya, juga bila baris itu pindah antara Draf dan Sudah terbit (baris
  // lama hilang dan fokus jatuh ke body). Bila guru sudah membuka dialog lain sebelum daftar baru datang, fokusnya
  // tidak direbut.
  const focusRowAfterSave = useRef<string | null>(null)
  useEffect(() => {
    const target = focusRowAfterSave.current
    if (!list.data || !target) return
    focusRowAfterSave.current = null
    const active = document.activeElement
    if (active && active !== document.body) return
    document.getElementById(rowId(target))?.focus()
  }, [list.data])

  const openAdd = () => {
    const first = options.data?.subjects[0]
    setForm({ ...emptyForm, subjectId: first?.id ?? '', classId: first?.classId ?? '' })
    setError('')
    setNotice('')
    focusRowAfterSave.current = null
    setFormMode({ mode: 'add' })
  }

  const openDetail = (material: Material) => {
    setNotice('')
    focusRowAfterSave.current = null
    setSelectedId(material.id)
  }

  const openEdit = (material: Material) => {
    setSelectedId(null)
    setForm(formFromMaterial(material))
    setError('')
    setFormMode({ mode: 'edit', material })
  }

  const openDelete = (material: Material) => {
    setSelectedId(null)
    setDeleteError('')
    setDeleting(material)
  }

  /** Materi sudah dihapus dari tab atau perangkat lain: tutup semua dialog dan muat ulang daftar. */
  const materialGone = (material: Material) => {
    setNotice(fill(t.errorGone, { title: material.title }))
    focusAddAfterClose.current = true
    list.reload()
  }

  /** Form ubah hanya mengirim isian yang berubah, supaya isian lain (mis. jenis yang masih kosong) tidak ikut terisi. */
  const editPayload = (material: Material) => {
    const initial = formFromMaterial(material)
    const keys = ['title', 'description', 'content', 'status', 'fileType'] as const
    return Object.fromEntries(keys.filter((key) => form[key] !== initial[key]).map((key) => [key, form[key]]))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (editing) {
      const payload = editPayload(editing)
      // Tidak ada yang berubah: sama dengan Batal.
      if (Object.keys(payload).length === 0) {
        setFormMode(null)
        return
      }
      await save(`/api/materials/${editing.id}`, 'PATCH', payload)
    } else {
      await save('/api/materials', 'POST', form)
    }
  }

  const save = async (url: string, method: 'POST' | 'PATCH', payload: object) => {
    setSaving(true)
    setError('')
    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (editing && response.status === 404) {
        setFormMode(null)
        materialGone(editing)
      } else if (response.status === 401) {
        setError(dict.errors.authSessionRequired)
      } else if (response.status === 403) {
        setError(editing ? t.errorNotCreator : t.errorForbidden)
      } else if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { fields?: Record<string, string> }
        const fields = body.fields ?? {}
        setError(
          editing
            ? fields.title
              ? t.errorTitleMissing
              : t.errorInvalid
            : fields.title || fields.subjectId
              ? t.errorMissing
              : t.errorInvalid,
        )
      } else if (!response.ok) {
        setError(dict.common.saveError)
      } else {
        if (editing) {
          const saved = (await response.json()) as Material
          setNotice(fill(t.saved, { title: saved.title }))
          focusRowAfterSave.current = saved.id
        }
        setFormMode(null)
        list.reload()
      }
    } catch {
      setError(dict.common.saveError)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    setDeleteError('')
    try {
      const response = await fetch(`/api/materials/${deleting.id}`, { method: 'DELETE' })
      // 404: materi sudah dihapus dari tempat lain; hasil akhirnya sama.
      if (response.ok || response.status === 404) {
        setNotice(fill(t.deleted, { title: deleting.title }))
        focusAddAfterClose.current = true
        setDeleting(null)
        list.reload()
        return
      }
      setDeleteError(
        response.status === 401
          ? dict.errors.authSessionRequired
          : response.status === 403
            ? t.errorNotCreator
            : t.deleteError,
      )
    } catch {
      setDeleteError(t.deleteError)
    } finally {
      setDeleteBusy(false)
    }
  }

  const hasSubjects = (options.data?.subjects.length ?? 0) > 0
  // Kerangka hanya saat pertama memuat. Saat memuat ulang sesudah menyimpan, daftar lama tetap tampil
  // sampai data baru datang, supaya baris tidak berkedip dan tombol yang sedang fokus tidak hilang.
  const firstLoad = list.loading && !list.data
  const drafts = materials.filter((m) => m.status !== 'PUBLISHED')
  const published = materials.filter((m) => m.status === 'PUBLISHED')

  // Lead berisi fakta dari data: jumlah materi, berapa yang terbit dan berapa draf.
  const lead =
    materials.length > 0
      ? fill(t.teacherLead, {
          materials: materials.length === 1 ? t.countOne : fill(t.countMany, { n: materials.length }),
          published: published.length,
          draft: drafts.length,
        })
      : t.teacherSubtitle

  // Draf di atas: materi yang belum selesai dan belum terlihat siswa.
  const groups = [
    { id: 'materials-draft', title: t.groupDraft, note: t.groupDraftNote, items: drafts },
    { id: 'materials-published', title: t.groupPublished, note: undefined, items: published },
  ].filter((group) => group.items.length > 0)

  const renderRow = (material: Material) => (
    <Row
      key={material.id}
      leading={<MaterialDate createdAt={material.createdAt} />}
      title={material.title}
      meta={<MaterialMeta material={material} />}
      onClick={() => openDetail(material)}
      actionLabel={t.open}
      targetId={rowId(material.id)}
    />
  )

  return (
    <AppShell user={user}>
      <PageHeader
        title={t.title}
        lead={lead}
        action={
          <Button ref={addRef} onClick={openAdd} disabled={options.loading}>
            <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {t.add}
          </Button>
        }
      />

      <div role="status" aria-live="polite">
        {notice && <p className="mb-8 text-base leading-[26px] text-ink [overflow-wrap:anywhere]">{notice}</p>}
      </div>

      {firstLoad ? (
        <ListSkeleton rows={4} />
      ) : list.error ? (
        <ErrorState onRetry={list.reload} message={t.loadError} />
      ) : materials.length === 0 ? (
        <EmptyState message={t.teacherEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={group.id}>
              <SectionTitle
                id={group.id}
                action={group.note && <p className="text-sm leading-[22px] text-muted">{group.note}</p>}
              >
                {group.title}
              </SectionTitle>
              <RowList>{group.items.map(renderRow)}</RowList>
            </section>
          ))}
        </div>
      )}

      <Dialog
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        size="lg"
        title={selected?.title ?? ''}
        description={selected ? describe(selected, 'teacher') : undefined}
        footer={
          selected && (
            <>
              {/* Hapus dipisah ke kiri, jauh dari Ubah materi. Di ponsel urutannya dari atas: Ubah, Tutup, Hapus. */}
              <Button
                variant="danger"
                onClick={() => openDelete(selected)}
                disabled={reloading}
                className="sm:mr-auto"
              >
                {t.delete}
              </Button>
              <Button variant="secondary" onClick={() => setSelectedId(null)}>
                {dict.common.close}
              </Button>
              <Button onClick={() => openEdit(selected)} disabled={reloading}>
                {t.edit}
              </Button>
            </>
          )
        }
      >
        {selected && <MaterialDetail material={selected} />}
      </Dialog>

      <Dialog
        open={formMode !== null}
        onClose={() => setFormMode(null)}
        title={editing ? t.editTitle : t.addTitle}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormMode(null)}>
              {dict.common.cancel}
            </Button>
            <Button type="submit" form="material-form" disabled={saving || (!editing && !hasSubjects)}>
              {saving ? dict.common.saving : editing ? t.saveChanges : t.save}
            </Button>
          </>
        }
      >
        {!editing && options.error ? (
          <ErrorState onRetry={options.reload} message={t.optionsError} />
        ) : !editing && !hasSubjects ? (
          <FormMessage tone="info">{t.noSubjects}</FormMessage>
        ) : (
          <form id="material-form" onSubmit={handleSubmit} className="space-y-6">
            <Field id="m-title" label={t.fieldTitle} required>
              <input
                id="m-title"
                required
                maxLength={MATERIAL_LIMITS.title}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={controlClass}
              />
            </Field>
            {editing ? (
              // Mapel dan kelas tidak bisa dipindah, jadi ditampilkan sebagai teks, bukan kotak isian.
              <div>
                <p className="mb-2 text-[13px] leading-[18px] font-medium text-ink">{t.fieldClassSubject}</p>
                <p className="text-base leading-[26px] text-ink">
                  {editing.subject.class.name} · {editing.subject.name}
                </p>
              </div>
            ) : (
              <Field id="m-subject" label={t.fieldSubject} required>
                <SubjectSelect
                  id="m-subject"
                  options={options.data!}
                  value={form.subjectId}
                  onChange={(subjectId, classId) => setForm({ ...form, subjectId, classId })}
                />
              </Field>
            )}
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="m-status" label={t.fieldStatus} required>
                <select
                  id="m-status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as FormState['status'] })}
                  className={controlClass}
                >
                  <option value="DRAFT">{dict.status.draft}</option>
                  <option value="PUBLISHED">{dict.status.published}</option>
                </select>
              </Field>
              <Field id="m-type" label={t.fieldType} required>
                <select
                  id="m-type"
                  value={form.fileType}
                  onChange={(e) => setForm({ ...form, fileType: e.target.value as FileType })}
                  className={controlClass}
                >
                  {FILE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {typeLabel(type)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field id="m-description" label={t.fieldDescription}>
              <textarea
                id="m-description"
                rows={2}
                maxLength={MATERIAL_LIMITS.description}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={textareaClass}
              />
            </Field>
            <Field id="m-content" label={t.fieldContent}>
              <textarea
                id="m-content"
                rows={6}
                maxLength={MATERIAL_LIMITS.content}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className={textareaClass}
              />
            </Field>
            {/* Pesan gagal simpan tepat di atas tombol "Simpan materi". */}
            {error && (
              <div ref={errorRef}>
                <FormMessage>{error}</FormMessage>
              </div>
            )}
          </form>
        )}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title={t.deleteTitle}
        body={fill(t.deleteBody, { title: deleting?.title ?? '' })}
        confirmLabel={t.delete}
        busyLabel={t.deleting}
        busy={deleteBusy}
        error={deleteError}
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </AppShell>
  )
}
