'use client'

import { Fragment } from 'react'
import { Download } from 'lucide-react'
import { buttonClasses } from '@/components/ui/button'
import { MonoDate } from '@/components/ui/mono-date'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDate, gradeRoman } from '@/lib/format'
import type { Material } from '@/types/api'

type FileType = 'TEXT' | 'PDF' | 'VIDEO' | 'IMAGE'

/** Label jenis materi dari kamus; jenis yang tidak dikenal ditampilkan apa adanya. */
export function useMaterialTypeLabel() {
  const { dict } = useLanguage()
  const labels: Record<FileType, string> = {
    TEXT: dict.materials.typeTEXT,
    PDF: dict.materials.typePDF,
    VIDEO: dict.materials.typeVIDEO,
    IMAGE: dict.materials.typeIMAGE,
  }
  return (type: string | null) => (type ? (labels[type as FileType] ?? type) : null)
}

/** Mengelompokkan materi per mata pelajaran (urut abjad), urutan dalam kelompok tetap dari API. */
export function groupBySubject(materials: Material[]) {
  const map = new Map<string, Material[]>()
  for (const material of materials) {
    const name = material.subject.name
    map.set(name, [...(map.get(name) ?? []), material])
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, items], index) => ({ key: String(index), name, items }))
}

/** Tanggal unggah dalam DM Mono untuk kolom kiri baris (motif identitas, DESIGN.md 7). */
export function MaterialDate({ createdAt }: { createdAt: string }) {
  const { locale } = useLanguage()
  const { day, month } = dayAndMonth(createdAt, locale)
  return <MonoDate big={day} small={month} />
}

/**
 * Satu baris meta materi. Siswa: guru dan jenis. Guru: kelas, mapel, dan jenis.
 * Tanggal ditulis untuk pembaca layar karena <MonoDate> disembunyikan dari mereka.
 */
export function MaterialMeta({ material, showTeacher = false }: { material: Material; showTeacher?: boolean }) {
  const { dict, locale } = useLanguage()
  const typeLabel = useMaterialTypeLabel()
  const parts = [
    ...(showTeacher
      ? [fill(dict.materials.by, { name: material.teacher.name })]
      : [material.subject.class.name, material.subject.name]),
    typeLabel(material.fileType),
  ].filter((part): part is string => Boolean(part))

  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <span aria-hidden="true"> · </span>}
          {part}
        </Fragment>
      ))}
      <span className="sr-only">
        {'. '}
        {fill(dict.materials.createdOn, { date: formatDate(material.createdAt, locale) })}
      </span>
    </>
  )
}

/**
 * Keterangan di bawah judul dialog materi. Tanggal dibuat ikut di baris ini supaya tidak
 * berdiri sendiri di atas isi. Siswa: mapel, tingkat, guru. Guru: kelas, mapel, status.
 */
export function useMaterialDescription() {
  const { dict, locale } = useLanguage()
  return (material: Material, view: 'student' | 'teacher') =>
    [
      ...(view === 'student'
        ? [
            material.subject.name,
            fill(dict.common.gradeLevel, { n: gradeRoman(material.subject.class.gradeLevel) }),
            fill(dict.materials.by, { name: material.teacher.name }),
          ]
        : [
            material.subject.class.name,
            material.subject.name,
            material.status === 'PUBLISHED' ? dict.status.published : dict.status.draft,
          ]),
      fill(dict.materials.createdOn, { date: formatDate(material.createdAt, locale) }),
    ].join(' · ')
}

/** Isi materi di dalam dialog, dipakai halaman materi siswa dan guru. */
export function MaterialDetail({ material }: { material: Material }) {
  const { dict } = useLanguage()
  const hasBody = Boolean(material.description || material.content || material.fileUrl)

  return (
    <div className="space-y-8">
      {!hasBody && <p className="text-ink">{dict.materials.emptyContent}</p>}
      {material.description && (
        <section>
          <h3 className="text-xl leading-7 font-medium tracking-[-0.01em] text-ink">{dict.materials.summary}</h3>
          <p className="mt-2 max-w-prose text-ink">{material.description}</p>
        </section>
      )}
      {material.content && (
        <section>
          <h3 className="text-xl leading-7 font-medium tracking-[-0.01em] text-ink">{dict.materials.content}</h3>
          <p className="mt-2 max-w-prose break-words whitespace-pre-wrap text-ink">{material.content}</p>
        </section>
      )}
      {material.fileUrl && (
        <a
          href={material.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('secondary', 'md', 'w-full sm:w-auto')}
        >
          <Download className="size-5" strokeWidth={1.75} aria-hidden="true" />
          {dict.materials.download}
        </a>
      )}
    </div>
  )
}
