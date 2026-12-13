import { beforeEach, describe, expect, it } from 'vitest'
import * as cars from './cars'
import * as categories from './categories'
import * as locations from './locations'
import * as parts from './parts'
import * as search from './search'
import * as sellers from './sellers'
import { actAs, resetServices } from './testing/harness'
import * as vehicles from './vehicles'
import { ApiError } from './api'

beforeEach(() => {
  resetServices()
})

describe('cars.search', () => {
  it('lists published cars only, newest first, with the envelope meta', async () => {
    const result = await cars.search()
    expect(result.data.map((c) => c.id)).toEqual(['car-8', 'car-3', 'car-1', 'car-4', 'car-2'])
    expect(result.meta).toEqual({ page: 1, pageSize: 24, total: 5 })
  })

  it('filters by make, nameplate, year, fuel, district and seller type', async () => {
    expect((await cars.search({ make: 'toyota', model: 'rav4' })).data.map((c) => c.id)).toEqual([
      'car-8',
      'car-1',
      'car-2',
    ])
    expect((await cars.search({ model: 'rav4', yearMin: 2019 })).meta.total).toBe(2)
    expect((await cars.search({ fuel: ['diesel'] })).data.map((c) => c.id)).toEqual(['car-3', 'car-4'])
    expect((await cars.search({ district: ['musanze'] })).data.map((c) => c.id)).toEqual(['car-3'])
    expect((await cars.search({ sellerType: ['individual'] })).data.map((c) => c.id)).toEqual(['car-2'])
    expect((await cars.search({ verifiedOnly: true })).data.map((c) => c.id)).not.toContain('car-4')
  })

  it('compares RWF and USD prices through the demo exchange rate', async () => {
    // car-4 is USD 48,000 = RWF 69,600,000 at 1,450
    expect((await cars.search({ priceMin: 60_000_000 })).data.map((c) => c.id)).toEqual(['car-4'])
    expect((await cars.search({ priceMax: 50_000, currency: 'USD' })).meta.total).toBe(5)
    // USD 30,000 = RWF 43,500,000
    expect((await cars.search({ priceMax: 30_000, currency: 'USD' })).data.map((c) => c.id)).toEqual([
      'car-8',
      'car-1',
      'car-2',
    ])
  })

  it('sorts by price and mileage', async () => {
    expect((await cars.search({ sort: 'price_asc' })).data.map((c) => c.id)).toEqual([
      'car-2',
      'car-1',
      'car-8',
      'car-3',
      'car-4',
    ])
    expect((await cars.search({ sort: 'price_desc' })).data[0]!.id).toBe('car-4')
    expect((await cars.search({ sort: 'mileage_asc' })).data[0]!.id).toBe('car-8')
  })

  it('paginates and clamps a page past the end', async () => {
    const page2 = await cars.search({ pageSize: 2, page: 2 })
    expect(page2.data.map((c) => c.id)).toEqual(['car-1', 'car-4'])
    expect(page2.meta).toEqual({ page: 2, pageSize: 2, total: 5 })
    const past = await cars.search({ pageSize: 2, page: 9 })
    expect(past.meta.page).toBe(3)
    expect(past.data.map((c) => c.id)).toEqual(['car-2'])
  })

  it('understands search text like "rav 4 2019"', async () => {
    expect((await cars.search({ q: 'rav 4 2019' })).data.map((c) => c.id)).toEqual(['car-1'])
    expect((await cars.search({ q: 'hilux 2.8' })).data.map((c) => c.id)).toEqual(['car-3'])
    expect((await cars.search({ q: 'AX-1004' })).data.map((c) => c.id)).toEqual(['car-4'])
  })

  it('rejects malformed input with a validation error', async () => {
    await expect(cars.search({ fuel: ['steam' as never] })).rejects.toMatchObject({
      code: 'validation_error',
    })
  })

  it('counts, facets and builds a price histogram', async () => {
    expect((await cars.count({ make: 'toyota' })).data).toBe(5)
    const facets = (await cars.facets({ make: 'toyota', fuel: ['diesel'] })).data
    expect(facets.total).toBe(2)
    // the fuel facet ignores the fuel filter itself
    expect(facets.fuel.find((f) => f.value === 'petrol')?.count).toBe(3)
    const histogram = (await cars.priceHistogram({}, 'RWF')).data
    expect(histogram.bins.reduce((sum, bin) => sum + bin.count, 0)).toBe(5)
  })
})

