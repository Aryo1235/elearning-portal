'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'

/**
 * Tombol ganti bahasa. Label menyebut bahasa tujuan, bukan bahasa saat ini.
 * `compact` untuk navigasi atas ("EN" / "ID"), versi penuh untuk menu ponsel dan login.
 */
export function LanguageToggle({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  const { dict, toggleLanguage } = useLanguage()
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={dict.common.switchLanguageLabel}
      lang={dict.common.switchLanguageLang}
      className={cn(
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-[12px] px-3 text-[15px] font-bold transition-colors duration-150',
        inverse ? 'text-inverse-ink hover:bg-inverse-surface' : 'border border-line bg-card text-ink hover:bg-surface',
      )}
    >
      {compact ? dict.common.switchLanguageShort : dict.common.switchLanguage}
    </button>
  )
}
