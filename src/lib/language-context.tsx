'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { SupportedLanguage, LANGUAGES, TRANSLATIONS, LanguageMeta } from './translations';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, fallback?: string) => string;
  currentLanguageMeta: LanguageMeta;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key,
  currentLanguageMeta: LANGUAGES.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dhanvantari_lang') as SupportedLanguage;
      if (saved && LANGUAGES[saved]) {
        setLanguageState(saved);
        document.documentElement.setAttribute('lang', saved);
      }
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('dhanvantari_lang', lang);
      document.documentElement.setAttribute('lang', lang);
    }
  };

  const t = (key: string, fallback?: string): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    // 1. Direct translation key lookup
    if (dict && dict[key]) {
      return dict[key];
    }

    // 2. Phrase or fallback reverse lookup for non-English languages
    if (language !== 'en') {
      const normalizedKey = key.trim().toLowerCase();
      // Look up key in English entries to find key ID
      const enEntries = Object.entries(TRANSLATIONS.en);
      const matchedEntry = enEntries.find(
        ([_, v]) => v.trim().toLowerCase() === normalizedKey
      );
      if (matchedEntry && dict && dict[matchedEntry[0]]) {
        return dict[matchedEntry[0]];
      }

      if (fallback) {
        const normalizedFallback = fallback.trim().toLowerCase();
        const matchedFallback = enEntries.find(
          ([_, v]) => v.trim().toLowerCase() === normalizedFallback
        );
        if (matchedFallback && dict && dict[matchedFallback[0]]) {
          return dict[matchedFallback[0]];
        }
      }
    }

    // 3. Fall back to English dictionary key
    if (TRANSLATIONS.en[key]) {
      return TRANSLATIONS.en[key];
    }
    return fallback !== undefined ? fallback : key;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentLanguageMeta: LANGUAGES[language] || LANGUAGES.en,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
