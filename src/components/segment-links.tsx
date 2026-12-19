'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

export interface SegmentLink {
  key: string
  href: string
  label: string
  current: boolean
}

/**
 * Pilihan berbentuk kontrol segmen (seperti pilihan role di halaman masuk), tetapi isinya link,
 * jadi pilihan ikut tersimpan di alamat halaman. Dipakai untuk pilih anak dan pilih mapel.
 */
export function SegmentLinks({ label, items, className }: { label: string; items: SegmentLink[]; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      <p aria-hidden="true" className="mb-2 text-[13px] leading-[18px] font-bold text-ink">
        {label}
      </p>
      {/* Radius 14 = radius pilihan di dalamnya (10) + padding 4, supaya sudutnya sejajar seperti di halaman masuk. */}
      <ul className="inline-flex max-w-full flex-wrap gap-1 rounded-[14px] border border-line bg-card p-1">
        {items.map((item) => (
          // Label panjang turun ke baris kedua di dalam pilnya, tidak mendorong halaman ke samping di 320px.
          <li key={item.key} className="max-w-full min-w-0">
            <Link
              href={item.href}
              scroll={false}
              aria-current={item.current ? 'true' : undefined}
              className={cn(
                'flex min-h-11 items-center rounded-[10px] px-4 py-2.5 text-[15px] leading-[18px] font-bold break-words transition-colors duration-150',
                item.current ? 'bg-ink text-paper' : 'text-ink hover:bg-ink-tint',
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
