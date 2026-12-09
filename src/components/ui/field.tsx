'use client'

import { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'

/**
 * Kelas dasar input dan select (DESIGN.md 5.5): tinggi 48px, latar putih, garis `control`,
 * radius 8, teks 16px supaya iPhone tidak memperbesar halaman. Fokus: garis `ink` 2px.
 */
export const controlClass =
  'block w-full min-h-12 rounded-[8px] border border-control bg-white px-4 text-base text-ink placeholder:text-muted transition-colors duration-150 focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ink aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:outline-danger'

export const textareaClass = cn(controlClass, 'py-3 leading-[26px]')

interface FieldProps {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}

export function Field({ id, label, required, error, hint, children, className }: FieldProps) {
  const { dict } = useLanguage()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[13px] leading-[18px] font-medium text-ink">
        {label}
        {required && <span className="ml-1 font-normal text-muted">{dict.common.required}</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-sm leading-[22px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm leading-[22px] text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

/** Pesan di bagian atas atau bawah form, mis. gagal menyimpan. Teks berwarna, tanpa kotak. */
export function FormMessage({ tone = 'danger', children }: { tone?: 'danger' | 'info'; children: ReactNode }) {
  return (
    <p
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex items-start gap-2 text-sm leading-[22px]', tone === 'danger' ? 'text-danger' : 'text-ink')}
    >
      {tone === 'danger' && <AlertCircle className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />}
      <span>{children}</span>
    </p>
  )
}
