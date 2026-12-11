import type { Locale } from '@/types'
import { intlLocale } from '../locale'
import { PLURAL_CATEGORIES, type Dict, type DictLeaf, type PluralForms, type TVars } from './types'

export type FlatDict = Map<string, DictLeaf>

const PLURAL_SET = new Set<string>(PLURAL_CATEGORIES)

export function isPluralLeaf(value: unknown): value is PluralForms {
  if (typeof value !== 'object' || value === null) return false
  const keys = Object.keys(value)
  return (
    keys.includes('other') &&
    typeof (value as PluralForms).other === 'string' &&
    keys.every((k) => PLURAL_SET.has(k))
  )
}

/** { a: { b: 'x' } } → Map { 'a.b' => 'x' } (plural objects stay whole) */
export function flattenDict(dict: Dict, prefix = '', out: FlatDict = new Map()): FlatDict {
  for (const [key, value] of Object.entries(dict)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string' || isPluralLeaf(value)) out.set(path, value)
    else flattenDict(value as Dict, path, out)
  }
  return out
}

/**
 * Admin localization overrides are keyed by dotted path ("nav.home"), and plural forms by
 * "path#category" ("common.results#other").
 */
export type Overrides = Record<string, string>

export interface Translator {
  (key: string, vars?: TVars): string
  locale: Locale
}

export function createTranslator(options: {
  locale: Locale
  primary: FlatDict
  fallback: FlatDict
  overrides?: Overrides
}): Translator {
  const { locale, primary, fallback, overrides } = options
  // Kinyarwanda has no CLDR plural rules; one/other like English is the safe default.
  const plurals = new Intl.PluralRules('en')
  const numbers = new Intl.NumberFormat(intlLocale(locale))

  const t = ((key: string, vars?: TVars) => {
    const override = overrides?.[key]
    const leaf = override ?? primary.get(key) ?? fallback.get(key)
    if (leaf === undefined) return key

    let template: string
    if (typeof leaf === 'string') {
      template = leaf
    } else {
      const count = Number(vars?.count ?? 0)
      const category = plurals.select(count) as keyof PluralForms
      template = overrides?.[`${key}#${category}`] ?? leaf[category] ?? leaf.other
    }
    return interpolate(template, vars, numbers)
  }) as Translator
  t.locale = locale
  return t
}

/** "{count}" is formatted with locale grouping; every other value is inserted as given. */
export function interpolate(template: string, vars: TVars | undefined, numbers: Intl.NumberFormat) {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name]
    if (value === undefined) return match
    if (name === 'count' && typeof value === 'number') return numbers.format(value)
    return String(value)
  })
}
