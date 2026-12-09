'use client'

import Link from 'next/link'
import { StatusPage } from '@/components/status-page'
import { buttonClasses } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

export default function NotFound() {
  const { dict } = useLanguage()
  const t = dict.errors
  return (
    <StatusPage
      code={t.notFoundCode}
      title={t.notFoundTitle}
      body={t.notFoundBody}
      actions={
        <Link href="/" className={buttonClasses('primary')}>
          {t.home}
        </Link>
      }
    />
  )
}
