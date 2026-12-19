/** Stable database-style identifier. Slugs are only for URLs. */
export type ID = string

/** ISO 8601 timestamp in UTC, e.g. "2026-12-11T16:00:00.000Z". Displayed in Africa/Kigali. */
export type ISODateTime = string

/** Calendar date, "YYYY-MM-DD" (Kigali local date). */
export type ISODate = string

export type Locale = 'en' | 'rw'

export const CURRENCIES = ['RWF', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

/**
 * Money is always an integer amount in minor units plus an ISO currency.
 * RWF has 0 decimals (amountMinor = francs); USD has 2 (amountMinor = cents).
 * Never use floats for money.
 */
export interface Money {
  amountMinor: number
  currency: Currency
}

/** Seller-written content in one or both languages. The UI labels the original language when only one exists. */
export interface LocalizedText {
  en?: string
  rw?: string
}

export const ROLES = [
  'visitor',
  'buyer',
  'individual_seller',
  'dealer',
  'parts_shop',
  'moderator',
  'admin',
  'owner',
] as const
export type Role = (typeof ROLES)[number]

export type SellerRole = Extract<Role, 'individual_seller' | 'dealer' | 'parts_shop'>
export type StaffRole = Extract<Role, 'moderator' | 'admin' | 'owner'>

export type ListingType = 'car' | 'part'

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface OpeningHours {
  day: Weekday
  /** "08:00" local Kigali time */
  open: string
  /** "18:00" local Kigali time */
  close: string
}

export type ContactChannel = 'call' | 'whatsapp'
