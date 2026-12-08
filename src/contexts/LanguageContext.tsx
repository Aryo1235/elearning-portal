'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { en, Dictionary } from '@/lib/dictionaries/en';
import { id } from '@/lib/dictionaries/id';

type Language = 'en' | 'id';

interface LanguageContextType {
  language: Language;
  dict: Dictionary;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const dictionaries = {
  en,
  id,
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load saved language from local storage on mount
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'id')) {
      setLanguageState(savedLanguage);
    }
    setIsLoaded(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'id' : 'en';
    setLanguage(newLang);
  };

  // Prevent hydration mismatch by rendering children only after loading (optional)
  // Or just render with default 'en' and update. 
  // For simplicity and SEO, we render immediately. 
  // However, for consistency, we might see a flicker if we don't handle it.
  // We'll return the provider with current state.

  const value = {
    language,
    dict: dictionaries[language],
    setLanguage,
    toggleLanguage,
  };

  if (!isLoaded) {
    // Optional: Render a loader or nothing to prevent hydration mismatch if strict
    // But often acceptable to render default 'en' first.
    // For "child-friendly", let's just return children with default to avoid blank screen.
    // Ideally we use a cookie for server-side but for now client-side context is fine.
    return (
      <LanguageContext.Provider value={{
        language: 'en',
        dict: dictionaries['en'],
        setLanguage: () => {},
        toggleLanguage: () => {},
      }}>
        {children}
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
