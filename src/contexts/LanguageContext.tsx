'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react'
import { en, Dictionary } from '@/lib/dictionaries/en'
import { id } from '@/lib/dictionaries/id'

export type Language = 'en' | 'id'

interface LanguageContextType {
  language: Language
  locale: string
  dict: Dictionary
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
}

const dictionaries: Record<Language, Dictionary> = { en, id }
const locales: Record<Language, string> = { en: 'en-GB', id: 'id-ID' }

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

/** Mengganti penanda {nama} di teks kamus dengan nilainya. */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Bahasa utama Indonesia (DESIGN.md bagian 9); pilihan pengguna disimpan di localStorage.
  const [language, setLanguageState] = useState<Language>('id')

  useEffect(() => {
    const saved = localStorage.getItem('language')
    if (saved === 'en') {
      // Sinkronisasi dengan penyimpanan browser setelah hydration; tidak bisa dibaca saat render di server.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguageState('en')
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    // Metadata di layout.tsx ditulis di server dalam bahasa Indonesia; di browser ikut bahasa aktif.
    const meta = dictionaries[language].meta
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [language])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('language', lang)
  }, [])

  const value = useMemo<LanguageContextType>(
    () => ({
      language,
      locale: locales[language],
      dict: dictionaries[language],
      setLanguage,
      toggleLanguage: () => setLanguage(language === 'en' ? 'id' : 'en'),
    }),
    [language, setLanguage],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
