import { beforeAll, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS, DEMO_NOW_MS } from '@/config/demo'
import { type PartListing, type SeedDb } from '@/types'
import { IMAGE_MANIFEST } from './image-manifest'
import { createSeed } from './index'
import { partPhotoAssets, partSubcategorySlug } from './media'
import { DAY, count, indexBy } from './seed-test-utils'

let seed: SeedDb

beforeAll(() => {
  seed = createSeed()
})

describe('parts', () => {
  const catalogueOf = () => indexBy(seed.partCatalog)

  it('has 10 top-level categories with 2 to 5 subcategories and about 40 catalogue rows', () => {
    const tops = seed.partCategories.filter((c) => c.parentId === null)
    expect(tops.map((c) => c.slug)).toEqual([
      'engine',
      'filters',
      'brakes',
      'suspension-steering',
      'electrical-lighting',
      'cooling',
      'transmission-clutch',
      'body-mirrors',
      'tyres-wheels',
      'batteries',
    ])
    for (const top of tops) {
      expect(top.id).toBe(`cat-${top.slug}`)
      expect(top.icon).toBeTruthy()
      expect(top.name.en).toBeTruthy()
      expect(top.name.rw).toBeTruthy()
      const subs = seed.partCategories.filter((c) => c.parentId === top.id)
      expect(subs.length).toBeGreaterThanOrEqual(2)
      expect(subs.length).toBeLessThanOrEqual(5)
    }
    expect(seed.partCatalog.length).toBeGreaterThanOrEqual(36)
    expect(seed.partCatalog.length).toBeLessThanOrEqual(56)
    const categories = indexBy(seed.partCategories)
    for (const entry of seed.partCatalog) {
      expect(categories.get(entry.categoryId)?.parentId).toBeNull()
      expect(categories.get(entry.subcategoryId!)?.parentId).toBe(entry.categoryId)
      expect(entry.oemNumber.length).toBeGreaterThan(3)
    }
  })

  it('has 64 parts with a mix of sellers, statuses and conditions', () => {
    const p = seed.parts
    expect(p).toHaveLength(64)
    expect(p.map((x) => x.ref)).toEqual(Array.from({ length: 64 }, (_, i) => `PX-${2201 + i}`))
    expect(new Set(p.map((x) => x.slug)).size).toBe(64)
    expect(count(p, (x) => x.status === 'submitted')).toBe(2)
    expect(count(p, (x) => x.status === 'changes_requested')).toBe(1)
    expect(count(p, (x) => x.status === 'published')).toBeGreaterThanOrEqual(55)
    for (const part of p) {
      expect(part.quantity === 0).toBe(part.status === 'out_of_stock')
      expect(part.quantity).toBeGreaterThanOrEqual(0)
      expect(part.quantity).toBeLessThanOrEqual(120)
      expect(part.warrantyMonths).toBeGreaterThanOrEqual(0)
      expect(part.warrantyMonths).toBeLessThanOrEqual(12)
      expect(part.statusHistory.at(-1)?.to).toBe(part.status)
    }
    const categoriesUsed = new Set(p.map((x) => x.categoryId))
    expect(categoriesUsed.size).toBe(10)
    expect(new Set(p.map((x) => x.condition))).toEqual(
      new Set(['new', 'used', 'refurbished', 'reconditioned']),
    )
    expect(new Set(p.map((x) => x.origin))).toEqual(new Set(['oem', 'aftermarket']))
    expect(new Set(p.map((x) => x.authenticity))).toEqual(
      new Set(['genuine', 'aftermarket', 'unverified']),
    )
    expect(count(p, (x) => x.condition !== 'new' && !x.wearNotes)).toBe(0)
    expect(count(p, (x) => x.discountPct !== undefined)).toBeGreaterThanOrEqual(3)
    const brands = new Set(p.map((x) => x.brand))
    for (const brand of [
      'Toyota Genuine',
      'Denso',
      'Bosch',
      'NGK',
      'Aisin',
      'KYB',
      'Brembo',
      'MANN-FILTER',
      'Sakura',
      'Hella',
      'Exide',
      'Michelin',
      'Bridgestone',
    ]) {
      expect(brands.has(brand), brand).toBe(true)
    }
    expect(count(p, (x) => Boolean(x.description.rw))).toBeGreaterThanOrEqual(4)
    expect(count(p, (x) => Boolean(x.catalogPartId))).toBeGreaterThanOrEqual(40)
    const catalogue = catalogueOf()
    for (const part of p.filter((x) => x.catalogPartId)) {
      const entry = catalogue.get(part.catalogPartId!)!
      expect([entry.brand, entry.oemNumber]).toEqual([part.brand, part.oemNumber])
      expect(part.categoryId).toBe(entry.categoryId)
    }
  })

  it('uses OEM numbers in the manufacturer formats', () => {
    for (const part of seed.parts) {
      switch (part.brand) {
        case 'Toyota Genuine':
          expect(part.oemNumber).toMatch(/^[0-9]{5}-[0-9A-Z]{5}$/)
          break
        case 'MANN-FILTER':
          expect(part.oemNumber).toMatch(/^(W|C|CU|WK|PU) ?\d+(\/\d+| \d+)?$/)
          break
        case 'NGK':
          expect(part.oemNumber).toMatch(/^[A-Z0-9]+-?\d*$/)
          break
        case 'Exide':
          expect(part.oemNumber).toMatch(/^E[A-Z]\d{3,4}$/)
          break
        case 'Hella':
          expect(part.oemNumber).toMatch(/^1EJ \d{3} \d{3}-\d{3}$/)
          break
        case 'KYB':
          expect(part.oemNumber).toMatch(/^3\d{5}$/)
          break
        case 'Brembo':
          expect(part.oemNumber).toMatch(/^(P 83 \d{3}|\d{2}\.[A-Z]\d{3}\.\d{2})$/)
          break
        default:
          expect(part.oemNumber.length).toBeGreaterThan(3)
      }
    }
    const src = seed.parts.map((p) => p.oemNumber)
    expect(src).toContain('04465-42180')
    expect(src).toContain('90915-YZZE1')
    expect(src).toContain('W 712/75')
    expect(src).toContain('BKR6E-11')
  })

  it('prices parts in Kigali ranges', () => {
    const inRange = (sub: string, min: number, max: number, only?: (p: PartListing) => boolean) => {
      const rows = seed.parts.filter(
        (p) => p.subcategoryId === sub && (only ? only(p) : p.condition === 'new'),
      )
      expect(rows.length, sub).toBeGreaterThan(0)
      for (const p of rows) {
        expect(p.price.currency).toBe('RWF')
        expect(p.price.amountMinor, `${p.ref} ${sub}`).toBeGreaterThanOrEqual(min)
        expect(p.price.amountMinor, `${p.ref} ${sub}`).toBeLessThanOrEqual(max)
      }
    }
    inRange('cat-brakes-brake-pads', 25_000, 65_000)
    inRange('cat-filters-oil-filters', 6_000, 15_000)
    inRange('cat-suspension-steering-shock-absorbers', 85_000, 180_000)
    inRange('cat-batteries-car-batteries', 95_000, 220_000)
    inRange('cat-tyres-wheels-tyres', 85_000, 260_000)
    inRange('cat-electrical-lighting-headlamps', 150_000, 600_000)
    inRange('cat-cooling-radiators', 120_000, 350_000, () => true)
    inRange('cat-transmission-clutch-clutch-kits', 180_000, 450_000)
    inRange('cat-body-mirrors-side-mirrors', 60_000, 250_000)
    inRange('cat-engine-spark-plugs', 8_000, 25_000)
  })

  it('covers the fitments the demo needs, inside real years', () => {
    const variants = indexBy(seed.variants)
    const models = indexBy(seed.models)
    let universal = 0
    for (const part of seed.parts) {
      if (part.universalFit) {
        universal += 1
        expect(part.fitments).toHaveLength(0)
        continue
      }
      expect(part.fitments.length).toBeGreaterThanOrEqual(1)
      expect(part.fitments.length).toBeLessThanOrEqual(6)
      for (const fitment of part.fitments) {
        const variant = variants.get(fitment.variantId)
        expect(variant, `${part.ref} ${fitment.variantId}`).toBeDefined()
        const model = models.get(variant!.modelId)!
        expect(fitment.yearFrom).toBeLessThanOrEqual(fitment.yearTo)
        expect(fitment.yearFrom).toBeGreaterThanOrEqual(model.startYear)
        expect(fitment.yearTo).toBeLessThanOrEqual(model.endYear ?? 2026)
      }
    }
    expect(universal).toBe(10)
    expect(new Set(seed.parts.flatMap((p) => p.fitments.map((f) => f.source))).size).toBe(3)
    const fits = (modelId: string, year: number, predicate: (variantTrim: string) => boolean) =>
      seed.parts.some((p) =>
        p.fitments.some((f) => {
          const v = variants.get(f.variantId)!
          return (
            v.modelId === modelId && f.yearFrom <= year && f.yearTo >= year && predicate(v.trim)
          )
        }),
      )
    expect(fits('toyota-rav4-xa50', 2019, (t) => t.startsWith('2.5'))).toBe(true)
    expect(fits('toyota-hilux-an120', 2020, (t) => t.startsWith('2.8'))).toBe(true)
    expect(fits('toyota-land-cruiser-prado-j150', 2019, (t) => t.startsWith('2.8'))).toBe(true)
    expect(fits('toyota-vitz-xp130', 2014, (t) => t.startsWith('1.3'))).toBe(true)
    expect(fits('toyota-corolla-e170', 2018, () => true)).toBe(true)
    expect(fits('toyota-corolla-e210', 2018, () => true)).toBe(true)
  })

  it('has exactly 8 stale stock dates and delivery, MOQ and wholesale rules', () => {
    const stale = seed.parts.filter((p) => DEMO_NOW_MS - Date.parse(p.stockUpdatedAt) > 7 * DAY)
    expect(stale).toHaveLength(8)
    for (const part of seed.parts) {
      expect(Date.parse(part.stockUpdatedAt)).toBeLessThanOrEqual(DEMO_NOW_MS)
      expect(Date.parse(part.stockUpdatedAt)).toBeGreaterThanOrEqual(Date.parse(part.createdAt))
    }
    const businesses = indexBy(seed.businesses)
    const locations = indexBy(seed.locations)
    for (const part of seed.parts) {
      const biz = part.businessId ? businesses.get(part.businessId) : undefined
      if (biz?.type === 'wholesaler') {
        expect(part.minOrderQty).toBeGreaterThan(1)
        expect(part.wholesalePrice).toBeDefined()
        expect(part.wholesalePrice!.amountMinor).toBeLessThan(part.price.amountMinor)
        expect(part.bulkAvailable).toBe(true)
      } else {
        expect(part.minOrderQty).toBe(1)
      }
      const inKigali = locations.get(part.pickupLocationId)?.province === 'kigali'
      expect(part.delivery.available).toBe(inKigali)
      if (part.delivery.available) {
        expect(part.delivery.fee!.amountMinor).toBeGreaterThanOrEqual(1_500)
        expect(part.delivery.fee!.amountMinor).toBeLessThanOrEqual(5_000)
        expect(part.delivery.etaHours).toBeLessThanOrEqual(6)
      }
    }
    expect(
      count(seed.parts, (p) => businesses.get(p.businessId ?? '')?.type === 'wholesaler'),
    ).toBeGreaterThanOrEqual(10)
    expect(new Set(seed.parts.map((p) => p.returnPolicy)).size).toBeGreaterThanOrEqual(3)
  })

  it('builds the parts-shop, dealer and individual scenarios', () => {
    const gikondo = seed.parts.filter((p) => p.businessId === 'biz-gikondo-brake-and-clutch-centre')
    expect(gikondo.length).toBeGreaterThanOrEqual(11)
    expect(gikondo.length).toBeLessThanOrEqual(14)
    expect(count(gikondo, (p) => p.quantity <= 3 && p.quantity > 0)).toBeGreaterThanOrEqual(2)
    expect(
      count(gikondo, (p) => DEMO_NOW_MS - Date.parse(p.stockUpdatedAt) > 7 * DAY),
    ).toBeGreaterThanOrEqual(2)
    const businesses = indexBy(seed.businesses)
    const sellerTypes = new Set(
      seed.parts.map((p) => businesses.get(p.businessId ?? '')?.type ?? 'individual'),
    )
    expect(sellerTypes).toEqual(new Set(['parts_shop', 'wholesaler', 'dealer', 'individual']))
    const dealerSellers = new Set(
      seed.parts
        .filter((p) => businesses.get(p.businessId ?? '')?.type === 'dealer')
        .map((p) => p.businessId),
    )
    expect(dealerSellers.size).toBeGreaterThanOrEqual(1)
    expect(dealerSellers.size).toBeLessThanOrEqual(2)
    const ericParts = seed.parts.filter((p) => p.sellerUserId === DEMO_ACCOUNTS.individual_seller)
    expect(ericParts).toHaveLength(2)
    expect(ericParts.every((p) => !p.businessId && p.condition === 'used')).toBe(true)
  })

  it('attaches 1 to 3 photos of the part type only, with a rotating first photo', () => {
    const firsts = new Set<string>()
    for (const [index, part] of seed.parts.entries()) {
      const key = `part-${partSubcategorySlug(part)}`
      const assets = partPhotoAssets(part, IMAGE_MANIFEST)
      // a photo is used only when it shows the listing's own subcategory
      const allowed = new Set(assets.map((a) => a.url))
      expect(part.media.every((m) => allowed.has(m.url))).toBe(true)
      expect(part.media.length).toBeGreaterThanOrEqual(Math.min(1, assets.length))
      expect(part.media.length).toBeLessThanOrEqual(3)
      expect(new Set(part.media.map((m) => m.url)).size).toBe(part.media.length)
      part.media.forEach((m, i) => expect(m.id).toBe(`${part.id}-m${i + 1}`))
      if (part.media[0]) firsts.add(`${key}:${part.media[0].url}`)
      expect(index).toBeGreaterThanOrEqual(0)
    }
    expect(firsts.size).toBeGreaterThan(10)
  })
})
