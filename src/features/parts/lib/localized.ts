import { useLocale, useT } from '@/lib/i18n'
import type { Locale, LocalizedText } from '@/types'

/** Country name from an ISO code in the interface language (English when rw has no data). */
export function countryName(code: string, locale: Locale): string {
  try {
    const names = new Intl.DisplayNames([locale === 'rw' ? 'rw' : 'en', 'en'], { type: 'region' })
    return names.of(code) ?? code
  } catch {
    return code
  }
}

/** Seller text in the interface language, or the other language with "Written in …". */
export function useLocalizedText(text: LocalizedText | undefined): {
  text: string
  note?: string
} | null {
  const t = useT()
  const locale = useLocale()
  if (!text) return null
  const own = text[locale]?.trim()
  if (own) return { text: own }
  const other: Locale = locale === 'en' ? 'rw' : 'en'
  const fallback = text[other]?.trim()
  if (!fallback) return null
  return {
    text: fallback,
    note: t('common.originalLanguage', {
      language: other === 'en' ? t('common.english') : t('common.kinyarwanda'),
    }),
  }
}
