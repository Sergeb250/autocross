import { beforeAll, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS, DEMO_NOW_MS } from '@/config/demo'
import { type CarListing, type SeedDb } from '@/types'
import { IMAGE_MANIFEST } from './image-manifest'
import { createSeed } from './index'
import { DAY, count, indexBy, modelOf, rwfOf } from './seed-test-utils'

let seed: SeedDb

beforeAll(() => {
  seed = createSeed()
})

describe('cars', () => {
  it('has 58 cars with the exact status counts', () => {
    const c = seed.cars
    expect(c).toHaveLength(58)
    expect(count(c, (x) => x.status === 'published')).toBe(48)
    expect(count(c, (x) => x.status === 'submitted')).toBe(4)
    expect(count(c, (x) => x.status === 'changes_requested')).toBe(2)
    expect(count(c, (x) => x.status === 'paused')).toBe(2)
    expect(count(c, (x) => x.status === 'sold')).toBe(1)
    expect(count(c, (x) => x.status === 'draft')).toBe(1)
  })

  it('features 6 cars from verified dealers with an active promotion', () => {
    const featured = seed.cars.filter((c) => c.featuredUntil)
    expect(featured).toHaveLength(6)
    const businesses = indexBy(seed.businesses)
    const promos = seed.promotions.filter((p) => p.status === 'active')
    expect(promos).toHaveLength(6)
    for (const car of featured) {
      expect(car.status).toBe('published')
      expect(Date.parse(car.featuredUntil!)).toBeGreaterThan(DEMO_NOW_MS)
      expect(businesses.get(car.businessId!)?.verification.status).toBe('verified')
      const promo = promos.find((p) => p.listingId === car.id)
      expect(promo?.endsAt).toBe(car.featuredUntil)
    }
    const names = featured.map((c) => `${modelOf(c).name} ${modelOf(c).generation}`).sort()
    expect(names).toEqual(
      [
        'GLE W167',
        'Hilux AN120',
        'Land Cruiser 300 J300',
        'Land Cruiser Prado J150',
        'RAV4 XA50',
        'Range Rover Sport L494',
      ].sort(),
    )
    const prado = featured.find((c) => modelOf(c).slug === 'land-cruiser-prado')!
    expect(prado).toMatchObject({
      year: 2019,
      fuel: 'diesel',
      drive: '4x4',
      price: { amountMinor: 68_500_000, currency: 'RWF' },
    })
    expect(prado.title).toContain('2.8')
  })

  it('mixes makes, sellers and places as specified', () => {
    const c = seed.cars
    const toyota = count(c, (x) => modelOf(x).make === 'Toyota') / c.length
    expect(toyota).toBeGreaterThanOrEqual(0.5)
    expect(toyota).toBeLessThanOrEqual(0.6)
    const dealer = count(c, (x) => Boolean(x.businessId)) / c.length
    expect(dealer).toBeGreaterThanOrEqual(0.65)
    expect(dealer).toBeLessThanOrEqual(0.75)
    const locations = indexBy(seed.locations)
    const kigali = count(c, (x) => locations.get(x.locationId)?.province === 'kigali') / c.length
    expect(kigali).toBeGreaterThanOrEqual(0.62)
    expect(kigali).toBeLessThanOrEqual(0.76)
    const districts = new Set(c.map((x) => locations.get(x.locationId)?.district))
    for (const d of ['Musanze', 'Rubavu', 'Huye', 'Rwamagana', 'Nyagatare', 'Rusizi', 'Muhanga'])
      expect(districts.has(d)).toBe(true)
    const dealerCars = c.filter((x) => x.businessId)
    const usd = count(dealerCars, (x) => x.price.currency === 'USD') / dealerCars.length
    expect(usd).toBeGreaterThanOrEqual(0.1)
    expect(usd).toBeLessThanOrEqual(0.2)
    expect(
      count(
        c.filter((x) => !x.businessId),
        (x) => x.price.currency === 'USD',
      ),
    ).toBe(0)
    // every photographed generation is represented
    const photographed = Object.keys(IMAGE_MANIFEST).filter((k) => !k.startsWith('part-'))
    const used = new Set(c.map((x) => modelOf(x).id))
    for (const key of photographed) expect(used.has(key), key).toBe(true)
    for (const x of c) expect(photographed).toContain(modelOf(x).id)
  })

  it('keeps years, mileage, condition and prices plausible', () => {
    const variants = indexBy(seed.variants)
    const models = indexBy(seed.models)
    for (const car of seed.cars) {
      const variant = variants.get(car.variantId)!
      const model = models.get(variant.modelId)!
      expect(car.year).toBeGreaterThanOrEqual(2010)
      expect(car.year).toBeLessThanOrEqual(2026)
      expect(car.year).toBeGreaterThanOrEqual(model.startYear)
      expect(car.year).toBeLessThanOrEqual(model.endYear ?? 2026)
      expect(car.steering).toBe('left')
      expect(car.title).toBe(
        `${seed.makes.find((m) => m.id === model.makeId)!.name} ${model.name} ${variant.trim}`,
      )
      expect(car.slug).toMatch(new RegExp(`-${car.year}-${car.ref.toLowerCase()}$`))
      expect(car.ref).toMatch(/^AX-\d{4}$/)
      expect(car).toMatchObject({
        fuel: variant.fuel,
        transmission: variant.transmission,
        drive: variant.drive,
        engineCc: variant.engineCc,
        bodyType: model.bodyType,
      })
      if (car.condition === 'new') {
        expect(car.year).toBeGreaterThanOrEqual(2025)
        expect(car.mileageKm).toBeLessThan(50)
        expect(car.plateNumberPrivate).toBeUndefined()
        expect(car.importStatus).toBe('new_import')
        expect(car.previousOwners).toBe(0)
      } else {
        const age = Math.max(1, 2026 - car.year)
        expect(car.mileageKm).toBeGreaterThanOrEqual(12_000 * age)
        expect(car.mileageKm).toBeLessThanOrEqual(20_000 * age)
        expect(car.plateNumberPrivate).toMatch(/^RA[A-H] \d{3} [A-Z]$/)
      }
      expect(car.vinPrivate).toMatch(/^[A-HJ-NPR-Z0-9]{17}$/)
      expect(car.doors).toBeGreaterThanOrEqual(4)
      expect(car.seats).toBeGreaterThanOrEqual(5)
      expect(car.exteriorColour.hex).toMatch(/^#[0-9A-F]{6}$/)
      expect(car.interiorColour.name.length).toBeGreaterThan(4)
      expect(car.originCountry).toMatch(/^[A-Z]{2}$/)
      expect(car.price.amountMinor).toBeGreaterThan(0)
      expect(Number.isInteger(car.price.amountMinor)).toBe(true)
      if (variant.engineCc !== null) expect(car.cylinders).toBe(variant.cylinders)
    }
    expect(new Set(seed.cars.map((c) => c.vinPrivate)).size).toBe(58)
    expect(new Set(seed.cars.map((c) => c.plateNumberPrivate ?? c.id)).size).toBe(58)
    expect(new Set(seed.cars.map((c) => c.slug)).size).toBe(58)
    expect(new Set(seed.cars.map((c) => c.ref)).size).toBe(58)
    expect(Math.min(...seed.cars.map((c) => c.year))).toBe(2010)
    expect(Math.max(...seed.cars.map((c) => c.year))).toBe(2026)
  })

  it('prices the BRIEF anchors in Kigali', () => {
    const inM = (car: CarListing) => rwfOf(car.price) / 1_000_000
    const where = (car: CarListing, slug: string, year: number) =>
      modelOf(car).slug === slug && car.year === year
    const band = (
      car: CarListing,
      slug: string,
      year: number,
      min: number,
      max: number,
      fuel?: string,
    ) => {
      if (!where(car, slug, year) || (fuel && car.fuel !== fuel)) return
      expect(inM(car), `${car.ref} ${slug} ${year}`).toBeGreaterThanOrEqual(min)
      expect(inM(car), `${car.ref} ${slug} ${year}`).toBeLessThanOrEqual(max)
    }
    for (const car of seed.cars) {
      band(car, 'vitz', 2014, 9, 12)
      band(car, 'corolla', 2018, 14, 19)
      band(car, 'rav4', 2019, 24, 33)
      band(car, 'hilux', 2020, 38, 52)
      band(car, 'land-cruiser-prado', 2019, 62, 78, 'diesel')
      band(car, 'range-rover-sport', 2019, 95, 125)
    }
    for (const slug of [
      'vitz',
      'corolla',
      'rav4',
      'hilux',
      'land-cruiser-prado',
      'range-rover-sport',
    ]) {
      expect(seed.cars.some((c) => modelOf(c).slug === slug)).toBe(true)
    }
    expect(seed.cars.some((c) => where(c, 'vitz', 2014))).toBe(true)
    expect(seed.cars.some((c) => where(c, 'corolla', 2018))).toBe(true)
    expect(seed.cars.some((c) => where(c, 'rav4', 2019))).toBe(true)
    expect(seed.cars.some((c) => where(c, 'hilux', 2020))).toBe(true)
    expect(seed.cars.some((c) => where(c, 'range-rover-sport', 2019))).toBe(true)
    // prices are rounded like real ads
    for (const car of seed.cars.filter((c) => c.price.currency === 'RWF')) {
      expect(car.price.amountMinor % 50_000).toBe(0)
    }
    for (const car of seed.cars.filter((c) => c.price.currency === 'USD')) {
      expect(car.price.amountMinor % 50_000).toBe(0)
    }
  })

  it('writes descriptions in the right voice and language mix', () => {
    let en = 0
    let both = 0
    let rw = 0
    for (const car of seed.cars) {
      const d = car.description
      expect(Boolean(d.en) || Boolean(d.rw)).toBe(true)
      if (d.en && d.rw) both += 1
      else if (d.en) en += 1
      else rw += 1
      if (d.en) {
        expect(d.en.split(/(?<=\.)\s/).length).toBeGreaterThanOrEqual(2)
        expect(d.en.split(/(?<=\.)\s/).length).toBeLessThanOrEqual(3)
        if (car.businessId) expect(d.en).not.toMatch(/\bI\b|\bmy\b/i)
        else expect(d.en).toMatch(/\bI\b|\bMy\b|\bmy\b|\bSelling\b/)
      }
    }
    expect(en / 58).toBeGreaterThanOrEqual(0.55)
    expect(en / 58).toBeLessThanOrEqual(0.65)
    expect(both / 58).toBeGreaterThanOrEqual(0.2)
    expect(both / 58).toBeLessThanOrEqual(0.3)
    expect(rw / 58).toBeGreaterThanOrEqual(0.1)
    expect(rw / 58).toBeLessThanOrEqual(0.2)
  })

  it('has inspections, known issues and flags in realistic shares', () => {
    const used = seed.cars.filter((c) => c.condition === 'used')
    const inspected = count(used, (c) => Boolean(c.inspection)) / used.length
    expect(inspected).toBeGreaterThanOrEqual(0.25)
    expect(inspected).toBeLessThanOrEqual(0.55)
    const issues = count(seed.cars, (c) => Object.keys(c.knownIssues).length > 0)
    expect(issues).toBeGreaterThanOrEqual(4)
    expect(issues).toBeLessThanOrEqual(20)
    expect(count(seed.cars, (c) => c.customsCleared)).toBeGreaterThanOrEqual(52)
    expect(count(seed.cars, (c) => !c.customsCleared)).toBeGreaterThanOrEqual(1)
    for (const c of seed.cars) {
      expect(c.viewingLocation.length).toBeGreaterThan(10)
      if (c.inspection) expect(c.inspection.summary.en).toBeTruthy()
    }
    expect(count(seed.cars, (c) => c.accidentHistory !== 'none_reported')).toBeGreaterThanOrEqual(5)
  })

  it('has consistent status history, expiry and views', () => {
    const now = DEMO_NOW_MS
    for (const car of seed.cars) {
      const history = car.statusHistory
      expect(history[0]).toMatchObject({ from: null, to: 'draft', byUserId: car.sellerUserId })
      expect(history[history.length - 1]!.to).toBe(car.status)
      for (let i = 1; i < history.length; i++) {
        expect(history[i]!.from).toBe(history[i - 1]!.to)
        expect(Date.parse(history[i]!.at)).toBeGreaterThanOrEqual(Date.parse(history[i - 1]!.at))
      }
      expect(Date.parse(car.createdAt)).toBeLessThanOrEqual(now)
      expect(Date.parse(car.updatedAt)).toBeLessThanOrEqual(now)
      expect(Date.parse(car.updatedAt)).toBeGreaterThanOrEqual(Date.parse(car.createdAt))
      if (car.publishedAt) {
        expect(Date.parse(car.expiresAt!)).toBe(Date.parse(car.publishedAt) + 60 * DAY)
        const age = (now - Date.parse(car.publishedAt)) / DAY
        expect(age).toBeGreaterThanOrEqual(0)
        expect(age).toBeLessThanOrEqual(59)
        expect(car.views).toBeGreaterThanOrEqual(40)
        expect(car.views).toBeLessThanOrEqual(2500)
        expect(car.contactTaps).toBeGreaterThanOrEqual(Math.floor(car.views * 0.02))
        expect(car.contactTaps).toBeLessThanOrEqual(Math.ceil(car.views * 0.06))
        if (car.status === 'published') expect(Date.parse(car.expiresAt!)).toBeGreaterThan(now)
      } else {
        expect(car.views).toBe(0)
        expect(car.expiresAt).toBeUndefined()
      }
    }
    const published = seed.cars.filter((c) => c.status === 'published')
    const last7 = count(published, (c) => now - Date.parse(c.publishedAt!) < 7 * DAY)
    expect(last7).toBeGreaterThanOrEqual(6)
    const expiring = published.filter((c) => Date.parse(c.expiresAt!) - now <= 7 * DAY)
    expect(expiring.length).toBeGreaterThanOrEqual(2)
    expect(expiring.length).toBeLessThanOrEqual(4)
  })

  it('never lets a moderator approve their own or their business listing', () => {
    const staff = new Set([DEMO_ACCOUNTS.moderator, DEMO_ACCOUNTS.admin])
    for (const listing of [...seed.cars, ...seed.parts]) {
      for (const step of listing.statusHistory) {
        if (
          step.from === 'submitted' &&
          (step.to === 'published' || step.to === 'changes_requested')
        ) {
          expect(staff.has(step.byUserId as string)).toBe(true)
          expect(step.byUserId).not.toBe(listing.sellerUserId)
        }
      }
    }
    expect(count(seed.cars, (c) => c.sellerUserId === DEMO_ACCOUNTS.moderator)).toBe(0)
    expect(count(seed.cars, (c) => c.sellerUserId === DEMO_ACCOUNTS.admin)).toBe(0)
    expect(count(seed.parts, (p) => p.sellerUserId === DEMO_ACCOUNTS.admin)).toBe(0)
  })

  it('carries moderation notes on listings that need changes', () => {
    const changes = seed.cars.filter((c) => c.status === 'changes_requested')
    expect(changes).toHaveLength(2)
    for (const car of changes) {
      expect(car.moderation?.reason.length).toBeGreaterThan(10)
      expect(car.statusHistory.at(-1)?.reason).toBe(car.moderation?.reason)
    }
    const eric = changes.find((c) => c.sellerUserId === DEMO_ACCOUNTS.individual_seller)!
    expect(eric.moderation).toMatchObject({
      presetKey: 'plate_mismatch',
      reason: 'Plate number in the photos does not match the plate number field',
    })
    expect(changes.some((c) => c.moderation?.reason === 'Add a clear photo of the odometer')).toBe(
      true,
    )
  })

  it('builds the demo seller scenarios', () => {
    const eric = seed.cars.filter((c) => c.sellerUserId === DEMO_ACCOUNTS.individual_seller)
    expect(eric.map((c) => c.status).sort()).toEqual([
      'changes_requested',
      'draft',
      'published',
      'published',
      'submitted',
    ])
    expect(eric.every((c) => !c.businessId)).toBe(true)
    const kacyiru = seed.cars.filter((c) => c.businessId === 'biz-kacyiru-auto-studio')
    expect(kacyiru.length).toBeGreaterThanOrEqual(10)
    expect(count(kacyiru, (c) => c.status === 'sold')).toBe(1)
    expect(
      count(kacyiru, (c) => c.status === 'published' && !!c.featuredUntil),
    ).toBeGreaterThanOrEqual(1)
    expect(count(kacyiru, (c) => c.status === 'changes_requested')).toBe(1)
    expect(count(kacyiru, (c) => c.status === 'paused')).toBe(1)
    expect(count(kacyiru, (c) => c.status === 'submitted')).toBe(1)
    const expiring = kacyiru.filter(
      (c) => c.status === 'published' && Date.parse(c.expiresAt!) - DEMO_NOW_MS <= 7 * DAY,
    )
    expect(expiring.length).toBeGreaterThanOrEqual(2)
    const second = seed.cars.filter((c) => c.businessId === 'biz-kimironko-car-centre')
    expect(second.length).toBeGreaterThanOrEqual(5)
    expect(second.length).toBeLessThanOrEqual(8)
    const businesses = indexBy(seed.businesses)
    for (const car of seed.cars.filter((c) => c.businessId)) {
      expect(businesses.has(car.businessId!)).toBe(true)
    }
  })

  it('attaches distinct photos of the right generation, cover first', () => {
    const credits = new Set(seed.imageCredits.map((c) => c.id))
    for (const car of seed.cars) {
      const modelId = modelOf(car).id
      const assets = IMAGE_MANIFEST[modelId] ?? []
      expect(car.media).toHaveLength(Math.min(12, assets.length))
      expect(new Set(car.media.map((m) => m.url)).size).toBe(car.media.length)
      car.media.forEach((m, i) => {
        expect(m.id).toBe(`${car.id}-m${i + 1}`)
        expect(m.url).toBe(assets[i]!.url)
        expect(m.kind).toBe(assets[i]!.kind)
        expect(m.sortOrder).toBe(i)
        expect(m.alt).toContain(String(car.year))
        expect(m.width).toBeGreaterThan(0)
        expect(m.height).toBeGreaterThan(0)
        expect(m.srcSet).toBe(assets[i]!.srcSet)
        expect(m.blurDataUrl).toBe(assets[i]!.blurDataUrl)
        if (credits.size > 0) expect(credits.has(m.creditId!)).toBe(true)
      })
      if (car.media.length > 0) expect(car.media[0]!.kind).toBe('exterior')
    }
  })
})
