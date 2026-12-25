import type { Resource } from 'i18next'
import { type LanguageCode, supportedLanguageCodes } from './languages'
import en from './locales/en.json'
import zh from './locales/zh.json'

export type TranslationDictionary = typeof en

const translationDictionaries: Record<LanguageCode, TranslationDictionary> = {
  en,
  zh
}

export const translationResources: Resource = Object.fromEntries(
  supportedLanguageCodes.map((code) => [
    code,
    {
      translation: translationDictionaries[code] ?? en
    }
  ])
)
