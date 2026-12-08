'use client'

import { SessionProvider } from "next-auth/react"
import { ReactNode } from "react"
import { LanguageProvider } from "@/contexts/LanguageContext"

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <LanguageProvider>
      <SessionProvider>
        {children}
      </SessionProvider>
    </LanguageProvider>
  )
}