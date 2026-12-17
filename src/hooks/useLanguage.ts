'use client'

import { useContext } from 'react'
import { LanguageContext } from '@/components/LanguageProvider'

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

export function useLanguageTexts(languageCode: string = 'en-US') {
  const [texts, setTexts] = useState<Map<string, string>>(new Map())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadTexts = async () => {
      setIsLoading(true)
      try {
        const languageTexts = await getLanguageTexts(languageCode)
        setTexts(languageTexts)
      } catch (error) {
        console.error('Error loading language texts:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadTexts()
  }, [languageCode])

  const getText = (key: LanguageKeyType): string => {
    return texts.get(key) || key
  }

  return { getText, isLoading, texts }
}
