'use client'

import Link from 'next/link'
import { StatusPage } from '@/components/status-page'
import { buttonClasses } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

export default function AuthErrorClient({ code }: { code?: string }) {
  const { dict } = useLanguage()
  const t = dict.errors

  // Kode NextAuth yang mungkin muncul; selain ini memakai pesan umum.
  const message =
    code === 'CredentialsSignin'
      ? dict.auth.invalid
      : code === 'AccessDenied'
        ? t.authAccessDenied
        : code === 'SessionRequired'
          ? t.authSessionRequired
          : t.authGeneric

  return (
    <StatusPage
      code={t.authCode}
      title={t.authTitle}
      body={message}
      actions={
        <Link href="/auth/login" className={buttonClasses('primary')}>
          {t.backToLogin}
        </Link>
      }
    />
  )
}
