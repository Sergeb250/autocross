import { describe, expect, it } from 'vitest'
import {
  carFilterChips,
  carSearchString,
  countCarFilters,
  normalizeCarSearch,
  parseCarSearch,
  parsePartSearch,
  partSearchString,
  patchCarSearch,
  removeCarFilter,
  resetCarFilters,
  serializeCarSearch,
} from './search-params'

describe('car URL state', () => {
  it('parses, drops invalid values and defaults, and round-trips', () => {
    const state = parseCarSearch(
      '?make=toyota&model=rav4&ymin=2018&pmax=30000000&fuel=diesel,steam,petrol&sort=newest&view=grid&page=1&verified=1&cur=RWF',
    )
    expect(state).toEqual({
      make: 'toyota',
      model: 'rav4',
      yearMin: 2018,
      priceMax: 30_000_000,
      fuel: ['petrol', 'diesel'],
      verifiedOnly: true,
    })
    expect(parseCarSearch(serializeCarSearch(state))).toEqual(state)
    expect(carSearchString(state)).toBe('?make=toyota&model=rav4&pmax=30000000&ymin=2018&fuel=petrol,diesel&verified=1')
  })

  it('orders swapped ranges and keeps USD cents', () => {
    expect(parseCarSearch('ymin=2022&ymax=2015&pmin=12.5&cur=USD')).toEqual({
      yearMin: 2015,
      yearMax: 2022,
      priceMin: 12.5,
      currency: 'USD',
    })
    expect(normalizeCarSearch({ page: 0, pageSize: 24, sort: 'price_asc' })).toEqual({ sort: 'price_asc' })
  })

  it('resets the page on filter changes and keeps sort and view on reset', () => {
    const state = parseCarSearch('make=toyota&page=3&sort=price_asc&view=list&q=rav4')
    expect(patchCarSearch(state, { fuel: ['diesel'] }).page).toBeUndefined()
    expect(resetCarFilters(state)).toEqual({ q: 'rav4', sort: 'price_asc', view: 'list' })
    expect(resetCarFilters(state, { keepQuery: false })).toEqual({ sort: 'price_asc', view: 'list' })
  })

  it('builds removable filter chips', () => {
    const state = parseCarSearch('q=prado&make=toyota&fuel=diesel,petrol&ymin=2018')
    const chips = carFilterChips(state, { make: () => 'Toyota' })
    expect(chips.map((c) => c.key)).toEqual(['q', 'make', 'year', 'fuel', 'fuel'])
    expect(countCarFilters(state)).toBeGreaterThanOrEqual(4)
    expect(removeCarFilter(state, { key: 'fuel', value: 'diesel' }).fuel).toEqual(['petrol'])
  })
})

describe('part URL state', () => {
  it('round-trips the vehicle selection and flags', () => {
    const state = parsePartSearch('cat=brakes&vmake=make-toyota&vmodel=toyota-rav4-xa50&vyear=2019&univ=1&brand=Bosch')
    expect(state).toMatchObject({
      category: 'brakes',
      brand: ['Bosch'],
      vehicle: { makeId: 'make-toyota', modelId: 'toyota-rav4-xa50', year: 2019 },
      includeUniversal: true,
    })
    expect(parsePartSearch(partSearchString(state))).toEqual(state)
  })

  it('drops an engine without a model', () => {
    expect(parsePartSearch('vvariant=var-1').vehicle).toBeUndefined()
  })
})
