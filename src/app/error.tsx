'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { StatusPage } from '@/components/status-page'
import { Button, buttonClasses } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { dict } = useLanguage()
  const t = dict.errors

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusPage
      code={t.errorCode}
      title={t.errorTitle}
      body={t.errorBody}
      actions={
        <>
          <Button onClick={reset}>{t.tryAgain}</Button>
          <Link href="/" className={buttonClasses('link')}>
            {t.home}
          </Link>
        </>
      }
    />
  )
}
