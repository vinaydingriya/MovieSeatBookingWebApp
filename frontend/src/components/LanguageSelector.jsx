import React, { useState, useRef, useEffect } from 'react'
import { GlobeIcon, ChevronDownIcon } from 'lucide-react'
import useTranslation from '../hooks/useTranslation'

const languages = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
]

const LanguageSelector = () => {
  const { language, setLanguage } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  const currentLang = languages.find((l) => l.code === language) || languages[0]

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (code) => {
    setLanguage(code)
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-gray-300/20 hover:bg-white/20 transition cursor-pointer backdrop-blur"
        aria-label="Select language"
      >
        <GlobeIcon className="w-4 h-4" />
        <span className="text-sm hidden sm:inline">{currentLang.flag}</span>
        <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-gray-900/95 backdrop-blur border border-gray-600/40 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2"
             style={{ animation: 'fadeSlideIn 0.18s ease-out' }}>
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              className={`flex items-center gap-2.5 w-full px-4 py-2 text-sm transition cursor-pointer hover:bg-white/10 ${
                language === lang.code ? 'text-[var(--color-primary)] font-semibold' : 'text-gray-200'
              }`}
            >
              <span className="text-base">{lang.flag}</span>
              <span>{lang.label}</span>
              {language === lang.code && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" />
              )}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

export default LanguageSelector
