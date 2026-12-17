'use client'

import { createContext, useState, useEffect, ReactNode } from 'react'
import { LanguageKeyType, getAllLanguageTexts } from '@/lib/languageService'

interface LanguageContextType {
  currentLanguage: string
  setLanguage: (languageCode: string) => void
  getText: (key: LanguageKeyType) => string
  isLoading: boolean
  availableLanguages: Array<{ code: string; name: string }>
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

interface LanguageProviderProps {
  children: ReactNode
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState('en-US')
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  
  // For now, only English is available. More languages can be added later
  const availableLanguages = [
    { code: 'en-US', name: 'English (US)' }
  ]

  useEffect(() => {
    // Load language from localStorage if available
    const savedLanguage = localStorage.getItem('rajpickles-language')
    if (savedLanguage && availableLanguages.some(lang => lang.code === savedLanguage)) {
      setCurrentLanguage(savedLanguage)
    }
  }, [])

  useEffect(() => {
    const loadLanguageTexts = async () => {
      setIsLoading(true)
      try {
        const texts = await getAllLanguageTexts(currentLanguage)
        setTexts(texts)
      } catch (error) {
        console.error('Error loading language texts:', error)
        // Fallback to empty object
        setTexts({})
      } finally {
        setIsLoading(false)
      }
    }

    loadLanguageTexts()
  }, [currentLanguage])

  const setLanguage = (languageCode: string) => {
    setCurrentLanguage(languageCode)
    localStorage.setItem('rajpickles-language', languageCode)
  }

  const getText = (key: LanguageKeyType): string => {
    const text = texts[key]
    return text || key
  }

  const contextValue: LanguageContextType = {
    currentLanguage,
    setLanguage,
    getText,
    isLoading,
    availableLanguages
  }

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  )
}
