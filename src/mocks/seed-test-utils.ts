/** Helpers shared by the seed tests (not a test file). */
import { toRwfMinor } from '@/lib/money'
import type { CarListing, ID } from '@/types'
import { MODEL_SPECS } from './vehicles'

export const DAY = 86_400_000
export const FX = 1450

export function indexBy<T extends { id: ID }>(rows: T[]): Map<ID, T> {
  return new Map(rows.map((row) => [row.id, row]))
}

export function count<T>(rows: T[], predicate: (row: T) => boolean): number {
  return rows.filter(predicate).length
}

export function rwfOf(price: CarListing['price']): number {
  return toRwfMinor(price, FX)
}

/** The model spec of a car, from its variant id. */
export function modelOf(car: CarListing) {
  const spec = MODEL_SPECS.find((m) => car.variantId.startsWith(`var-${m.id}-`))
  if (!spec) throw new Error(`No model for ${car.variantId}`)
  return spec
}
