import React, { createContext, useState, useEffect } from 'react'
import en from '../i18n/en.json'
import hi from '../i18n/hi.json'
import es from '../i18n/es.json'

const translations = { en, hi, es }

export const LanguageContext = createContext()

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('moviehouse_lang') || 'en'
  })

  const setLanguage = (lang) => {
    setLanguageState(lang)
    localStorage.setItem('moviehouse_lang', lang)
  }

  // Helper: look up a dot-notation key like "nav.home"
  const t = (key) => {
    const keys = key.split('.')
    let value = translations[language]
    for (const k of keys) {
      value = value?.[k]
    }
    // Fallback to English if not found in selected language
    if (value === undefined) {
      let fallback = translations.en
      for (const k of keys) {
        fallback = fallback?.[k]
      }
      return fallback ?? key
    }
    return value
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}
