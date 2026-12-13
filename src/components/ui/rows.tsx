'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

/**
 * Daftar terbuka (DESIGN.md 5.1): baris langsung di atas kertas, dipisah garis rambut 1px,
 * ditutup satu garis di bawah baris terakhir. Pengganti kartu bergaris.
 */
export function RowList({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <ul aria-label={label} className={cn('border-b border-rule', className)}>
      {children}
    </ul>
  )
}

interface RowProps {
  /** Kolom kiri, biasanya <MonoDate>. */
  leading?: ReactNode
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
  const stretched =
    'text-left after:absolute after:inset-0 after:rounded-[12px] after:content-[""] focus-visible:outline-none'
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

  return (
    <li className={cn('border-t border-rule', className)}>
      <div
        className={cn(
          'relative -mx-4 flex items-start gap-4 rounded-[12px] px-4 py-5 sm:gap-6',
          interactive &&
            'group transition-colors duration-150 hover:bg-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-ink',
        )}
      >
        {leading}
        <div className="min-w-0 flex-1">
          <TitleTag
            className={cn(
              'text-lg leading-[26px] font-medium tracking-[-0.01em] text-ink sm:text-xl sm:leading-7',
              interactive && 'decoration-1 underline-offset-4 group-hover:underline',
            )}
          >
            {titleNode}
          </TitleTag>
          {meta && <div className="mt-1 text-sm leading-[22px] text-muted">{meta}</div>}
          {(status || actionLabel || action) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 sm:hidden">
              {status}
              {actionLabel && (
                <span aria-hidden="true" className="text-base font-medium text-ink underline decoration-rule decoration-1 underline-offset-4">
                  {actionLabel}
                </span>
              )}
              {action && <div className="relative">{action}</div>}
            </div>
          )}
        </div>
        {(status || actionLabel || action) && (
          <div className="hidden shrink-0 items-center gap-6 self-center sm:flex">
            {status}
            {actionLabel && (
              <span
                aria-hidden="true"
                className="text-base font-medium text-ink underline decoration-rule decoration-1 underline-offset-4 group-hover:decoration-ink"
              >
                {actionLabel}
              </span>
            )}
            {action && <div className="relative">{action}</div>}
          </div>
        )}
      </div>
    </li>
  )
}
