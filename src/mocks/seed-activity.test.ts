import { beforeAll, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS, DEMO_NOW_MS, TERMS_VERSION } from '@/config/demo'
import { coreEn } from '@/lib/i18n/core/en'
import {
  NOTIFICATION_TYPES,
  type CarListing,
  type ID,
  type PartListing,
  type SeedDb,
} from '@/types'
import { carMatcher } from './activity'
import { IMAGE_MANIFEST } from './image-manifest'
import { createSeed } from './index'
import { DAY, count, indexBy, rwfOf } from './seed-test-utils'

let seed: SeedDb

beforeAll(() => {
  seed = createSeed()
})

describe('activity', () => {
  it('has daily stats whose totals match the listing counters', () => {
    const listings = new Map<ID, CarListing | PartListing>(
      [...seed.cars, ...seed.parts].map((l) => [l.id, l]),
    )
    const sums = new Map<ID, { views: number; taps: number }>()
    const dates = new Set<string>()
    for (const row of seed.dailyStats) {
      const listing = listings.get(row.listingId)!
      expect(listing, row.listingId).toBeDefined()
      expect(row.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(row.date <= '2026-12-11').toBe(true)
      expect(row.date >= '2026-10-13').toBe(true)
      expect(listing.publishedAt).toBeDefined()
      expect(Date.parse(`${row.date}T23:59:59+02:00`)).toBeGreaterThan(
        Date.parse(listing.publishedAt!),
      )
      expect(row.views).toBeGreaterThanOrEqual(0)
      expect(row.contactTaps).toBeLessThanOrEqual(row.views)
      dates.add(row.date)
      const sum = sums.get(row.listingId) ?? { views: 0, taps: 0 }
      sum.views += row.views
      sum.taps += row.contactTaps
      sums.set(row.listingId, sum)
    }
    expect(dates.size).toBeGreaterThanOrEqual(55)
    for (const listing of listings.values()) {
      if (!listing.publishedAt) {
        expect(sums.has(listing.id)).toBe(false)
        continue
      }
      const sum = sums.get(listing.id)!
      expect(sum, listing.id).toBeDefined()
      expect(listing.views).toBeGreaterThanOrEqual(sum.views)
      expect(listing.contactTaps).toBeGreaterThanOrEqual(sum.taps)
    }
    const keys = seed.dailyStats.map((d) => `${d.listingId}|${d.date}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('shows the dealer demo business growing and one listing declining', () => {
    const days = Array.from(new Set(seed.dailyStats.map((d) => d.date))).sort()
    const last = new Set(days.slice(-30))
    const prev = new Set(days.slice(-60, -30))
    const ids = new Set(
      [...seed.cars, ...seed.parts]
        .filter((l) => l.businessId === 'biz-kacyiru-auto-studio')
        .map((l) => l.id),
    )
    let recentViews = 0
    let previousViews = 0
    for (const row of seed.dailyStats) {
      if (!ids.has(row.listingId)) continue
      if (last.has(row.date)) recentViews += row.views
      else if (prev.has(row.date)) previousViews += row.views
    }
    const growth = recentViews / previousViews
    expect(growth).toBeGreaterThanOrEqual(1.1)
    expect(growth).toBeLessThanOrEqual(1.25)

    let declining = 0
    for (const id of new Set(seed.dailyStats.map((d) => d.listingId))) {
      let recent = 0
      let before = 0
      for (const row of seed.dailyStats.filter((d) => d.listingId === id)) {
        if (last.has(row.date)) recent += row.views
        else if (prev.has(row.date)) before += row.views
      }
      if (before >= 200 && recent < before * 0.7) declining += 1
    }
    expect(declining).toBeGreaterThanOrEqual(1)
  })

  it('has exactly 140 enquiries with the demo distribution', () => {
    const e = seed.enquiries
    expect(e).toHaveLength(140)
    expect(new Set(e.map((x) => x.id)).size).toBe(140)
    const share = (channel: string) => count(e, (x) => x.channel === channel) / 140
    expect(share('whatsapp')).toBeGreaterThanOrEqual(0.5)
    expect(share('whatsapp')).toBeLessThanOrEqual(0.6)
    expect(share('call')).toBeGreaterThanOrEqual(0.2)
    expect(share('call')).toBeLessThanOrEqual(0.3)
    expect(share('show_contacts')).toBeGreaterThanOrEqual(0.15)
    expect(share('show_contacts')).toBeLessThanOrEqual(0.25)
    expect(new Set(e.map((x) => x.status))).toEqual(new Set(['new', 'contacted', 'closed']))
    expect(
      count(
        e,
        (x) =>
          x.businessId === 'biz-kacyiru-auto-studio' || x.businessId === 'biz-kimironko-car-centre',
      ),
    ).toBeGreaterThanOrEqual(25)
    expect(count(e, (x) => x.businessId === 'biz-gikondo-brake-and-clutch-centre')).toBe(12)
    expect(count(e, (x) => x.buyerUserId === DEMO_ACCOUNTS.buyer)).toBe(5)
    const ericCar = seed.cars.find(
      (c) => c.sellerUserId === DEMO_ACCOUNTS.individual_seller && c.status === 'published',
    )!
    expect(count(e, (x) => x.listingId === ericCar.id)).toBe(6)
    expect(count(e, (x) => !x.buyerUserId && Boolean(x.visitorId))).toBeGreaterThanOrEqual(100)

    const listings = new Map<ID, CarListing | PartListing>(
      [...seed.cars, ...seed.parts].map((l) => [l.id, l]),
    )
    const taps = new Map<ID, number>()
    for (const row of e) {
      const listing = listings.get(row.listingId)!
      expect(listing.publishedAt, row.id).toBeDefined()
      expect(row.listingType).toBe(seed.cars.some((c) => c.id === row.listingId) ? 'car' : 'part')
      expect(row.sellerUserId).toBe(listing.sellerUserId)
      expect(row.businessId).toBe(listing.businessId)
      expect(Date.parse(row.createdAt)).toBeGreaterThanOrEqual(Date.parse(listing.publishedAt!))
      expect(Date.parse(row.createdAt)).toBeLessThan(DEMO_NOW_MS)
      expect(Date.parse(row.lastTapAt) - Date.parse(row.createdAt)).toBeLessThanOrEqual(10 * 60_000)
      expect(row.tapCount).toBeGreaterThanOrEqual(1)
      taps.set(row.listingId, (taps.get(row.listingId) ?? 0) + row.tapCount)
    }
    for (const [id, total] of taps)
      expect(total, id).toBeLessThanOrEqual(listings.get(id)!.contactTaps)
  })

  it('has 9 reports, 6 verification cases and 8 promotions', () => {
    const r = seed.reports
    expect(r).toHaveLength(9)
    expect(count(r, (x) => x.status === 'open')).toBe(4)
    expect(count(r, (x) => x.status === 'reviewing')).toBe(2)
    expect(count(r, (x) => x.status === 'actioned')).toBe(2)
    expect(count(r, (x) => x.status === 'dismissed')).toBe(1)
    for (const report of r.filter((x) => x.status === 'actioned' || x.status === 'dismissed')) {
      expect(report.resolution).toBeDefined()
      expect(Date.parse(report.resolution!.at)).toBeGreaterThan(Date.parse(report.createdAt))
    }
    expect(
      r
        .filter((x) => x.status === 'actioned')
        .map((x) => x.resolution!.action)
        .sort(),
    ).toEqual(['seller_warned', 'taken_down'])
    const takenDown = r.find((x) => x.resolution?.action === 'taken_down')!
    const part = seed.parts.find((p) => p.id === takenDown.listingId)!
    expect(part.status).toBe('archived')
    expect(part.moderation?.reason).toBe(takenDown.resolution!.note)
    expect(new Set(r.map((x) => x.reason)).size).toBeGreaterThanOrEqual(6)
    expect(seed.reports.every((x) => x.note.length > 20)).toBe(true)

    const cases = seed.verificationCases
    expect(cases).toHaveLength(6)
    const pendingBusinesses = seed.businesses
      .filter((b) => b.verification.status === 'pending')
      .map((b) => b.id)
      .sort()
    expect(
      cases
        .filter((c) => c.status === 'pending')
        .map((c) => c.subjectId)
        .sort(),
    ).toEqual(pendingBusinesses)
    for (const c of cases) {
      expect(c.documents.length).toBeGreaterThanOrEqual(2)
      if (c.status === 'pending') expect(c.decidedAt).toBeUndefined()
      else {
        expect(c.reviewerId).toBeDefined()
        expect(Date.parse(c.decidedAt!)).toBeGreaterThan(Date.parse(c.createdAt))
      }
    }
    for (const c of cases.filter((x) => x.status === 'approved' && x.subjectType === 'business')) {
      const biz = seed.businesses.find((b) => b.id === c.subjectId)!
      expect(biz.verification.verifiedAt).toBe(c.decidedAt)
    }

    const promos = seed.promotions
    expect(promos).toHaveLength(8)
    expect(count(promos, (x) => x.status === 'active')).toBe(6)
    const requested = promos.filter((x) => x.status === 'requested')
    expect(requested).toHaveLength(2)
    expect(requested.map((x) => x.listingType).sort()).toEqual(['car', 'part'])
    const kacyiruIds = new Set(
      seed.cars.filter((c) => c.businessId === 'biz-kacyiru-auto-studio').map((c) => c.id),
    )
    expect(requested.some((x) => kacyiruIds.has(x.listingId))).toBe(true)
    const gikondoIds = new Set(
      seed.parts
        .filter((p) => p.businessId === 'biz-gikondo-brake-and-clutch-centre')
        .map((p) => p.id),
    )
    expect(requested.some((x) => gikondoIds.has(x.listingId))).toBe(true)
    for (const p of promos) expect(Date.parse(p.endsAt)).toBeGreaterThan(Date.parse(p.startsAt))
  })

  it('has exactly 60 audit entries over 30 days that match the data', () => {
    const a = seed.auditLogs
    expect(a).toHaveLength(60)
    const users = new Set(seed.users.map((u) => u.id))
    for (const row of a) {
      expect(row.actorUserId === 'system' || users.has(row.actorUserId)).toBe(true)
      const at = Date.parse(row.createdAt)
      expect(at).toBeGreaterThanOrEqual(DEMO_NOW_MS - 30 * DAY)
      expect(at).toBeLessThanOrEqual(DEMO_NOW_MS)
    }
    const sorted = [...a].sort((x, y) => (x.createdAt < y.createdAt ? -1 : 1))
    expect(a.map((x) => x.id)).toEqual(sorted.map((x) => x.id))
    const listings = new Map<ID, CarListing | PartListing>(
      [...seed.cars, ...seed.parts].map((l) => [l.id, l]),
    )
    for (const row of a.filter((x) => x.action === 'listing.approved')) {
      const listing = listings.get(row.targetId)!
      const step = listing.statusHistory.find((s) => s.to === 'published')!
      expect(step.at).toBe(row.createdAt)
      expect(step.byUserId).toBe(row.actorUserId)
    }
    for (const row of a.filter((x) => x.targetType === 'report')) {
      expect(seed.reports.some((r) => r.id === row.targetId)).toBe(true)
    }
    for (const row of a.filter((x) => x.targetType === 'promotion')) {
      expect(seed.promotions.some((p) => p.id === row.targetId)).toBe(true)
    }
    for (const row of a.filter((x) => x.targetType === 'review')) {
      expect(seed.reviews.some((r) => r.id === row.targetId)).toBe(true)
    }
    expect(new Set(a.map((x) => x.action)).size).toBeGreaterThanOrEqual(12)
  })

  it('has notifications whose payload keys match the i18n templates', () => {
    const templates = coreEn.notifications as unknown as Record<string, string | { other: string }>
    const keysOf = (type: string): string[] => {
      const template = templates[type]
      const text = typeof template === 'string' ? template : (template as { other: string }).other
      return Array.from(text.matchAll(/\{(\w+)\}/g), (m) => m[1]!).sort()
    }
    const demoIds = new Set(Object.values(DEMO_ACCOUNTS))
    expect(seed.notifications.length).toBeGreaterThanOrEqual(25)
    for (const n of seed.notifications) {
      expect(demoIds.has(n.userId)).toBe(true)
      expect(Object.keys(n.payload).sort(), `${n.id} ${n.type}`).toEqual(keysOf(n.type))
      expect(n.href?.startsWith('/')).toBe(true)
      expect(Date.parse(n.createdAt)).toBeLessThanOrEqual(DEMO_NOW_MS)
      if (n.readAt) expect(Date.parse(n.readAt)).toBeGreaterThanOrEqual(Date.parse(n.createdAt))
      expect(NOTIFICATION_TYPES).toContain(n.type)
    }
    for (const userId of demoIds) {
      expect(
        count(seed.notifications, (n) => n.userId === userId),
        userId,
      ).toBeGreaterThanOrEqual(2)
      expect(
        count(seed.notifications, (n) => n.userId === userId && !n.readAt),
        userId,
      ).toBeGreaterThanOrEqual(1)
    }
    expect(new Set(seed.notifications.map((n) => n.type)).size).toBeGreaterThanOrEqual(10)
  })

  it('gives Aline 7 favourites, 6 recently viewed and 3 saved searches', () => {
    const aline = DEMO_ACCOUNTS.buyer
    const favorites = seed.favorites.filter((f) => f.userId === aline)
    expect(favorites).toHaveLength(7)
    expect(count(favorites, (f) => f.listingType === 'car')).toBe(5)
    expect(count(favorites, (f) => f.listingType === 'part')).toBe(2)
    const listings = new Map<ID, CarListing | PartListing>(
      [...seed.cars, ...seed.parts].map((l) => [l.id, l]),
    )
    for (const f of seed.favorites) {
      const listing = listings.get(f.listingId)!
      expect(listing.status).toBe('published')
      expect(Date.parse(f.createdAt)).toBeGreaterThan(Date.parse(listing.publishedAt!))
    }
    expect(new Set(favorites.map((f) => f.listingId)).size).toBe(7)

    const viewed = seed.recentlyViewed.filter((v) => v.userId === aline)
    expect(viewed).toHaveLength(6)
    expect(new Set(viewed.map((v) => v.listingId)).size).toBe(6)
    for (const v of viewed) expect(listings.has(v.listingId)).toBe(true)

    const searches = seed.savedSearches.filter((s) => s.userId === aline)
    expect(searches).toHaveLength(3)
    expect(count(searches, (s) => s.alertEnabled)).toBe(1)
    const carKeys = [
      'q',
      'make',
      'model',
      'gen',
      'variant',
      'cond',
      'pmin',
      'pmax',
      'cur',
      'ymin',
      'ymax',
      'kmin',
      'kmax',
      'fuel',
      'tx',
      'emin',
      'emax',
      'body',
      'drive',
      'col',
      'dist',
      'seller',
      'verified',
      'neg',
      'featured',
    ]
    const partKeys = [
      'q',
      'cat',
      'sub',
      'brand',
      'pcond',
      'origin',
      'pmin',
      'pmax',
      'cur',
      'avail',
      'seller',
      'verified',
      'dist',
      'vmake',
      'vmodel',
      'vyear',
      'vvariant',
      'univ',
    ]
    for (const s of searches) {
      const params = new URLSearchParams(s.query)
      for (const key of params.keys())
        expect(s.category === 'car' ? carKeys : partKeys).toContain(key)
      expect(Date.parse(s.lastViewedAt)).toBeLessThan(DEMO_NOW_MS)
      if (s.category === 'car') {
        const matcher = carMatcher(s.query)
        const fresh = count(
          seed.cars,
          (c) => matcher(c) && Date.parse(c.publishedAt!) > Date.parse(s.lastViewedAt),
        )
        expect(fresh, s.label).toBeGreaterThanOrEqual(1)
        expect(fresh, s.label).toBeLessThanOrEqual(4)
      } else {
        const fresh = count(
          seed.parts,
          (p) =>
            p.status === 'published' &&
            p.categoryId === 'cat-brakes' &&
            p.fitments.some(
              (f) =>
                f.variantId.startsWith('var-toyota-rav4-xa50-') &&
                f.yearFrom <= 2019 &&
                f.yearTo >= 2019,
            ) &&
            Date.parse(p.publishedAt!) > Date.parse(s.lastViewedAt),
        )
        expect(fresh).toBeGreaterThanOrEqual(1)
        expect(fresh).toBeLessThanOrEqual(4)
      }
    }
    // the car searches in the seed are in RWF major units
    expect(searches.some((s) => s.query.includes('pmax=35000000'))).toBe(true)
    expect(rwfOf({ amountMinor: 100, currency: 'USD' })).toBe(1450)
  })

  it('has the admin settings and the image credits', () => {
    expect(seed.settings).toEqual({
      moderationMode: 'all_listings',
      listingExpiryDays: 60,
      staleStockDays: 7,
      fxRwfPerUsd: 1450,
      termsVersion: TERMS_VERSION,
      documentLinkMinutes: 5,
      deletionGraceDays: 30,
      staffTwoStepRequired: true,
    })
    const credited = new Set(seed.imageCredits.map((c) => c.id))
    if (Object.keys(IMAGE_MANIFEST).length > 0) {
      expect(seed.imageCredits.length).toBeGreaterThan(30)
      for (const assets of Object.values(IMAGE_MANIFEST))
        for (const a of assets) expect(credited.has(a.creditId)).toBe(true)
    }
  })
})

describe('referential integrity', () => {
  it('resolves every id the rows point at', () => {
    const users = indexBy(seed.users)
    const businesses = indexBy(seed.businesses)
    const locations = indexBy(seed.locations)
    const variants = indexBy(seed.variants)
    const categories = indexBy(seed.partCategories)
    const catalogue = indexBy(seed.partCatalog)
    const cars = indexBy(seed.cars)
    const parts = indexBy(seed.parts)
    const members = new Set(seed.members.map((m) => `${m.businessId}|${m.userId}`))
    const listingOf = (type: string, id: ID) => (type === 'car' ? cars.get(id) : parts.get(id))

    for (const user of seed.users) expect(locations.has(user.locationId)).toBe(true)
    for (const biz of seed.businesses) {
      expect(users.has(biz.ownerUserId)).toBe(true)
      expect(locations.has(biz.locationId)).toBe(true)
    }
    for (const car of seed.cars) {
      expect(users.has(car.sellerUserId)).toBe(true)
      expect(variants.has(car.variantId)).toBe(true)
      expect(locations.has(car.locationId)).toBe(true)
      if (car.businessId) {
        expect(businesses.has(car.businessId)).toBe(true)
        // the lister is the owner or a member of the business
        expect(members.has(`${car.businessId}|${car.sellerUserId}`)).toBe(true)
      }
    }
    for (const part of seed.parts) {
      expect(users.has(part.sellerUserId)).toBe(true)
      expect(categories.has(part.categoryId)).toBe(true)
      expect(categories.get(part.subcategoryId!)?.parentId).toBe(part.categoryId)
      expect(locations.has(part.pickupLocationId)).toBe(true)
      if (part.catalogPartId) expect(catalogue.has(part.catalogPartId)).toBe(true)
      if (part.businessId) {
        expect(businesses.has(part.businessId)).toBe(true)
        expect(members.has(`${part.businessId}|${part.sellerUserId}`)).toBe(true)
      } else {
        expect(users.get(part.sellerUserId)?.role).toBe('individual_seller')
      }
    }
    for (const e of seed.enquiries) expect(listingOf(e.listingType, e.listingId)).toBeDefined()
    for (const r of seed.reports) expect(listingOf(r.listingType, r.listingId)).toBeDefined()
    for (const p of seed.promotions) {
      expect(listingOf(p.listingType, p.listingId)).toBeDefined()
      expect(users.has(p.requestedByUserId)).toBe(true)
    }
    for (const v of seed.verificationCases) {
      expect((v.subjectType === 'business' ? businesses : users).has(v.subjectId)).toBe(true)
    }
    for (const f of [...seed.favorites, ...seed.recentlyViewed]) {
      expect(users.has(f.userId)).toBe(true)
      expect(listingOf(f.listingType, f.listingId)).toBeDefined()
    }
    for (const s of seed.savedSearches) expect(users.has(s.userId)).toBe(true)
    for (const n of seed.notifications) expect(users.has(n.userId)).toBe(true)
    for (const r of seed.reviews) expect(businesses.has(r.businessId)).toBe(true)
    for (const row of seed.auditLogs) {
      const type = row.targetType
      if (type === 'car') expect(cars.has(row.targetId)).toBe(true)
      if (type === 'part') expect(parts.has(row.targetId)).toBe(true)
      if (type === 'user') expect(users.has(row.targetId)).toBe(true)
      if (type === 'verification_case')
        expect(seed.verificationCases.some((c) => c.id === row.targetId)).toBe(true)
      if (type === 'vehicle_variant') expect(variants.has(row.targetId)).toBe(true)
      if (type === 'vehicle_model')
        expect(seed.models.some((m) => m.id === row.targetId)).toBe(true)
      if (type === 'part_category') expect(categories.has(row.targetId)).toBe(true)
      if (type === 'part_catalog_entry') expect(catalogue.has(row.targetId)).toBe(true)
    }
  })
})
