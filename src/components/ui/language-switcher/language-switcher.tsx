'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 text-primary hover:bg-primary/10 transition-colors rounded-full"
      title={language === 'en' ? 'Switch to Indonesian' : 'Ganti ke Bahasa Indonesia'}
    >
      <Globe className="h-4 w-4" />
      <span className="font-medium">
        {language === 'en' ? 'EN' : 'ID'}
      </span>
    </Button>
  );
}
