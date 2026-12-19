'use client'

import { ReactNode } from 'react'
import { Inbox, TriangleAlert, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/contexts/LanguageContext'
import type { LoadFailure } from '@/lib/use-fetch'
import { Button, buttonClasses } from './button'
import { IconTile } from './icon-tile'
import { listCardClass } from './rows'

/** Kerangka memuat berbentuk kartu daftar asli: petak dan balok `surface` di tempat judul (DESIGN.md 9.3). */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  const { dict } = useLanguage()
  return (
    <div role="status" aria-live="polite" className={listCardClass}>
      <span className="sr-only">{dict.common.loading}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} aria-hidden="true" className="flex items-center gap-4 border-t border-line px-4 py-4 first-of-type:border-t-0 sm:px-5">
          <div className="size-[52px] shrink-0 animate-pulse rounded-[12px] bg-surface" />
          <div className="flex-1">
            <div className="h-5 w-1/2 animate-pulse rounded-[8px] bg-surface" />
            <div className="mt-2 h-4 w-1/3 animate-pulse rounded-[8px] bg-surface" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Keadaan kosong: petak ikon, satu kalimat jelas, dan bila ada satu aksi. Tanpa ilustrasi. */
export function EmptyState({ message, action, icon = Inbox }: { message: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className={cn(listCardClass, 'flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center')}>
      <IconTile icon={icon} />
      <p className="max-w-xl flex-1 text-base leading-[26px] text-ink">{message}</p>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/**
 * Keadaan error: menyebut apa yang gagal, penyebabnya (`cause` dari useFetch), dan langkah berikutnya. Sesi yang habis
 * tidak akan pulih dengan memuat ulang, jadi tombolnya diganti tautan ke halaman masuk.
 */
export function ErrorState({
  onRetry,
  message,
  cause,
}: {
  onRetry: () => void
  message?: string
  cause: LoadFailure | null
}) {
  const { dict } = useLanguage()
  const hints: Record<LoadFailure, string> = {
    session: dict.errors.authSessionRequired,
    forbidden: dict.common.loadErrorForbidden,
    missing: dict.common.loadErrorMissing,
    server: dict.common.loadErrorServer,
    offline: dict.common.loadErrorOffline,
  }
  return (
    <div role="alert" className={cn(listCardClass, 'flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center')}>
      <IconTile icon={TriangleAlert} tone="danger" />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-danger">{message ?? dict.common.loadError}</p>
        <p className="mt-0.5 text-sm leading-[22px] text-muted">{hints[cause ?? 'server']}</p>
      </div>
      <div className="shrink-0">
        {cause === 'session' ? (
          <Link href="/auth/login" className={buttonClasses('secondary')}>
            {dict.common.signInAgain}
          </Link>
        ) : (
          <Button variant="secondary" onClick={onRetry}>
            {dict.common.retry}
          </Button>
        )}
      </div>
    </div>
  )
}
