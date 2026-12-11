import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAppStore } from '@/store/app-store'
import type { Locale } from '@/types'
import { getCachedFlat, getEnglishFlat, loadLocale, type TKey } from './registry'
import { createTranslator, type FlatDict } from './translate'
import type { TVars } from './types'

export type TFunction = (key: TKey, vars?: TVars) => string

interface I18nContextValue {
  /** the language the user chose */
  locale: Locale
  /** the language actually rendered (en while rw is still loading) */
  renderedLocale: Locale
  setLocale: (locale: Locale) => void
  t: TFunction
}

const I18nContext = createContext<I18nContextValue | null>(null)

/** Call before the first render so a persisted Kinyarwanda choice paints without a flash of English. */
export async function preloadLocale(locale: Locale): Promise<void> {
  await loadLocale(locale)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useAppStore((s) => s.locale)
  const setLocale = useAppStore((s) => s.setLocale)
  const overrides = useAppStore((s) => s.localizationOverrides[s.locale])
  const [loaded, setLoaded] = useState<Partial<Record<Locale, FlatDict>>>(() => ({
    en: getEnglishFlat(),
    rw: getCachedFlat('rw'),
  }))

  useEffect(() => {
    if (loaded[locale]) return
    let cancelled = false
    loadLocale(locale).then((flat) => {
      if (!cancelled) setLoaded((prev) => ({ ...prev, [locale]: flat }))
    })
    return () => {
      cancelled = true
    }
  }, [locale, loaded])

  const renderedLocale: Locale = loaded[locale] ? locale : 'en'

  useEffect(() => {
    document.documentElement.lang = renderedLocale
  }, [renderedLocale])

  const value = useMemo<I18nContextValue>(() => {
    const translator = createTranslator({
      locale: renderedLocale,
      primary: loaded[renderedLocale] ?? getEnglishFlat(),
      fallback: getEnglishFlat(),
      overrides: renderedLocale === locale ? overrides : undefined,
    })
    return { locale, renderedLocale, setLocale, t: translator as TFunction }
  }, [locale, renderedLocale, loaded, overrides, setLocale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}

/** const t = useT(); t('nav.home'); t('common.results', { count: 128 }) */
export function useT(): TFunction {
  return useI18n().t
}

export function useLocale(): Locale {
  return useI18n().renderedLocale
}
