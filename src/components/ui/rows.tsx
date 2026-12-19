'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { IconTile, type TileTone } from './icon-tile'

/**
 * Daftar (DESIGN.md 5.1): satu kartu putih bergaris tipis, radius 18, berisi baris yang dipisah garis rambut.
 * Setiap baris diawali petak (tanggal atau ikon), lalu judul, keterangan, dan label status di kanan.
 */
export const listCardClass = 'overflow-hidden rounded-[18px] border border-line bg-card'

export function RowList({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <ul aria-label={label} className={cn(listCardClass, className)}>
      {children}
    </ul>
  )
}

interface RowProps {
  /** Kolom kiri, biasanya <MonoDate>. Bila kosong dan `icon` diisi, kolom kiri berisi petak ikon. */
  leading?: ReactNode
  icon?: LucideIcon
  iconTone?: TileTone
  title: ReactNode
  /** Satu baris keterangan 14px `muted` (mapel, kelas, guru). */
  meta?: ReactNode
  /** Status sebagai teks berwarna (<StatusText>), atau nilai (<Score>). */
  status?: ReactNode
  /**
   * Bila `href` atau `onClick` diisi, seluruh baris menjadi satu target klik dan
   * `actionLabel` tampil sebagai link teks (bagian dari target yang sama, satu Tab per baris).
   */
  href?: string
  onClick?: () => void
  actionLabel?: string
  /** Untuk baris yang tidak bisa diklik: kontrol nyata di kanan (mis. tombol "Nilai"). */
  action?: ReactNode
  /** Tag judul. Default h3 karena daftar biasanya berada di bawah H2. */
  titleAs?: 'h2' | 'h3' | 'p'
  /** Id untuk link atau tombol baris, mis. supaya fokus bisa dikembalikan ke baris ini setelah dialog ditutup. */
  targetId?: string
  className?: string
}

export function Row({
  leading,
  icon,
  iconTone = 'ink',
  title,
  meta,
  status,
  href,
  onClick,
  actionLabel,
  action,
  titleAs: TitleTag = 'h3',
  targetId,
  className,
}: RowProps) {
  const interactive = Boolean(href || onClick)
  // Link atau tombol di judul diregangkan menutupi seluruh baris (::after), jadi seluruh baris bisa diklik.
  const stretched = 'text-left after:absolute after:inset-0 after:content-[""] focus-visible:outline-none'
  const titleNode = href ? (
    <Link id={targetId} href={href} className={stretched}>
      {title}
    </Link>
  ) : onClick ? (
    <button id={targetId} type="button" onClick={onClick} className={stretched}>
      {title}
    </button>
  ) : (
    title
  )

  const lead = leading ?? (icon ? <IconTile icon={icon} tone={iconTone} /> : null)
  const trailing = (status || actionLabel || action) && (
    <>
      {status}
      {actionLabel && (
        <span
          aria-hidden="true"
          className="text-[15px] font-bold text-ink underline decoration-rule decoration-1 underline-offset-4 group-hover:decoration-ink"
        >
          {actionLabel}
        </span>
      )}
      {action && <div className="relative">{action}</div>}
    </>
  )

  return (
    <li className={cn('border-t border-line first:border-t-0', className)}>
      <div
        className={cn(
          'relative flex items-start gap-4 px-4 py-4 sm:items-center sm:px-5',
          interactive &&
            'group transition-colors duration-150 hover:bg-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-ink',
        )}
      >
        {lead}
        <div className="min-w-0 flex-1">
          <TitleTag
            className={cn(
              'text-base leading-6 font-bold text-ink sm:text-[17px]',
              interactive && 'decoration-1 underline-offset-4 group-hover:underline',
            )}
          >
            {titleNode}
          </TitleTag>
          {meta && (
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1 text-sm leading-[22px] whitespace-pre-wrap text-muted">
              {meta}
            </div>
          )}
          {trailing && <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 sm:hidden">{trailing}</div>}
        </div>
        {trailing && <div className="hidden shrink-0 items-center gap-5 sm:flex">{trailing}</div>}
      </div>
    </li>
  )
}
