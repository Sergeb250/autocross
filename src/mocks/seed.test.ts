import { beforeAll, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS } from '@/config/demo'
import { type SeedDb } from '@/types'
import { IMAGE_MANIFEST } from './image-manifest'
import { createSeed } from './index'
import { count, indexBy } from './seed-test-utils'
import { ENGINE_CODES } from './vehicles'

let seed: SeedDb
let ms: number

beforeAll(() => {
  const start = performance.now()
  seed = createSeed()
  ms = performance.now() - start
})

describe('createSeed', () => {
  it('is deterministic and fast', () => {
    const again = createSeed()
    expect(JSON.stringify(again)).toBe(JSON.stringify(seed))
    expect(ms).toBeLessThan(2500)
  })

  it('has no placeholder text, exclamation marks or emoji in seller-written copy', () => {
    const texts: string[] = []
    for (const car of seed.cars)
      texts.push(...Object.values(car.description), ...Object.values(car.knownIssues))
    for (const part of seed.parts)
      texts.push(...Object.values(part.description), ...Object.values(part.wearNotes ?? {}))
    for (const b of seed.businesses) texts.push(...Object.values(b.description))
    for (const r of seed.reports) texts.push(r.note, r.resolution?.note ?? '')
    for (const r of seed.reviews) texts.push(r.comment)
    const joined = texts.join('\n')
    expect(joined.toLowerCase()).not.toContain('lorem')
    expect(joined).not.toContain('!')
    expect(joined).not.toMatch(/\p{Extended_Pictographic}/u)
    expect(JSON.stringify(seed).toLowerCase()).not.toContain('lorem')
  })
})

describe('locations', () => {
  it('has the 30 districts in the 5 provinces and the Kigali sectors', () => {
    const districts = seed.locations.filter((l) => !l.sector)
    expect(districts).toHaveLength(30)
    const perProvince = (p: string) => count(districts, (l) => l.province === p)
    expect([
      perProvince('kigali'),
      perProvince('northern'),
      perProvince('southern'),
      perProvince('eastern'),
      perProvince('western'),
    ]).toEqual([3, 5, 8, 7, 7])
    const sectorsOf = (district: string) =>
      seed.locations.filter((l) => l.district === district && l.sector).map((l) => l.sector)
    expect(sectorsOf('Gasabo')).toEqual(
      expect.arrayContaining([
        'Remera',
        'Kimihurura',
        'Kacyiru',
        'Kimironko',
        'Gisozi',
        'Kinyinya',
      ]),
    )
    expect(sectorsOf('Kicukiro')).toEqual(
      expect.arrayContaining(['Kicukiro', 'Niboye', 'Gikondo', 'Kanombe', 'Kagarama', 'Gatenga']),
    )
    expect(sectorsOf('Nyarugenge')).toEqual(
      expect.arrayContaining(['Nyarugenge', 'Muhima', 'Nyamirambo', 'Kimisagara', 'Gitega']),
    )
    for (const d of ['Musanze', 'Rubavu', 'Huye', 'Rwamagana', 'Nyagatare', 'Rusizi', 'Muhanga']) {
      expect(sectorsOf(d).length).toBeGreaterThanOrEqual(1)
    }
    const remera = seed.locations.find((l) => l.id === 'loc-gasabo-remera')
    expect(remera?.displayName).toBe('Remera, Gasabo')
    expect(new Set(seed.locations.map((l) => l.id)).size).toBe(seed.locations.length)
  })
})