describe('car privacy and visibility', () => {
  it('never sends VIN, plate, status history or moderation notes to the public', async () => {
    const list = await cars.search()
    for (const car of list.data) {
      expect(car).not.toHaveProperty('vinPrivate')
      expect(car).not.toHaveProperty('plateNumberPrivate')
      expect(car).not.toHaveProperty('statusHistory')
      expect(car).not.toHaveProperty('moderation')
    }
    const detail = (await cars.get('car-1')).data
    expect(detail.vinProvided).toBe(true)
    expect(detail.plateProvided).toBe(true)
    expect(detail).not.toHaveProperty('vinPrivate')
    expect(JSON.stringify(detail)).not.toContain('JTMBFREV10D012345')
    expect(JSON.stringify(detail)).not.toContain('RAD 123 A')
  })

  it('gives private fields to the owner, business team members and staff only', async () => {
    actAs('buyer')
    expect((await cars.get('car-1')).data.vinPrivate).toBeUndefined()
    actAs('dealer')
    expect((await cars.get('car-1')).data.vinPrivate).toBe('JTMBFREV10D012345')
    actAs('moderator')
    expect((await cars.get('car-1')).data.plateNumberPrivate).toBe('RAD 123 A')
    actAs('individual_seller')
    expect((await cars.get('car-2')).data.plateNumberPrivate).toBe('RAB 456 C')
    expect((await cars.get('car-1')).data.vinPrivate).toBeUndefined()
  })

  it('hides drafts and submitted cars from the public but not from their owner or staff', async () => {
    await expect(cars.get('car-5')).rejects.toBeInstanceOf(ApiError)
    await expect(cars.get('car-5')).rejects.toMatchObject({ code: 'not_found' })
    actAs('individual_seller')
    expect((await cars.get('car-5')).data.status).toBe('draft')
    actAs('admin')
    expect((await cars.get('car-6')).data.status).toBe('submitted')
  })

  it('opens sold cars by slug with their status', async () => {
    const sold = (await cars.byIds(['car-7'])).data[0]!
    expect(sold.status).toBe('sold')
    expect((await cars.get(sold.slug)).data.id).toBe('car-7')
  })

  it('hydrates labels, location, seller and sorted media', async () => {
    const car = (await cars.get('car-1')).data
    expect(car.vehicle.make.name).toBe('Toyota')
    expect(car.vehicle.model.generation).toBe('XA50')
    expect(car.location.displayName).toBe('Remera, Gasabo')
    expect(car.seller).toMatchObject({ kind: 'business', slug: 'kacyiru-auto-studio', verified: true })
    expect(car.seller).not.toHaveProperty('tin')
    expect(car.featured).toBe(true)
    expect(car.media.map((m) => m.id)).toEqual(['car-1-m1', 'car-1-m2'])
  })
})

describe('car collections', () => {
  it('featured, new arrivals, similar and also-available', async () => {
    expect((await cars.featured()).data.map((c) => c.id)).toEqual(['car-1'])
    expect((await cars.newArrivals({ limit: 2 })).data.map((c) => c.id)).toEqual(['car-8', 'car-3'])
    expect((await cars.newArrivals({ make: 'mercedes-benz' })).data).toEqual([])
    const similar = (await cars.similar('car-1')).data.map((c) => c.id)
    expect(similar.slice(0, 2)).toEqual(['car-8', 'car-2'])
    expect(similar).not.toContain('car-1')
    expect((await cars.alsoAvailable('car-1')).data.map((c) => c.id)).toEqual(['car-8'])
  })

  it('byIds keeps the requested order and skips hidden ids', async () => {
    expect((await cars.byIds(['car-2', 'car-5', 'car-1', 'nope'])).data.map((c) => c.id)).toEqual([
      'car-2',
      'car-1',
    ])
  })
})

