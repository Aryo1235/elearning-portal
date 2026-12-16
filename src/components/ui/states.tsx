'use client'

import { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import type { LoadFailure } from '@/lib/use-fetch'
import { Button, buttonClasses } from './button'

/** Kerangka memuat berbentuk baris daftar asli: garis rambut, balok `surface` (DESIGN.md 9.3). */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  const { dict } = useLanguage()
  return (
    <div role="status" aria-live="polite" className="border-b border-rule">
      <span className="sr-only">{dict.common.loading}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} aria-hidden="true" className="flex items-start gap-4 border-t border-rule py-5 sm:gap-6">
          <div className="w-14 shrink-0 sm:w-[72px]">
            <div className="h-7 w-10 animate-pulse rounded-[8px] bg-surface" />
            <div className="mt-2 h-3 w-8 animate-pulse rounded-[8px] bg-surface" />
          </div>
          <div className="flex-1">
            <div className="h-6 w-1/2 animate-pulse rounded-[8px] bg-surface" />
            <div className="mt-2 h-4 w-1/3 animate-pulse rounded-[8px] bg-surface" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Keadaan kosong: satu kalimat jelas dan, bila ada, satu aksi. Tanpa ilustrasi, tanpa kotak. */
export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="border-y border-rule py-8">
      <p className="max-w-xl text-base leading-[26px] text-ink">{message}</p>
      {action && <div className="mt-5">{action}</div>}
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
    <div role="alert" className="border-y border-rule py-8">
      <p className="flex items-start gap-2 font-medium text-danger">
        <AlertCircle className="mt-0.5 size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {message ?? dict.common.loadError}
      </p>
      <p className="mt-1 text-sm leading-[22px] text-muted">{hints[cause ?? 'server']}</p>
      <div className="mt-5">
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