describe('catalogue', () => {
  it('has the 16 makes, about 45 generations and about 80 variants', () => {
    expect(seed.makes.map((m) => m.name)).toEqual([
      'Toyota',
      'Lexus',
      'Nissan',
      'Mitsubishi',
      'Suzuki',
      'Subaru',
      'Mazda',
      'Honda',
      'Hyundai',
      'Kia',
      'Volkswagen',
      'Mercedes-Benz',
      'BMW',
      'Land Rover',
      'Isuzu',
      'BYD',
    ])
    expect(seed.models.length).toBeGreaterThanOrEqual(43)
    expect(seed.models.length).toBeLessThanOrEqual(50)
    expect(seed.variants.length).toBeGreaterThanOrEqual(78)
    expect(seed.variants.length).toBeLessThanOrEqual(92)
    const makeIds = new Set(seed.makes.map((m) => m.id))
    expect(seed.makes.every((m) => m.id === `make-${m.slug}`)).toBe(true)
    for (const model of seed.models) expect(makeIds.has(model.makeId)).toBe(true)
    // every photographed generation is a model id; image-targets keys are model ids exactly
    const modelIds = new Set(seed.models.map((m) => m.id))
    for (const key of Object.keys(IMAGE_MANIFEST).filter((k) => !k.startsWith('part-'))) {
      expect(modelIds.has(key)).toBe(true)
    }
    for (const model of seed.models) {
      expect(model.slug).not.toContain(model.generation.toLowerCase())
    }
  })

  it('shares the nameplate slug between generations', () => {
    const slugsOf = (name: string) => seed.models.filter((m) => m.name === name).map((m) => m.slug)
    expect(new Set(slugsOf('RAV4'))).toEqual(new Set(['rav4']))
    expect(seed.models.filter((m) => m.slug === 'rav4')).toHaveLength(2)
    expect(seed.models.filter((m) => m.slug === 'corolla')).toHaveLength(2)
  })

  it('carries engine codes only where they are certain', () => {
    const modelById = indexBy(seed.models)
    const expected = new Set(Object.values(ENGINE_CODES))
    let withCode = 0
    for (const variant of seed.variants) {
      const litres = variant.trim.match(/^(\d\.\d)/)?.[1] ?? ''
      const key = `${variant.modelId}|${variant.fuel}|${litres}`
      if (variant.engineCode) {
        withCode += 1
        expect(ENGINE_CODES[key], `${variant.id} must be on the whitelist`).toBe(variant.engineCode)
        expect(expected.has(variant.engineCode)).toBe(true)
      } else {
        expect(ENGINE_CODES[key], `${variant.id} should carry its known code`).toBeUndefined()
      }
      expect(modelById.has(variant.modelId)).toBe(true)
    }
    expect(withCode).toBeGreaterThanOrEqual(15)
    expect(seed.variants.find((v) => v.id === 'var-toyota-vitz-xp130-10-f')?.engineCode).toBe(
      '1KR-FE',
    )
    expect(seed.variants.find((v) => v.id === 'var-toyota-rav4-xa40-25-limited')?.engineCode).toBe(
      '2AR-FE',
    )
  })

  it('keeps electric variants consistent', () => {
    for (const v of seed.variants.filter((x) => x.fuel === 'electric')) {
      expect(v.engineCc).toBeNull()
      expect(v.batteryKwh).toBeGreaterThan(0)
    }
  })
})

