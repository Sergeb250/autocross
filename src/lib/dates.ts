import type { ISODate, Locale } from '@/types'
import { DAY } from './clock'
import { intlLocale, TIME_ZONE } from './locale'

/** Africa/Kigali is UTC+2 all year (no daylight saving). */
const KIGALI_OFFSET_MS = 2 * 60 * 60 * 1000

function toDate(value: string | number | Date): Date {
  return value instanceof Date ? value : new Date(value)
}

/** Kigali calendar date of an instant, "YYYY-MM-DD". */
export function kigaliDateKey(value: string | number | Date): ISODate {
  return new Date(toDate(value).getTime() + KIGALI_OFFSET_MS).toISOString().slice(0, 10)
}

/** Hour of day (0–23) in Kigali. */
export function kigaliHour(value: string | number | Date): number {
  return new Date(toDate(value).getTime() + KIGALI_OFFSET_MS).getUTCHours()
}

/** "11 Dec 2026" */
export function formatDate(value: string | number | Date, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(toDate(value))
}

/** "11 December 2026" */
export function formatDateLong(value: string | number | Date, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(toDate(value))
}

/** "Dec 2026" */
export function formatMonthYear(value: string | number | Date, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(toDate(value))
}

/** "18:04" (24-hour, Kigali) */
export function formatTime(value: string | number | Date, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TIME_ZONE,
  }).format(toDate(value))
}

/** "11 Dec 2026, 18:04" */
export function formatDateTime(value: string | number | Date, locale: Locale = 'en'): string {
  return `${formatDate(value, locale)}, ${formatTime(value, locale)}`
}

/** "11 Dec" (chart axes) */
export function formatDayMonth(value: string | number | Date, locale: Locale = 'en'): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    timeZone: TIME_ZONE,
  }).format(toDate(value))
}

export type RelativeUnit = 'just_now' | 'minutes' | 'hours' | 'yesterday' | 'days' | 'date'

/**
 * Splits an elapsed time into a unit the i18n layer can phrase ("5 min ago", "Yesterday").
 * Phrasing lives in the dictionaries so Kinyarwanda never falls back to English.
 */
export function relativeParts(
  value: string | number | Date,
  now: number,
): { unit: RelativeUnit; count: number } {
  const diff = now - toDate(value).getTime()
  if (diff < 60_000) return { unit: 'just_now', count: 0 }
  if (diff < 60 * 60_000) return { unit: 'minutes', count: Math.floor(diff / 60_000) }
  if (diff < DAY && kigaliDateKey(value) === kigaliDateKey(now)) {
    return { unit: 'hours', count: Math.floor(diff / (60 * 60_000)) }
  }
  const days = Math.round(
    (Date.parse(kigaliDateKey(now)) - Date.parse(kigaliDateKey(value))) / DAY,
  )
  if (days <= 1) return { unit: 'yesterday', count: 1 }
  if (days < 30) return { unit: 'days', count: days }
  return { unit: 'date', count: days }
}

/** Whole days between two instants (b - a), by Kigali calendar dates. */
export function daysBetween(a: string | number | Date, b: string | number | Date): number {
  return Math.round((Date.parse(kigaliDateKey(b)) - Date.parse(kigaliDateKey(a))) / DAY)
}
