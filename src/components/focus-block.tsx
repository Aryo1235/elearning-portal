'use client'

import { ReactNode, useId } from 'react'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { IconTile, type TileTone } from '@/components/ui/icon-tile'
import { cn } from '@/lib/utils'

/**
 * Blok fokus (DESIGN.md 5.2): satu blok teal pekat per Beranda, berisi satu hal terpenting
 * untuk role itu dan paling banyak satu tombol (varian `inverse`, isi mustard).
 * Label blok tampil sebagai label kecil dengan ikon mustard, dan ikon yang sama digambar besar dan samar di pojok kanan
 * bawah sebagai penanda jenis isi (tugas, kuis, pengumpulan). Angka besar di `aside` tampil mustard.
 * Bila tidak ada yang perlu dikerjakan, isi dengan kalimat jujur dan tanpa tombol.
 */
export function FocusBlock({
  label,
  icon: Icon,
  children,
  action,
  aside,
  className,
}: {
  /** Judul blok (H2), mis. "Tugas berikutnya". */
  label: string
  /** Ikon di label dan di pojok blok. */
  icon?: LucideIcon
  children: ReactNode
  /** Satu tombol, varian `inverse`. */
  action?: ReactNode
  /** Kolom kiri besar, mis. <MonoDate size="focus" inverse> atau <Score size="focus" inverse>. */
  aside?: ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cn(
        'on-inverse relative isolate flex flex-col overflow-hidden rounded-[20px] bg-inverse p-6 text-inverse-ink sm:p-7',
        className,
      )}
    >
      {Icon && (
        <Icon
          className="absolute -right-6 -bottom-10 -z-10 size-52 text-inverse-decor"
          strokeWidth={1.4}
          aria-hidden="true"
        />
      )}
      <h2
        id={id}
        className="inline-flex items-center gap-2 self-start rounded-full bg-inverse-chip px-3 py-1.5 text-[13px] leading-[18px] font-bold tracking-normal text-secondary-tint"
      >
        {Icon && <Icon className="size-4 shrink-0 text-secondary" strokeWidth={2.2} aria-hidden="true" />}
        {label}
      </h2>
      <div className="mt-4 flex flex-1 flex-col gap-6 sm:mt-5">
        <div className="flex min-w-0 items-start gap-5 sm:gap-7">
          {aside}
          <div className="min-w-0">{children}</div>
        </div>
        {action && <div className="mt-auto [&>*]:w-full sm:[&>*]:w-auto">{action}</div>}
      </div>
    </section>
  )
}

/** Judul isi blok fokus: 28px (ponsel 24px), teks kertas. */
export function FocusTitle({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-xl text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-inverse-ink sm:text-[28px] sm:leading-[34px]">
      {children}
    </p>
  )
}

/** Keterangan di bawah judul blok fokus. */
export function FocusMeta({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-base leading-[26px] text-inverse-muted">{children}</p>
}

/** Fakta pendek di blok fokus (mapel, tenggat, jumlah soal), masing-masing dengan ikonnya. */
export function FocusFacts({ items }: { items: { icon: LucideIcon; text: ReactNode; key: string }[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[15px] leading-6 text-inverse-muted">
      {items.map(({ icon: Icon, text, key }) => (
        <li key={key} className="inline-flex items-center gap-2">
          <Icon className="size-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
          {text}
        </li>
      ))}
    </ul>
  )
}

/**
 * Angka ringkasan di samping blok fokus (DESIGN.md 5.2): kartu putih dengan petak ikon, angka besar, dan labelnya.
 * Angka selalu dihitung dari data nyata halaman itu. Bila `href` diisi, seluruh kartu menjadi link ke halaman asalnya.
 */
export function StatTile({
  icon,
  tone = 'ink',
  value,
  label,
  note,
  href,
}: {
  icon: LucideIcon
  tone?: TileTone
  value: ReactNode
  label: string
  /** Catatan kecil di bawah label, mis. "1 nonaktif". */
  note?: string
  href?: string
}) {
  const body = (
    <>
      <IconTile icon={icon} tone={tone} size="lg" duotone />
      <span className="min-w-0">
        <span className="block text-[28px] leading-8 font-extrabold tracking-[-0.02em] text-ink tabular-nums">
          {value}
        </span>
        <span className="mt-1 block text-sm leading-5 text-muted">{label}</span>
        {note && <span className="block text-[13px] leading-[18px] text-muted">{note}</span>}
      </span>
    </>
  )
  const box = 'flex flex-1 items-center gap-4 rounded-[16px] border border-line bg-card px-4 py-3.5'
  if (!href) return <div className={box}>{body}</div>
  return (
    <Link href={href} className={cn(box, 'card-link')}>
      {body}
    </Link>
  )
}

/** Susunan Beranda: blok fokus selebar dua pertiga dan kolom angka ringkasan di kanannya (turun ke bawah di ponsel). */
export function FocusRow({ children, stats }: { children: ReactNode; stats?: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row">
      <div className="flex min-w-0 flex-col lg:flex-[2]">{children}</div>
      {stats && <div className="flex flex-col gap-3 sm:flex-row lg:flex-1 lg:flex-col">{stats}</div>}
    </div>
  )
}

/** Kerangka memuat blok fokus: bentuk blok yang sama, balok di tempat judul dan keterangan. */
export function FocusSkeleton({ label }: { label: string }) {
  const { dict } = useLanguage()
  return (
    <FocusBlock label={label}>
      <div role="status" aria-live="polite">
        <span className="sr-only">{dict.common.loading}</span>
        <div aria-hidden="true" className="h-8 w-64 max-w-full animate-pulse rounded-[8px] bg-inverse-surface" />
        <div aria-hidden="true" className="mt-3 h-5 w-40 animate-pulse rounded-[8px] bg-inverse-surface" />
      </div>
    </FocusBlock>
  )
}
