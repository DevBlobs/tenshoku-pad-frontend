import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { loadFromLocalStorage, saveToLocalStorage } from '@/shared/lib/localStorage'
import en from './locales/en/en.json'
import ru from './locales/ru/ru.json'
import type { Language, TranslationData } from './types'

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  translations: TranslationData
}

const STORAGE_KEY = 'language'
const DEFAULT_LANGUAGE: Language = 'en'
const VALID_LANGUAGES: readonly Language[] = ['en', 'ru']

const messages: Record<Language, TranslationData> = { en, ru }

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

function isValidLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (VALID_LANGUAGES as readonly string[]).includes(value)
}

export function getCurrentTranslations(): TranslationData {
  const stored = loadFromLocalStorage<string | null>(STORAGE_KEY, null)
  const lang: Language = isValidLanguage(stored) ? stored : DEFAULT_LANGUAGE
  return messages[lang]
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = loadFromLocalStorage<string | null>(STORAGE_KEY, null)
    if (isValidLanguage(stored)) return stored
    return DEFAULT_LANGUAGE
  })

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    saveToLocalStorage(STORAGE_KEY, lang)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const translations = messages[language]

  return (
    <LanguageContext.Provider value={{ language, setLanguage, translations }}>
      {children}
    </LanguageContext.Provider>
  )
}
