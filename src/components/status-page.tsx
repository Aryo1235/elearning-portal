'use client'

import type { ReactNode } from 'react'
import { signOut, useSession } from 'next-auth/react'
import { LogOut } from 'lucide-react'
import { Brand, wrapClass } from '@/components/app-shell'
import { LanguageToggle } from '@/components/language-toggle'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'

/**
 * Kerangka halaman galat (404, error, galat login). Selalu memberi jalan keluar: aksi utama dari
 * pemanggil, ditambah tombol Keluar bila pengguna masih login, supaya tidak ada yang terjebak (B11).
 */
export function StatusPage({
  code,
  title,
  body,
  actions,
}: {
  code: string
  title: string
  body: string
  actions: ReactNode
}) {
  const { dict } = useLanguage()
  const { status } = useSession()

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-rule">
        <div className={cn(wrapClass, 'flex h-16 items-center')}>
          <Brand href="/" />
          <div className="ml-auto">
            <LanguageToggle compact />
          </div>
        </div>
      </header>
      <main id="isi" className={cn(wrapClass, 'pt-16 pb-24 sm:pt-24')}>
        <div className="max-w-2xl">
          <p className="font-mono text-sm leading-[22px] text-muted">{code}</p>
          <h1 className="mt-3 text-[32px] leading-9 tracking-[-0.03em] text-ink sm:text-[44px] sm:leading-[48px]">
            {title}
          </h1>
          <p className="mt-4 text-base leading-[26px] text-ink sm:text-lg sm:leading-7">{body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {actions}
            {status === 'authenticated' && (
              <Button variant="secondary" onClick={() => signOut({ callbackUrl: '/auth/login' })}>
                <LogOut className="size-5" strokeWidth={1.75} aria-hidden="true" />
                {dict.common.logout}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
