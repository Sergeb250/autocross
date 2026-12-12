import type { TKey } from '@/lib/i18n'
import type { ISODateTime, ListingStatus } from '@/types'
import { DAY } from './clock'

/**
 * Part stock labels (BRIEF §9 /parts):
 * - stock last updated more than `staleStockDays` ago → "Confirm availability with seller",
 *   which wins over "In stock", low stock and "Available to order";
 * - quantity 1–3 → "Only {count} left";
 * - quantity 0 on a published part → "Available to order";
 * - status out_of_stock (set by the seller) → "Out of stock".
 */

export const LOW_STOCK_THRESHOLD = 3

export type StockState = 'in_stock' | 'low_stock' | 'to_order' | 'confirm' | 'out_of_stock'
export type StockTone = 'success' | 'warning' | 'danger'

export interface StockInfo {
  state: StockState
  /** dictionary key for the label; low stock passes { count } */
  labelKey: TKey
  /** quantity, for "Only {count} left" */
  count: number
  tone: StockTone
  /** stock data older than the stale-stock threshold */
  stale: boolean
  updatedAt: ISODateTime
}

export interface StockOptions {
  /** admin setting, 7 by default */
  staleStockDays: number
  /** demo clock, ms */
  now: number
}

interface StockSubject {
  quantity: number
  stockUpdatedAt: ISODateTime
  status: ListingStatus
}

/** true when stockUpdatedAt is older than the threshold (or unreadable). */
export function isStockStale(stockUpdatedAt: ISODateTime, staleStockDays: number, now: number): boolean {
  const updated = Date.parse(stockUpdatedAt)
  if (Number.isNaN(updated)) return true
  return now - updated > staleStockDays * DAY
}

export function isLowStock(quantity: number): boolean {
  return quantity > 0 && quantity <= LOW_STOCK_THRESHOLD
}

/** The seller marked the part out of stock. */
export function isOutOfStock(part: Pick<StockSubject, 'status'>): boolean {
  return part.status === 'out_of_stock'
}

/** Published part with no units on hand: buyers can still order it through the seller. */
export function isToOrder(part: Pick<StockSubject, 'status' | 'quantity'>): boolean {
  return part.status !== 'out_of_stock' && part.quantity <= 0
}

export function stockState(part: StockSubject, options: StockOptions): StockState {
  if (isOutOfStock(part)) return 'out_of_stock'
  if (isStockStale(part.stockUpdatedAt, options.staleStockDays, options.now)) return 'confirm'
  if (part.quantity <= 0) return 'to_order'
  if (isLowStock(part.quantity)) return 'low_stock'
  return 'in_stock'
}

const LABELS: Record<StockState, { labelKey: TKey; tone: StockTone }> = {
  in_stock: { labelKey: 'stock.inStock', tone: 'success' },
  low_stock: { labelKey: 'stock.lowStock', tone: 'warning' },
  to_order: { labelKey: 'enums.availability.to_order', tone: 'warning' },
  confirm: { labelKey: 'stock.confirmAvailability', tone: 'warning' },
  out_of_stock: { labelKey: 'stock.outOfStock', tone: 'danger' },
}

/** Everything the StockLabel component needs: t(info.labelKey, { count: info.count }). */
export function stockInfo(part: StockSubject, options: StockOptions): StockInfo {
  const state = stockState(part, options)
  return {
    state,
    ...LABELS[state],
    count: Math.max(0, part.quantity),
    stale: isStockStale(part.stockUpdatedAt, options.staleStockDays, options.now),
    updatedAt: part.stockUpdatedAt,
  }
}