describe('parts', () => {
  it('filters by vehicle on fitment records only and names the source', async () => {
    const vehicle = { makeId: 'make-toyota', modelId: 'toyota-rav4-xa50', year: 2019 }
    const result = await parts.search({ vehicle })
    // part-5 is called "RAV4 rear brake pads" but has no fitment record: never matched by name
    expect(result.data.map((p) => p.id).sort()).toEqual(['part-1', 'part-2'])
    const byId = new Map(result.data.map((p) => [p.id, p]))
    expect(byId.get('part-1')!.fit).toMatchObject({
      vehicleLabel: 'RAV4 2019',
      source: 'seller_provided',
      sourceKey: 'enums.fitmentSource.seller_provided',
      notes: 'Front axle only',
    })
    // the most trustworthy matching record wins
    expect(byId.get('part-2')!.fit?.source).toBe('manufacturer_catalogue')
  })

  it('includes universal-fit parts only when asked, without a fit badge', async () => {
    const vehicle = { modelId: 'toyota-rav4-xa50', year: 2019 }
    const result = await parts.search({ vehicle, includeUniversal: true })
    const universal = result.data.find((p) => p.id === 'part-3')!
    expect(universal.universalFit).toBe(true)
    expect(universal.fit).toBeUndefined()
  })

  it('respects the fitment years and the chosen engine', async () => {
    expect((await parts.search({ vehicle: { modelId: 'toyota-rav4-xa50', year: 2024 } })).meta.total).toBe(0)
    const exact = await parts.search({
      vehicle: { modelId: 'toyota-rav4-xa50', year: 2019, variantId: 'var-rav4-xa50-25' },
    })
    expect(exact.data[0]!.fit).toMatchObject({ exactVariant: true, vehicleLabel: 'RAV4 2.5 2019' })
    expect(
      (await parts.search({ vehicle: { modelId: 'toyota-rav4-xa50', year: 2019, variantId: 'var-rav4-xa50-hybrid' } }))
        .meta.total,
    ).toBe(0)
  })

  it('finds parts by OEM and alternate numbers in any spelling', async () => {
    expect((await parts.search({ q: '0446542180' })).data.map((p) => p.id).sort()).toEqual(['part-1', 'part-2'])
    expect((await parts.search({ q: '90915 yzze1' })).data.map((p) => p.id)).toEqual(['part-4'])
  })

  it('applies the stale-stock rule to stock labels and the availability filter', async () => {
    const stale = (await parts.get('part-4')).data
    expect(stale.stock).toMatchObject({ state: 'confirm', stale: true, labelKey: 'stock.confirmAvailability' })
    const low = (await parts.get('part-2')).data
    expect(low.stock).toMatchObject({ state: 'low_stock', count: 2 })
    const inStock = await parts.search({ availability: ['in_stock'] })
    expect(inStock.data.map((p) => p.id)).not.toContain('part-4')
    const toOrder = await parts.search({ availability: ['to_order'] })
    expect(toOrder.data.map((p) => p.id)).toEqual(['part-4'])
  })

  it('returns the discounted price and hides unpublished parts', async () => {
    expect((await parts.get('part-3')).data.discountedPrice).toEqual({ amountMinor: 8100, currency: 'RWF' })
    await expect(parts.get('part-6')).rejects.toMatchObject({ code: 'not_found' })
  })

  it('lists fitment rows with labels and source keys', async () => {
    const rows = (await parts.fitments('part-2')).data
    expect(rows.map((r) => [r.vehicleLabel, r.years, r.source])).toEqual([
      ['Hilux 2.8', '2016–2023', 'verified_supplier'],
      ['RAV4 2.5', '2018–2022', 'manufacturer_catalogue'],
      ['RAV4 2.5', '2018–2022', 'unverified_import'],
    ])
    expect(rows[0]!.variant.engineCode).toBe('1GD-FTV')
    expect(rows[0]!.sourceKey).toBe('enums.fitmentSource.verified_supplier')
  })

  it('finds alternatives by shared numbers, then shared fitment', async () => {
    expect((await parts.alternatives('part-1')).data.map((p) => p.id)).toEqual(['part-2'])
    expect((await parts.popular({ limit: 2 })).data.map((p) => p.id)).toEqual(['part-1', 'part-2'])
  })

  it('facets count the category tree and brands', async () => {
    const facets = (await parts.facets()).data
    expect(facets.total).toBe(5)
    const brakes = facets.category.find((c) => c.slug === 'brakes')!
    expect(brakes.count).toBe(4)
    expect(brakes.children.find((c) => c.slug === 'brake-pads')!.count).toBe(3)
    expect(facets.brand[0]).toMatchObject({ value: 'Bosch', count: 2 })
    expect(facets.universal).toBe(1)
  })
})

