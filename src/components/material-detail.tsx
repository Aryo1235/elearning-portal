'use client'

import { Fragment, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { buttonClasses } from '@/components/ui/button'
import { MonoDate } from '@/components/ui/mono-date'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { fileNameFromUrl } from '@/lib/files'
import { dayAndMonth, formatDate, gradeRoman } from '@/lib/format'
import { cn } from '@/lib/utils'
import { youtubeEmbedUrl } from '@/lib/video'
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

const sectionHeading = 'text-xl leading-7 font-medium tracking-[-0.01em] text-ink'

/** Tombol yang membuka berkas atau tautan materi di tab baru. */
function OpenButton({ href, label, className }: { href: string; label: string; className?: string }) {
  const { dict } = useLanguage()
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses('secondary', 'md', cn('w-full sm:w-auto', className))}
    >
      <ExternalLink className="size-5" strokeWidth={1.75} aria-hidden="true" />
      {label}
      <span className="sr-only">{dict.assignments.fileNewTab}</span>
    </a>
  )
}

/** Link teks ke tautan yang sama dengan isi yang sudah tampil (pemutar atau gambar), untuk membukanya di tab baru. */
function OpenTextLink({ href, label }: { href: string; label: string }) {
  const { dict } = useLanguage()
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="link mt-2 inline-flex min-h-11 items-center gap-2 text-base font-medium text-ink"
    >
      <ExternalLink className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      {label}
      <span className="sr-only">{dict.assignments.fileNewTab}</span>
    </a>
  )
}

/** Nama situs tautan, mis. "drive.google.com", supaya siswa tahu ke mana tombolnya membawa. */
function hostOf(link: string) {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  } catch {
    return link
  }
}

/** Video YouTube diputar di dialog; tautan video lain dibuka di tab baru (KT-09, diputuskan 14 Des 2026). */
function MaterialVideo({ title, url }: { title: string; url: string }) {
  const { dict } = useLanguage()
  const t = dict.materials
  const embed = youtubeEmbedUrl(url)
  return (
    <section>
      <h3 className={sectionHeading}>{t.typeVIDEO}</h3>
      {embed ? (
        <>
          <div className="mt-3 aspect-video w-full overflow-hidden rounded-[12px] bg-surface">
            <iframe
              src={embed}
              title={fill(t.videoFrameTitle, { title })}
              className="size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <OpenTextLink href={url} label={t.openOnYouTube} />
        </>
      ) : (
        <>
          <p className="mt-2 max-w-prose text-ink [overflow-wrap:anywhere]">
            {fill(t.videoElsewhere, { host: hostOf(url) })}
          </p>
          <OpenButton href={url} label={t.openVideo} className="mt-4" />
        </>
      )}
    </section>
  )
}

/** Gambar tampil langsung di dialog, dengan link untuk membukanya dalam ukuran penuh (KT-09). */
function MaterialImage({ title, url }: { title: string; url: string }) {
  const { dict } = useLanguage()
  const t = dict.materials
  const [broken, setBroken] = useState(false)
  return (
    <section>
      <h3 className={sectionHeading}>{t.typeIMAGE}</h3>
      {broken ? (
        <p className="mt-2 max-w-prose text-ink">{t.imageBroken}</p>
      ) : (
        // Ukuran gambar dari guru tidak diketahui dan berkasnya ada di penyimpanan luar, jadi tidak lewat next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={title}
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          className="mt-3 block h-auto max-h-[70vh] w-auto max-w-full rounded-[12px] bg-surface"
        />
      )}
      <OpenTextLink href={url} label={t.openImage} />
    </section>
  )
}

/** Dokumen (PDF, PowerPoint, Word, dan lainnya) dibuka di tab baru; PDF tampil langsung di browser. */
function MaterialDocument({ url }: { url: string }) {
  const { dict } = useLanguage()
  const t = dict.materials
  return (
    <section>
      <h3 className={sectionHeading}>{t.typePDF}</h3>
      <p className="mt-2 max-w-prose text-ink [overflow-wrap:anywhere]">{fileNameFromUrl(url)}</p>
      <OpenButton href={url} label={t.openDocument} className="mt-4" />
    </section>
  )
}

/** Berkas atau tautan materi sesuai jenisnya. Materi lama dengan jenis lain tetap bisa dibuka lewat tombol. */
function MaterialFile({ material, url }: { material: Material; url: string }) {
  const { dict } = useLanguage()
  if (material.fileType === 'VIDEO') return <MaterialVideo title={material.title} url={url} />
  if (material.fileType === 'IMAGE') return <MaterialImage key={url} title={material.title} url={url} />
  if (material.fileType === 'PDF') return <MaterialDocument url={url} />
  return <OpenButton href={url} label={dict.materials.openFile} />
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
          <h3 className={sectionHeading}>{dict.materials.summary}</h3>
          <p className="mt-2 max-w-prose text-ink">{material.description}</p>
        </section>
      )}
      {material.fileUrl && <MaterialFile material={material} url={material.fileUrl} />}
      {material.content && (
        <section>
          <h3 className={sectionHeading}>{dict.materials.content}</h3>
          <p className="mt-2 max-w-prose break-words whitespace-pre-wrap text-ink">{material.content}</p>
        </section>
      )}
    </div>
  )
}
