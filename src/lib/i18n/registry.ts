import { accountEn } from '@/features/account/i18n/en'
import { adminEn } from '@/features/admin/i18n/en'
import { dashboardEn } from '@/features/dashboard/i18n/en'
import { discoveryEn } from '@/features/discovery/i18n/en'
import { partsEn } from '@/features/parts/i18n/en'
import { sellEn } from '@/features/sell/i18n/en'
import type { Locale } from '@/types'
import { coreEn } from './core/en'
import { filtersEn } from './namespaces/filters/en'
import { listingEn } from './namespaces/listing/en'
import { pagesEn } from './namespaces/pages/en'
import { shellEn } from './namespaces/shell/en'
import { uiEn } from './namespaces/ui/en'
import { flattenDict, type FlatDict } from './translate'
import type { DictKeys, Translation } from './types'

/**
 * The merged English dictionary: core + lead namespaces + one namespace per feature workstream.
 * Each workstream edits only src/features/<name>/i18n/{en,rw}.ts, so parallel work never collides.
 */
export const enDict = {
  ...coreEn,
  shell: shellEn,
  listing: listingEn,
  filters: filtersEn,
  pages: pagesEn,
  ui: uiEn,
  discovery: discoveryEn,
  parts: partsEn,
  account: accountEn,
  sell: sellEn,
  dashboard: dashboardEn,
  admin: adminEn,
}

export type AppDict = typeof enDict
export type AppTranslation = Translation<AppDict>
/** Every valid translation key, e.g. "nav.home" | "discovery.meta.cars" */
export type TKey = DictKeys<AppDict>

let enFlat: FlatDict | null = null
const flatCache = new Map<Locale, FlatDict>()

export function getEnglishFlat(): FlatDict {
  if (!enFlat) {
    enFlat = flattenDict(enDict)
    flatCache.set('en', enFlat)
  }
  return enFlat
}

export function getCachedFlat(locale: Locale): FlatDict | undefined {
  if (locale === 'en') return getEnglishFlat()
  return flatCache.get(locale)
}

/** English ships in the main bundle; Kinyarwanda is loaded on demand (and preloaded before first render). */
export async function loadLocale(locale: Locale): Promise<FlatDict> {
  const cached = getCachedFlat(locale)
  if (cached) return cached
  const { rwDict } = await import('./rw-bundle')
  const flat = flattenDict(rwDict)
  flatCache.set(locale, flat)
  return flat
}

/** For the admin Localization screen: every key with its English and Kinyarwanda text. */
export async function loadAllTranslations(): Promise<{ en: AppDict; rw: AppTranslation }> {
  const { rwDict } = await import('./rw-bundle')
  return { en: enDict, rw: rwDict }
}
