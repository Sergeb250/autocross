import type { Currency, Locale, Money } from '@/types'
import { intlLocale } from './locale'

/** non-breaking space keeps 'RWF' and the amount on one line */
const NBSP = String.fromCharCode(160)

/** RWF has 0 decimals, USD has 2. */
export const CURRENCY_DECIMALS: Record<Currency, number> = { RWF: 0, USD: 2 }

/** Major units (what a person types) → integer minor units. */
export function toMinor(major: number, currency: Currency): number {
  const factor = 10 ** CURRENCY_DECIMALS[currency]
  return Math.round(major * factor)
}

/** Integer minor units → major units (for display maths and filters only). */
export function toMajor(money: Money): number {
  return money.amountMinor / 10 ** CURRENCY_DECIMALS[money.currency]
}

export function money(major: number, currency: Currency): Money {
  return { amountMinor: toMinor(major, currency), currency }
}

/** Convert for comparison only (filters, sorting), using the demo exchange rate. Rounds to whole RWF. */
export function toRwfMinor(value: Money, fxRwfPerUsd: number): number {
  if (value.currency === 'RWF') return value.amountMinor
  // USD cents → RWF, integer maths: cents * rate / 100
  return Math.round((value.amountMinor * fxRwfPerUsd) / 100)
}

export interface FormatMoneyOptions {
  /** "RWF 32.5M" style for cards */
  compact?: boolean
  locale?: Locale
}

function groupNumber(value: number, locale: Locale, fractionDigits: number): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
    useGrouping: true,
  }).format(value)
}

function compactNumber(value: number, locale: Locale): string {
  const abs = Math.abs(value)
  const units: [number, string][] = [
    [1_000_000_000, 'B'],
    [1_000_000, 'M'],
    [1_000, 'K'],
  ]
  for (const [size, suffix] of units) {
    if (abs >= size) {
      // one decimal at most ("32.5M"), none for whole or 3-digit values ("9M", "125M")
      const scaled = Math.round((value / size) * 10) / 10
      const digits = Number.isInteger(scaled) || Math.abs(scaled) >= 100 ? 0 : 1
      const shown = digits === 0 ? Math.round(scaled) : scaled
      return `${new Intl.NumberFormat(intlLocale(locale), {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(shown)}${suffix}`
    }
  }
  return new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 0 }).format(value)
}

/**
 * formatMoney({ amountMinor: 32_500_000, currency: 'RWF' }) → "RWF 32,500,000"
 * formatMoney(..., { compact: true }) → "RWF 32.5M"
 * formatMoney({ amountMinor: 2_490_000, currency: 'USD' }) → "$24,900"
 * formatMoney({ amountMinor: 2_490_050, currency: 'USD' }) → "$24,900.50"
 */
export function formatMoney(value: Money, options: FormatMoneyOptions = {}): string {
  const locale = options.locale ?? 'en'
  const major = toMajor(value)
  if (value.currency === 'RWF') {
    const body = options.compact ? compactNumber(major, locale) : groupNumber(major, locale, 0)
    return `RWF${NBSP}${body}`
  }
  // USD: hide cents when they are zero
  const hasCents = value.amountMinor % 100 !== 0
  const body = options.compact
    ? compactNumber(major, locale)
    : groupNumber(major, locale, hasCents ? 2 : 0)
  return `$${body}`
}

/** Plain grouped number, e.g. 2494 → "2,494" (en) */
export function formatNumber(value: number, locale: Locale = 'en', fractionDigits = 0): string {
  return groupNumber(value, locale, fractionDigits)
}
