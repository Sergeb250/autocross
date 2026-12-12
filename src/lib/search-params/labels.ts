import { coreEn } from '@/lib/i18n/core/en'
import type { Currency } from '@/types'
import { formatMoney, formatNumber, money } from '../money'
import { normalizeCarSearch } from './cars'
import type { SearchNames } from './chips'
import type { CarUrlState, PartUrlState } from './clean'
import { normalizePartSearch } from './parts'

// ---------------------------------------------------------------------------------------------
// saved-search labels

const MAX_LABEL_PARTS = 4
const MAX_LABEL_LENGTH = 80

function compactPrice(amount: number, currency: Currency): string {
  return formatMoney(money(amount, currency), { compact: true })
}

function priceLabel(min: number | undefined, max: number | undefined, currency: Currency): string | null {
  if (min !== undefined && max !== undefined) {
    return `${compactPrice(min, currency)}–${compactPrice(max, currency).replace(/^RWF\s|^\$/, '')}`
  }
  if (max !== undefined) return `under ${compactPrice(max, currency)}`
  if (min !== undefined) return `over ${compactPrice(min, currency)}`
  return null
}

function yearLabel(min: number | undefined, max: number | undefined): string | null {
  if (min !== undefined && max !== undefined) return min === max ? String(min) : `${min}–${max}`
  if (min !== undefined) return `${min}+`
  if (max !== undefined) return `up to ${max}`
  return null
}

function joinLabel(parts: (string | null | undefined)[], fallback: string): string {
  const label = parts
    .filter((p): p is string => Boolean(p && p.trim()))
    .slice(0, MAX_LABEL_PARTS)
    .join(' · ')
  if (!label) return fallback
  return label.length > MAX_LABEL_LENGTH ? `${label.slice(0, MAX_LABEL_LENGTH - 1).trimEnd()}…` : label
}

/**
 * Automatic saved-search label (English), e.g. "Toyota RAV4 · 2018+ · under RWF 30M".
 * The UI may pass its own (translated) label to savedSearches.create instead.
 */
export function describeCarSearch(state: CarUrlState, names: SearchNames = {}): string {
  const s = normalizeCarSearch(state)
  const vehicle = [
    s.make ? (names.make?.(s.make) ?? s.make) : null,
    s.model ? (names.model?.(s.model) ?? s.model) : null,
    s.variant ? (names.variant?.(s.variant) ?? null) : null,
  ]
    .filter(Boolean)
    .join(' ')
  const labels = coreEn.enums
  return joinLabel(
    [
      vehicle || (s.q ? `“${s.q}”` : null),
      s.condition ? labels.condition[s.condition] : null,
      yearLabel(s.yearMin, s.yearMax),
      priceLabel(s.priceMin, s.priceMax, s.currency ?? 'RWF'),
      s.mileageMax !== undefined ? `under ${formatNumber(s.mileageMax)} km` : null,
      s.fuel?.map((f) => labels.fuel[f]).join(' or '),
      s.body?.map((b) => labels.body[b]).join(' or '),
      s.transmission?.map((t) => labels.transmission[t]).join(' or '),
      s.drive?.map((d) => labels.drive[d]).join(' or '),
      s.district?.map((d) => names.district?.(d) ?? d).join(', '),
      s.verifiedOnly ? 'Verified sellers' : null,
    ],
    'All cars',
  )
}

/** Automatic saved-search label for parts, e.g. "Brakes · RAV4 2019 · Bosch". */
export function describePartSearch(state: PartUrlState, names: SearchNames = {}): string {
  const s = normalizePartSearch(state)
  const labels = coreEn.enums
  const vehicle =
    s.vehicle?.modelId && s.vehicle.year !== undefined ? (names.vehicle?.(s.vehicle) ?? null) : null
  return joinLabel(
    [
      s.subcategory
        ? (names.category?.(s.subcategory) ?? s.subcategory)
        : s.category
          ? (names.category?.(s.category) ?? s.category)
          : null,
      vehicle,
      s.q ? `“${s.q}”` : null,
      s.brand?.join(', '),
      priceLabel(s.priceMin, s.priceMax, s.currency ?? 'RWF'),
      s.condition?.map((c) => labels.partCondition[c]).join(' or '),
      s.origin?.map((o) => labels.partOrigin[o]).join(' or '),
      s.availability?.map((a) => labels.availability[a]).join(' or '),
      s.district?.map((d) => names.district?.(d) ?? d).join(', '),
    ],
    'All spare parts',
  )
}