describe('users and businesses', () => {
  it('has 25 users covering every role and the seven demo accounts', () => {
    expect(seed.users).toHaveLength(25)
    const roles = new Set(seed.users.map((u) => u.role))
    for (const role of [
      'buyer',
      'individual_seller',
      'dealer',
      'parts_shop',
      'moderator',
      'admin',
      'owner',
    ]) {
      expect(roles.has(role as never)).toBe(true)
    }
    const users = indexBy(seed.users)
    expect(users.get(DEMO_ACCOUNTS.buyer)).toMatchObject({
      name: 'Aline Uwase',
      role: 'buyer',
      locationId: 'loc-gasabo-remera',
    })
    expect(users.get(DEMO_ACCOUNTS.individual_seller)).toMatchObject({
      name: 'Eric Niyonzima',
      role: 'individual_seller',
    })
    expect(users.get(DEMO_ACCOUNTS.individual_seller)?.verification?.status).toBe('verified')
    expect(users.get(DEMO_ACCOUNTS.dealer)?.name).toBe('Jean Claude Habimana')
    expect(users.get(DEMO_ACCOUNTS.parts_shop)?.name).toBe('Grace Ingabire')
    expect(users.get(DEMO_ACCOUNTS.moderator)?.name).toBe('Patrick Nshimiyimana')
    expect(users.get(DEMO_ACCOUNTS.admin)?.name).toBe('Diane Mukamana')
    expect(
      count(
        seed.users,
        (u) => u.role === 'individual_seller' && u.verification?.status !== 'verified',
      ),
    ).toBeGreaterThanOrEqual(1)
    expect(new Set(seed.users.map((u) => u.preferredLanguage))).toEqual(new Set(['en', 'rw']))
    expect(count(seed.users, (u) => Boolean(u.email))).toBeGreaterThan(5)
    expect(seed.users.every((u) => u.status === 'active')).toBe(true)
    expect(new Set(seed.users.map((u) => u.id)).size).toBe(25)
    for (const u of seed.users) expect(u.id).toMatch(/^usr-[a-z]+(-[a-z]+)+$/)
  })

  it('uses valid, unique Rwandan phone numbers', () => {
    const phones = [...seed.users.map((u) => u.phone), ...seed.businesses.map((b) => b.phone)]
    for (const phone of phones) expect(phone).toMatch(/^\+250(78|79|72|73)\d{7}$/)
    expect(new Set(phones).size).toBe(phones.length)
    for (const b of seed.businesses) expect(b.whatsapp).toMatch(/^\+250(78|79|72|73)\d{7}$/)
  })

  it('has 12 businesses with the right mix and verification', () => {
    const b = seed.businesses
    expect(b).toHaveLength(12)
    expect(count(b, (x) => x.type === 'dealer')).toBe(5)
    expect(count(b, (x) => x.type === 'parts_shop')).toBe(5)
    expect(count(b, (x) => x.type === 'wholesaler')).toBe(2)
    expect(count(b, (x) => x.verification.status === 'verified')).toBe(8)
    expect(count(b, (x) => x.verification.status === 'pending')).toBe(2)
    expect(count(b, (x) => x.verification.status === 'unverified')).toBe(2)
    for (const x of b.filter((v) => v.verification.status === 'verified')) {
      expect(['business_registration', 'business_registration_premises']).toContain(
        x.verification.scope?.kind,
      )
      const checked = Date.parse(x.verification.scope!.checkedAt)
      expect(checked).toBeGreaterThanOrEqual(Date.parse('2026-10-01T00:00:00+02:00'))
      expect(checked).toBeLessThan(Date.parse('2026-12-01T00:00:00+02:00'))
      expect(x.verification.verifiedAt).toBe(x.verification.scope!.checkedAt)
    }
    const kacyiru = b.find((x) => x.name === 'Kacyiru Auto Studio')!
    expect(kacyiru.verification.scope?.checkedAt).toBe(
      new Date('2026-11-14T10:00:00+02:00').toISOString(),
    )
    expect(kacyiru.ownerUserId).toBe(DEMO_ACCOUNTS.dealer)
    expect(kacyiru.locationId).toBe('loc-gasabo-kacyiru')
    const gikondo = b.find((x) => x.name === 'Gikondo Brake & Clutch Centre')!
    expect(gikondo.ownerUserId).toBe(DEMO_ACCOUNTS.parts_shop)
    expect(gikondo.locationId).toBe('loc-kicukiro-gikondo')
    expect(new Set(b.map((x) => x.id)).size).toBe(12)
    for (const x of b) {
      expect(x.id).toBe(`biz-${x.slug}`)
      expect(x.monogram).toMatch(/^[A-Z]{2}$/)
      expect(x.description.en?.length).toBeGreaterThan(60)
      expect(x.status).toBe('active')
      expect(x.hours.length).toBeGreaterThan(4)
      if (x.tin) expect(x.tin).toMatch(/^\d{9}$/)
      expect(Date.parse(x.joinedAt)).toBeGreaterThanOrEqual(Date.parse('2025-01-01'))
    }
    expect(count(b, (x) => Boolean(x.description.rw))).toBeGreaterThanOrEqual(5)
    expect(count(b, (x) => x.tin !== undefined)).toBeGreaterThanOrEqual(9)
    expect(
      count(
        b,
        (x) =>
          x.publicChannels.length === 1 &&
          x.publicChannels[0] === 'whatsapp' &&
          x.type === 'dealer',
      ),
    ).toBe(1)
    expect(
      count(
        b,
        (x) =>
          x.publicChannels.length === 1 &&
          x.publicChannels[0] === 'call' &&
          x.type === 'parts_shop',
      ),
    ).toBe(1)
    expect(new Set(b.map((x) => x.locationId)).size).toBeGreaterThanOrEqual(8)
  })

  it('has members for owners, managers and staff', () => {
    const users = indexBy(seed.users)
    const businesses = indexBy(seed.businesses)
    for (const m of seed.members) {
      expect(users.has(m.userId)).toBe(true)
      expect(businesses.has(m.businessId)).toBe(true)
    }
    for (const biz of seed.businesses) {
      const owner = seed.members.find((m) => m.businessId === biz.id && m.role === 'owner')
      expect(owner?.userId).toBe(biz.ownerUserId)
    }
    const kimironko = seed.businesses.find((b) => b.name === 'Kimironko Car Centre')!
    expect(seed.members).toContainEqual(
      expect.objectContaining({
        businessId: kimironko.id,
        userId: DEMO_ACCOUNTS.dealer,
        role: 'manager',
      }),
    )
    expect(count(seed.members, (m) => m.role === 'staff')).toBeGreaterThanOrEqual(3)
  })

  it('computes ratings from the published reviews', () => {
    const rated = seed.businesses.filter((b) => b.rating)
    expect(rated).toHaveLength(7)
    for (const biz of rated) {
      const published = seed.reviews.filter(
        (r) => r.businessId === biz.id && r.status === 'published',
      )
      const avg =
        Math.round((published.reduce((s, r) => s + r.rating, 0) / published.length) * 10) / 10
      expect(biz.rating).toEqual({ avg, count: published.length })
    }
    const ratedIds = new Set(rated.map((b) => b.id))
    expect(seed.reviews.every((r) => ratedIds.has(r.businessId))).toBe(true)
    expect(seed.reviews).toHaveLength(26)
    expect(count(seed.reviews, (r) => r.status === 'pending')).toBe(3)
    const hidden = count(seed.reviews, (r) => r.status === 'hidden')
    expect(hidden).toBeGreaterThanOrEqual(1)
    expect(hidden).toBeLessThanOrEqual(2)
  })
})
