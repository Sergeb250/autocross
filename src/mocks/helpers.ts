/**
 * Shared helpers for the seed modules: time, money, ids, phone numbers, VINs and plates.
 * Nothing here reads the real clock or Math.random; every value derives from DEMO_NOW and the
 * seeded PRNG so createSeed() returns the same dataset on every call.
 */
import { DEMO_NOW_MS } from '@/config/demo'
import type { Rng } from '@/lib/prng'
import type { ID, ISODateTime, ListingStatus, Money, StatusChange } from '@/types'

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

/** Fixed "now" of the seed: 11 Dec 2026, 18:00 in Kigali (16:00 UTC). */
export const NOW_MS = DEMO_NOW_MS
export const NOW_ISO: ISODateTime = new Date(NOW_MS).toISOString()
/** Model-year arithmetic uses the demo year, never the real one. */
export const DEMO_YEAR = 2026
/** Kigali is UTC+2 all year. */
export const KIGALI_OFFSET_MS = 2 * HOUR

export function isoAt(ms: number): ISODateTime {
  return new Date(ms).toISOString()
}

/** DEMO_NOW minus a number of days (fractions allowed), as ISO. */
export function daysAgoIso(days: number): ISODateTime {
  return isoAt(NOW_MS - Math.round(days * DAY))
}

export function daysAgoMs(days: number): number {
  return NOW_MS - Math.round(days * DAY)
}

/** A Kigali wall-clock time on a Kigali date, e.g. kigaliIso('2026-11-14', '10:30'). */
export function kigaliIso(date: string, time = '09:00'): ISODateTime {
  return isoAt(Date.parse(`${date}T${time}:00+02:00`))
}

/** Kigali calendar date ("YYYY-MM-DD") of an instant. */
export function kigaliDay(ms: number): string {
  return new Date(ms + KIGALI_OFFSET_MS).toISOString().slice(0, 10)
}

/** Kigali calendar date of "today" in the seed (11 Dec 2026). */
export const TODAY_KEY = kigaliDay(NOW_MS)

/** Kigali calendar date `offset` days before today. */
export function dayKeyAgo(offset: number): string {
  return kigaliDay(NOW_MS - offset * DAY)
}

export function addDays(iso: ISODateTime, days: number): ISODateTime {
  return isoAt(Date.parse(iso) + days * DAY)
}

export function rwf(amount: number): Money {
  return { amountMinor: Math.round(amount), currency: 'RWF' }
}

/** Whole US dollars to a Money value in cents. */
export function usd(dollars: number): Money {
  return { amountMinor: Math.round(dollars * 100), currency: 'USD' }
}

export function pad(value: number, width: number): string {
  return String(value).padStart(width, '0')
}

/** Rounds like a real classified ad: coarser steps for dearer vehicles. */
export function roundAdPrice(rwfAmount: number): number {
  const step =
    rwfAmount < 12_000_000
      ? 100_000
      : rwfAmount < 30_000_000
        ? 250_000
        : rwfAmount < 90_000_000
          ? 500_000
          : 1_000_000
  return Math.round(rwfAmount / step) * step
}

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step
}

/** Sort key helper for stable ordering by an ISO timestamp, newest first. */
export function byNewest<T>(get: (item: T) => string): (a: T, b: T) => number {
  return (a, b) => (get(a) < get(b) ? 1 : get(a) > get(b) ? -1 : 0)
}

/** First letters of the first two words: "Kacyiru Auto Studio" -> "KA". */
export function monogramOf(name: string): string {
  const words = name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w))
  const letters = words.length >= 2 ? words[0]![0]! + words[1]![0]! : name.slice(0, 2)
  return letters.toUpperCase()
}

// ---------------------------------------------------------------------------------------------
// phone numbers

const MOBILE_PREFIXES = ['78', '79', '72', '73'] as const

/** "+250" + 78/79/72/73 + 7 digits. `n` makes every number distinct and stable. */
export function phoneNumber(n: number): string {
  const prefix = MOBILE_PREFIXES[n % MOBILE_PREFIXES.length]!
  const digits = (1_000_000 + ((n * 7_919 + 3_141_592) % 9_000_000)) % 10_000_000
  return `+250${prefix}${pad(digits, 7)}`
}

// ---------------------------------------------------------------------------------------------
// VIN and plate

/** VINs never use I, O or Q. */
const VIN_CHARS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789'
const VIN_DIGITS_AND_LETTERS = VIN_CHARS.split('')

/** 10th character of a VIN encodes the model year (2010 = A ... 2026 = T). */
const VIN_YEAR_CODES = 'ABCDEFGHJKLMNPRSTVWXY'

export function vinYearCode(year: number): string {
  const index = (year - 2010) % VIN_YEAR_CODES.length
  return VIN_YEAR_CODES[index < 0 ? 0 : index]!
}

/** 17 characters, no I/O/Q: WMI (3) + descriptor (5) + check digit + year code + plant + serial (6). */
export function makeVin(rng: Rng, wmi: string, year: number): string {
  const pick = () => rng.pick(VIN_DIGITS_AND_LETTERS)
  const descriptor = Array.from({ length: 5 }, pick).join('')
  const check = rng.bool(0.1) ? 'X' : String(rng.int(0, 9))
  const plant = rng.pick('ABCDEFGHJKLMNPRSTUVWXYZ'.split(''))
  const serial = Array.from({ length: 6 }, () => String(rng.int(0, 9))).join('')
  return `${wmi}${descriptor}${check}${vinYearCode(year)}${plant}${serial}`
}

const PLATE_PREFIXES = ['RAA', 'RAB', 'RAC', 'RAD', 'RAE', 'RAF', 'RAG', 'RAH'] as const
const PLATE_LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ'.split('')

/** Rwandan private plate style: "RAD 123 A". */
export function makePlate(rng: Rng): string {
  return `${rng.pick(PLATE_PREFIXES)} ${rng.int(100, 999)} ${rng.pick(PLATE_LETTERS)}`
}

// ---------------------------------------------------------------------------------------------
// ids

export function listingId(kind: 'car' | 'part', ref: string): ID {
  return `${kind}-${ref.toLowerCase()}`
}

/** Seeded weighted shuffle-free pick of `n` distinct items. */
export function takeDistinct<T>(rng: Rng, items: readonly T[], n: number): T[] {
  return rng.sample(items, n)
}

// ---------------------------------------------------------------------------------------------
// status history and barcodes

/** One StatusChange row; `atMs` is an absolute instant. */
export function change(
  from: ListingStatus | null,
  to: ListingStatus,
  byUserId: ID | 'system',
  atMs: number,
  reason?: string,
): StatusChange {
  const row: StatusChange = { from, to, byUserId, at: isoAt(atMs) }
  if (reason) row.reason = reason
  return row
}

/** EAN-13 with a valid check digit, from a 12-digit body. */
export function ean13(body12: string): string {
  let sum = 0
  for (let i = 0; i < 12; i++) sum += Number(body12[i]) * (i % 2 === 0 ? 1 : 3)
  return `${body12}${(10 - (sum % 10)) % 10}`
}
