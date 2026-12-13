'use client'

import { ReactNode, useId } from 'react'
import type { LucideIcon } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'

/**
 * Blok fokus (DESIGN.md 5.3): satu blok teal pekat per Beranda, berisi satu hal terpenting
 * untuk role itu dan paling banyak satu tombol (varian `inverse`, isi mustard).
 * Angka besar di `aside` tampil mustard (aksen sekunder).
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
  /** Ikon kecil di depan judul blok, warna mustard. */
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
      className={cn('on-inverse rounded-[20px] bg-inverse p-6 text-inverse-ink sm:p-8', className)}
    >
      <h2 id={id} className="flex items-center gap-2 text-base leading-6 font-medium text-inverse-muted">
        {Icon && <Icon className="size-5 shrink-0 text-secondary" strokeWidth={1.75} aria-hidden="true" />}
        {label}
      </h2>
      <div className="mt-4 flex flex-col gap-6 sm:mt-5 md:flex-row md:items-end md:justify-between md:gap-10">
        <div className="flex min-w-0 items-start gap-5 sm:gap-8">
          {aside}
          <div className="min-w-0">{children}</div>
        </div>
        {action && <div className="shrink-0 [&>*]:w-full md:[&>*]:w-auto">{action}</div>}
      </div>
    </section>
  )
}

/** Judul isi blok fokus: 28px (ponsel 24px), teks kertas. */
export function FocusTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-2xl leading-[30px] font-medium tracking-[-0.03em] text-inverse-ink sm:text-[28px] sm:leading-[34px]">
      {children}
    </p>
  )
}

/** Keterangan di bawah judul blok fokus. */
export function FocusMeta({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-base leading-[26px] text-inverse-muted">{children}</p>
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
