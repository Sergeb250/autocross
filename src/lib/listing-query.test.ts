import { describe, expect, it } from 'vitest'
import { createFixtureSeed } from '@/services/testing/fixture-seed'
import type { CarListing } from '@/types'
import { indexCatalogue } from './catalogue'
import {
  buildPriceHistogram,
  filterCars,
  paginate,
  searchCars,
  searchParts,
  sortCars,
  type ListingQueryContext,
} from './listing-query'

const seed = createFixtureSeed()
const ctx: ListingQueryContext = {
  catalogue: indexCatalogue(seed),
  locationById: new Map(seed.locations.map((l) => [l.id, l])),
  businessById: new Map(seed.businesses.map((b) => [b.id, b])),
  userById: new Map(seed.users.map((u) => [u.id, u])),
  categoryById: new Map(seed.partCategories.map((c) => [c.id, c])),
  fxRwfPerUsd: 1450,
  staleStockDays: 7,
  now: Date.parse('2026-12-11T16:00:00Z'),
}
const ids = (list: readonly { id: string }[]) => list.map((item) => item.id)

describe('pagination', () => {
  it('slices pages of 24 by default and clamps out-of-range pages and sizes', () => {
    const items = Array.from({ length: 50 }, (_, i) => i)
    expect(paginate(items).meta).toEqual({ page: 1, pageSize: 24, total: 50 })
    expect(paginate(items, 3).data).toEqual([48, 49])
    expect(paginate(items, 99).meta.page).toBe(3)
    expect(paginate(items, 1, 500).meta.pageSize).toBe(60)
    expect(paginate([], 4).meta).toEqual({ page: 1, pageSize: 24, total: 0 })
  })
})

describe('car filtering and sorting', () => {
  it('only returns published cars', () => {
    expect(ids(filterCars(seed.cars, {}, ctx))).toEqual(['car-1', 'car-2', 'car-3', 'car-4', 'car-8'])
  })

  it('combines filters', () => {
    expect(ids(filterCars(seed.cars, { body: ['suv'], drive: ['4x4'] }, ctx))).toEqual(['car-4'])
    expect(ids(filterCars(seed.cars, { colour: ['grey'] }, ctx))).toEqual(['car-2', 'car-8'])
    expect(ids(filterCars(seed.cars, { negotiableOnly: true }, ctx))).toEqual(['car-2'])
    expect(ids(filterCars(seed.cars, { featuredOnly: true }, ctx))).toEqual(['car-1'])
    expect(ids(filterCars(seed.cars, { engineMin: 2700 }, ctx))).toEqual(['car-3', 'car-4'])
    expect(ids(filterCars(seed.cars, { sellerId: 'biz-kacyiru-auto-studio' }, ctx))).toEqual([
      'car-1',
      'car-3',
      'car-8',
    ])
  })

  it('sorts across currencies and breaks ties by newest', () => {
    const published = filterCars(seed.cars, {}, ctx)
    expect(ids(sortCars(published, 'price_desc', ctx))).toEqual(['car-4', 'car-3', 'car-8', 'car-1', 'car-2'])
    const twins: CarListing[] = [
      { ...published[0]!, id: 'a', publishedAt: '2026-12-01T00:00:00Z' },
      { ...published[0]!, id: 'b', publishedAt: '2026-12-05T00:00:00Z' },
    ]
    expect(ids(sortCars(twins, 'price_asc', ctx))).toEqual(['b', 'a'])
  })

  it('searches and paginates', () => {
    const page = searchCars(seed.cars, { make: 'toyota', pageSize: 2, page: 2 }, ctx)
    expect(page.meta).toEqual({ page: 2, pageSize: 2, total: 5 })
  })
})

describe('part search', () => {
  it('matches OEM and alternate numbers and filters by category', () => {
    const result = searchParts(seed.parts, { q: '04465-42180' }, ctx)
    // both carry 04465-42180 exactly (part-2 as an alternate number); the newer one comes first
    expect(ids(result.data)).toEqual(['part-2', 'part-1'])
    expect(ids(searchParts(seed.parts, { q: '04465-0R010' }, ctx).data)).toEqual(['part-1'])
    expect(searchParts(seed.parts, { category: 'filters' }, ctx).meta.total).toBe(1)
    expect(searchParts(seed.parts, { subcategory: 'brake-pads' }, ctx).meta.total).toBe(3)
  })

  it('price_asc sorts the cheapest first', () => {
    expect(ids(searchParts(seed.parts, { sort: 'price_asc' }, ctx).data)).toEqual([
      'part-4',
      'part-3',
      'part-2',
      'part-1',
      'part-5',
    ])
  })
})

describe('price histogram', () => {
  it('bins every value between nice bounds', () => {
    const histogram = buildPriceHistogram([21_000_000, 29_500_000, 45_000_000], 'RWF', 4)
    expect(histogram.min).toBeLessThanOrEqual(21_000_000)
    expect(histogram.max).toBeGreaterThanOrEqual(45_000_000)
    expect(histogram.bins.reduce((sum, bin) => sum + bin.count, 0)).toBe(3)
    expect(buildPriceHistogram([], 'USD').bins).toEqual([])
  })
})
