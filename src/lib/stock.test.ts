import { describe, expect, it } from 'vitest'
import { DAY } from './clock'
import { isStockStale, stockInfo, stockState } from './stock'

const now = Date.parse('2026-12-11T16:00:00Z')
const ago = (days: number) => new Date(now - days * DAY).toISOString()
const options = { staleStockDays: 7, now }

describe('stale-stock rule', () => {
  it('is stale only when older than the threshold', () => {
    expect(isStockStale(ago(7), 7, now)).toBe(false)
    expect(isStockStale(ago(7.01), 7, now)).toBe(true)
    expect(isStockStale('not a date', 7, now)).toBe(true)
  })

  it('"Confirm availability" wins over in stock, low stock and to order', () => {
    expect(stockState({ quantity: 10, stockUpdatedAt: ago(8), status: 'published' }, options)).toBe(
      'confirm',
    )
    expect(stockState({ quantity: 2, stockUpdatedAt: ago(8), status: 'published' }, options)).toBe(
      'confirm',
    )
    expect(stockState({ quantity: 0, stockUpdatedAt: ago(8), status: 'published' }, options)).toBe(
      'confirm',
    )
  })

  it('follows the admin threshold', () => {
    const part = { quantity: 10, stockUpdatedAt: ago(10), status: 'published' as const }
    expect(stockState(part, { staleStockDays: 14, now })).toBe('in_stock')
    expect(stockState(part, { staleStockDays: 7, now })).toBe('confirm')
  })

  it('labels fresh stock', () => {
    expect(
      stockInfo({ quantity: 10, stockUpdatedAt: ago(1), status: 'published' }, options),
    ).toMatchObject({
      state: 'in_stock',
      labelKey: 'stock.inStock',
      tone: 'success',
      stale: false,
    })
    expect(
      stockInfo({ quantity: 3, stockUpdatedAt: ago(1), status: 'published' }, options),
    ).toMatchObject({
      state: 'low_stock',
      count: 3,
    })
    expect(stockState({ quantity: 0, stockUpdatedAt: ago(1), status: 'published' }, options)).toBe(
      'to_order',
    )
    expect(
      stockState({ quantity: 5, stockUpdatedAt: ago(30), status: 'out_of_stock' }, options),
    ).toBe('out_of_stock')
  })
})
