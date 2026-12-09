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

export default function TeacherMaterialsClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.materials
  const typeLabel = useMaterialTypeLabel()
  const describe = useMaterialDescription()
  const list = useFetch<Material[]>('/api/materials')
  const options = useFetch<TeacherOptions>('/api/teacher/data')

  const [selected, setSelected] = useState<Material | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const errorRef = useRef<HTMLDivElement>(null)

  // Isi dialog bisa di-scroll; pesan gagal simpan ada di bawah form, jadi digeser ke layar saat muncul.
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [error])

  const openForm = () => {
    const first = options.data?.subjects[0]
    setForm({ ...emptyForm, subjectId: first?.id ?? '', classId: first?.classId ?? '' })
    setError('')
    setOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (response.status === 403) {
        setError(t.errorForbidden)
      } else if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { fields?: Record<string, string> }
        const fields = body.fields ?? {}
        setError(fields.title || fields.subjectId ? t.errorMissing : t.errorInvalid)
      } else if (!response.ok) {
        setError(dict.common.saveError)
      } else {
        setOpen(false)
        list.reload()
      }
    } catch {
      setError(dict.common.saveError)
    } finally {
      setSaving(false)
    }
  }

  const hasSubjects = (options.data?.subjects.length ?? 0) > 0
  const materials = list.data ?? []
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
      onClick={() => setSelected(material)}
      actionLabel={t.open}
    />
  )

  return (
    <AppShell user={user}>
      <PageHeader
        title={t.title}
        lead={lead}
        action={
          <Button onClick={openForm} disabled={options.loading}>
            <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {t.add}
          </Button>
        }
      />

      {list.loading ? (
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
        onClose={() => setSelected(null)}
        size="lg"
        title={selected?.title ?? ''}
        description={selected ? describe(selected, 'teacher') : undefined}
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            {dict.common.close}
          </Button>
        }
      >
        {selected && <MaterialDetail material={selected} />}
      </Dialog>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t.addTitle}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {dict.common.cancel}
            </Button>
            <Button type="submit" form="material-form" disabled={saving || !hasSubjects}>
              {saving ? dict.common.saving : t.save}
            </Button>
          </>
        }
      >
        {options.error ? (
          <ErrorState onRetry={options.reload} message={t.optionsError} />
        ) : !hasSubjects ? (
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
            <Field id="m-subject" label={t.fieldSubject} required>
              <SubjectSelect
                id="m-subject"
                options={options.data!}
                value={form.subjectId}
                onChange={(subjectId, classId) => setForm({ ...form, subjectId, classId })}
              />
            </Field>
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
    </AppShell>
  )
}
