import { describe, expect, it } from 'vitest'
import { formatMoney, money, toMajor, toMinor, toRwfMinor } from './money'

const NBSP = String.fromCharCode(160)

describe('formatMoney', () => {
  it('formats RWF without decimals', () => {
    expect(formatMoney({ amountMinor: 32_500_000, currency: 'RWF' })).toBe(`RWF${NBSP}32,500,000`)
    expect(formatMoney({ amountMinor: 45_000, currency: 'RWF' })).toBe(`RWF${NBSP}45,000`)
  })

  it('gives the compact card style', () => {
    expect(formatMoney({ amountMinor: 32_500_000, currency: 'RWF' }, { compact: true })).toBe(
      `RWF${NBSP}32.5M`,
    )
    expect(formatMoney({ amountMinor: 9_000_000, currency: 'RWF' }, { compact: true })).toBe(
      `RWF${NBSP}9M`,
    )
    expect(formatMoney({ amountMinor: 125_000_000, currency: 'RWF' }, { compact: true })).toBe(
      `RWF${NBSP}125M`,
    )
    expect(formatMoney({ amountMinor: 45_000, currency: 'RWF' }, { compact: true })).toBe(
      `RWF${NBSP}45K`,
    )
    expect(formatMoney({ amountMinor: 850, currency: 'RWF' }, { compact: true })).toBe(
      `RWF${NBSP}850`,
    )
  })

  it('formats USD with cents only when there are some', () => {
    expect(formatMoney({ amountMinor: 2_490_000, currency: 'USD' })).toBe('$24,900')
    expect(formatMoney({ amountMinor: 2_490_050, currency: 'USD' })).toBe('$24,900.50')
    expect(formatMoney({ amountMinor: 2_490_000, currency: 'USD' }, { compact: true })).toBe(
      '$24.9K',
    )
  })
})

describe('minor units', () => {
  it('converts without floats leaking into storage', () => {
    expect(toMinor(24_900.5, 'USD')).toBe(2_490_050)
    expect(toMinor(32_500_000, 'RWF')).toBe(32_500_000)
    expect(toMinor(0.1 + 0.2, 'USD')).toBe(30)
    expect(toMajor({ amountMinor: 2_490_050, currency: 'USD' })).toBe(24_900.5)
    expect(money(10, 'USD')).toEqual({ amountMinor: 1000, currency: 'USD' })
  })

  it('compares USD in RWF with the demo rate', () => {
    expect(toRwfMinor({ amountMinor: 2_000_000, currency: 'USD' }, 1450)).toBe(29_000_000)
    expect(toRwfMinor({ amountMinor: 500, currency: 'RWF' }, 1450)).toBe(500)
  })
})
