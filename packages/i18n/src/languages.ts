export interface LanguageDefinition {
  name: string
  hreflang: string
}

export const languages = {
  en: {
    name: 'English',
    hreflang: 'en'
  },
  zh: {
    name: '中文',
    hreflang: 'zh-CN'
  }
} as const satisfies Record<string, LanguageDefinition>

export type LanguageCode = keyof typeof languages

export const defaultLanguageCode: LanguageCode = 'en'

export const languageList = Object.entries(languages).map(([code, definition]) => ({
  value: code as LanguageCode,
  ...definition
}))

export const supportedLanguageCodes = languageList.map((language) => language.value)

export function normalizeLanguageCode(code: string | null | undefined): LanguageCode {
  if (!code) {
    return defaultLanguageCode
  }

  const normalizedInput = code.toLowerCase()
  const directMatch = supportedLanguageCodes.find(
    (languageCode) => languageCode.toLowerCase() === normalizedInput
  )
  if (directMatch) {
    return directMatch
  }

  const base = normalizedInput.split('-')[0] ?? ''
  const baseMatch = supportedLanguageCodes.find(
    (languageCode) => languageCode.split('-')[0]?.toLowerCase() === base
  )

  return baseMatch ?? defaultLanguageCode
}