describe('catalogue, categories and locations', () => {
  it('lists makes with published counts and generations with labels', async () => {
    const makes = (await vehicles.makes()).data
    expect(makes.map((m) => [m.slug, m.count])).toEqual([
      ['mercedes-benz', 0],
      ['nissan', 0],
      ['toyota', 5],
    ])
    expect((await vehicles.makes({ withListingsOnly: true })).data).toHaveLength(1)
    const models = (await vehicles.models('toyota')).data
    expect(models.find((m) => m.id === 'toyota-rav4-xa50')).toMatchObject({
      label: 'RAV4 (XA50, 2018–)',
      count: 2,
    })
    expect((await vehicles.years('toyota-rav4-xa40')).data).toEqual([
      2018, 2017, 2016, 2015, 2014, 2013, 2012,
    ])
    expect((await vehicles.years('toyota-rav4-xa50')).data[0]).toBe(2026)
    expect((await vehicles.variants('toyota-hilux-an120')).data.map((v) => v.trim)).toEqual([
      '2.4 GD-6',
      '2.8 GD-6',
    ])
    await expect(vehicles.models('make-unknown')).rejects.toMatchObject({ code: 'not_found' })
  })

  it('builds the category tree and district counts', async () => {
    const tree = (await categories.partCategories()).data
    expect(tree.map((c) => [c.slug, c.count])).toEqual([
      ['brakes', 4],
      ['filters', 1],
    ])
    const districts = (await locations.districts()).data
    expect(districts.map((d) => [d.slug, d.cars, d.parts])).toEqual([
      ['gasabo', 3, 0],
      ['kicukiro', 1, 5],
      ['musanze', 1, 0],
    ])
  })
})

describe('sellers', () => {
  it('returns a business profile without the TIN, with published reviews only', async () => {
    const profile = (await sellers.get('kacyiru-auto-studio')).data
    expect(profile).not.toHaveProperty('tin')
    expect(JSON.stringify(profile)).not.toContain('102345678')
    expect(profile.reviews.map((r) => r.id)).toEqual(['rev-1', 'rev-2'])
    expect(profile).toMatchObject({ activeCars: 3, activeParts: 0, verified: true })
    expect(profile.verification.scope?.kind).toBe('business_registration_premises')
    // DEMO_NOW is Friday 11 Dec 2026, 18:00 in Kigali: the 08:00–18:00 shop has just closed
    expect(profile.openNow).toBe(false)
    expect(profile.nextOpen).toEqual({ day: 'sat', open: '09:00' })
  })

  it('returns an individual seller profile by user slug', async () => {
    const profile = (await sellers.get('eric-niyonzima')).data
    expect(profile).toMatchObject({ kind: 'individual', verified: true, activeCars: 1, activeParts: 1 })
    await expect(sellers.get('aline-uwase')).rejects.toMatchObject({ code: 'not_found' })
  })

  it('lists verified sellers and published reviews', async () => {
    expect((await sellers.verified()).data.map((s) => s.slug)).toEqual([
      'gikondo-brake-clutch-centre',
      'kacyiru-auto-studio',
    ])
    expect((await sellers.reviews('biz-kacyiru-auto-studio')).data).toHaveLength(2)
  })
})

describe('search.suggest', () => {
  it('suggests models with counts and links', async () => {
    const groups = (await search.suggest('rav 4 2019', 'cars')).data
    expect(groups.models[0]).toMatchObject({
      kind: 'model',
      label: 'Toyota RAV4 2019',
      count: 1,
      href: '/cars?make=toyota&model=rav4&ymin=2019&ymax=2019',
    })
    expect(groups.parts).toEqual([])
  })

  it('suggests parts by number and sellers by name', async () => {
    const byNumber = (await search.suggest('04465-42180', 'parts')).data
    expect(byNumber.parts.map((p) => p.id).sort()).toEqual(['part-1', 'part-2'])
    expect(byNumber.models).toEqual([])
    const bySeller = (await search.suggest('kacyiru', 'all')).data
    expect(bySeller.sellers[0]).toMatchObject({ href: '/sellers/kacyiru-auto-studio', count: 3 })
  })
})
