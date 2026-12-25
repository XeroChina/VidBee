import { type LanguageCode, normalizeLanguageCode } from '@vidbee/i18n/languages'

const VIDBEE_ORIGIN = import.meta.env.DEV
  ? import.meta.env.VITE_VIDBEE_HOME_URL || 'http://localhost:4321'
  : 'https://vidbee.org'

const WEBSITE_LOCALE_PREFIXES: Record<LanguageCode, string> = {
  en: '',
  zh: 'zh'
}

/**
 * Build a website URL that follows the current desktop language.
 * Development opens the local home app. Production uses vidbee.org.
 * Languages unavailable on the website fall back to the unprefixed English route.
 * @param pathname - Website pathname, with or without a leading slash
 * @param language - Current desktop language code
 * @returns Localized absolute website URL
 */
export function buildLocalizedVidBeeUrl(pathname: string, language: string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  const localePrefix = WEBSITE_LOCALE_PREFIXES[normalizeLanguageCode(language)]
  const localizedPath = localePrefix ? `/${localePrefix}${normalizedPath}` : normalizedPath
  return new URL(localizedPath, VIDBEE_ORIGIN).toString()
}

/**
 * Build the localized VidBee pricing URL tagged for Desktop checkout return.
 * @param language - Current desktop language code
 * @param accountId - Signed-in desktop account ID to bind checkout, when known
 * @returns Localized pricing URL with desktop return and UTM parameters
 */
export function buildDesktopPricingUrl(language: string, accountId?: string | null): string {
  const url = new URL(buildLocalizedVidBeeUrl('/pricing/', language))
  url.searchParams.set('from', 'desktop')
  if (accountId?.trim()) {
    url.searchParams.set('account', accountId.trim())
  }
  return withDesktopUtm(url.toString())
}

/**
 * Return the URL unchanged (UTM tracking disabled in this custom build).
 * @param url - Target URL
 * @returns Original URL
 */
export function withDesktopCampaignUtm(url: string): string {
  return url
}

/**
 * Return the URL unchanged (UTM tracking disabled in this custom build).
 * @param url - Target URL
 * @returns Original URL
 */
export function withDesktopUtm(url: string): string {
  return url
}
