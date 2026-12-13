import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS, DEMO_NOW_MS } from '@/config/demo'
import { MINUTE } from '@/lib/clock'
import { useAppStore } from '@/store/app-store'
import { ApiError, apiErrorKey, call, shouldFail } from './api'
import * as cars from './cars'
import { getDb } from './db'
import * as enquiries from './enquiries'
import * as favorites from './favorites'
import * as media from './media'
import * as recentlyViewed from './recently-viewed'
import * as reports from './reports'
import * as savedSearches from './saved-searches'
import * as settings from './settings'
import { actAs, advanceClock, resetServices } from './testing/harness'

beforeEach(() => {
  resetServices()
})

describe('framework', () => {
  it('fails service calls listed in sessionStorage autocross:fail', async () => {
    sessionStorage.setItem('autocross:fail', 'cars.search, parts.*')
    expect(shouldFail('cars.search')).toBe(true)
    expect(shouldFail('parts.get')).toBe(true)
    expect(shouldFail('cars.get')).toBe(false)
    await expect(cars.search()).rejects.toMatchObject({ code: 'internal', status: 500 })
    await expect(cars.get('car-1')).resolves.toBeTruthy()
    sessionStorage.setItem('autocross:fail', '*')
    await expect(cars.get('car-1')).rejects.toBeInstanceOf(ApiError)
  })

  it('wraps unexpected errors and maps codes to dictionary keys', async () => {
    const error = await call('test.crash', () => {
      throw new Error('boom')
    }).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).toJSON()).toEqual({ code: 'internal', message: 'boom' })
    expect(apiErrorKey(new ApiError('unauthorized', 'x'))).toBe('errors.unauthorized')
    expect(apiErrorKey(new Error('x'))).toBe('errors.generic')
  })

  it('reports validation issues with paths', async () => {
    const error = (await cars.search({ page: -1 }).catch((e: unknown) => e)) as ApiError
    expect(error.code).toBe('validation_error')
    expect(error.details).toMatchObject({ issues: [{ path: 'page' }] })
  })

  it('merges the seed with the overlay and memoises the view', async () => {
    const first = await getDb()
    expect(await getDb()).toBe(first)
    actAs('buyer')
    await favorites.add({ listingType: 'car', listingId: 'car-3' })
    const second = await getDb()
    expect(second).not.toBe(first)
    expect(second.favorites.filter((f) => f.userId === DEMO_ACCOUNTS.buyer)).toHaveLength(3)
    expect(useAppStore.getState().data.lists.favorites[DEMO_ACCOUNTS.buyer]).toHaveLength(3)
  })
})

describe('favorites', () => {
  it('needs a login to change or list, and returns [] ids for visitors', async () => {
    expect((await favorites.ids()).data).toEqual([])
    await expect(favorites.add({ listingType: 'car', listingId: 'car-1' })).rejects.toMatchObject({
      code: 'unauthorized',
    })
    await expect(favorites.list()).rejects.toMatchObject({ code: 'unauthorized' })
  })

  it('adds idempotently, lists newest first (sold cars included) and removes', async () => {
    actAs('buyer')
    await favorites.add({ listingType: 'part', listingId: 'part-1' })
    await favorites.add({ listingType: 'part', listingId: 'part-1' })
    const list = (await favorites.list()).data
    expect(list.map((f) => f.listingId)).toEqual(['part-1', 'car-1', 'car-7'])
    expect(list[2]!.listing.listingType === 'car' && list[2]!.listing.listing.status).toBe('sold')
    expect((await favorites.remove({ listingType: 'car', listingId: 'car-1' })).data.removed).toBe(true)
    expect((await favorites.remove({ listingType: 'car', listingId: 'car-1' })).data.removed).toBe(false)
    expect((await favorites.ids()).data).toEqual([
      { listingType: 'part', listingId: 'part-1' },
      { listingType: 'car', listingId: 'car-7' },
    ])
  })

  it('cannot favorite a listing the user cannot see', async () => {
    actAs('buyer')
    await expect(favorites.add({ listingType: 'car', listingId: 'car-5' })).rejects.toMatchObject({
      code: 'not_found',
    })
  })
})

describe('saved searches', () => {
  it('counts matches published after lastViewedAt and resets on markViewed', async () => {
    actAs('buyer')
    const [search] = (await savedSearches.list()).data
    // RAV4s: car-8 (1 day ago) is new; car-1 (5 days) and car-2 (20 days) were seen
    expect(search).toMatchObject({ newMatchCount: 1, totalCount: 3, href: '/cars?make=toyota&model=rav4' })
    advanceClock(MINUTE)
    expect((await savedSearches.markViewed(search!.id)).data.newMatchCount).toBe(0)
  })

  it('creates with an automatic label and a canonical query, and rejects duplicates', async () => {
    actAs('buyer')
    const created = (
      await savedSearches.create({ category: 'car', query: '?ymin=2018&model=rav4&make=toyota&pmax=30000000&page=3' })
    ).data
    expect(created.query).toBe('make=toyota&model=rav4&pmax=30000000&ymin=2018')
    // formatMoney keeps "RWF" and the amount together with a no-break space
    expect(created.label.replace(/\u00a0/g, ' ')).toBe('Toyota RAV4 · 2018+ · under RWF 30M')
    expect(created.totalCount).toBe(1)
    const duplicate = (await savedSearches
      .create({ category: 'car', query: 'make=toyota&model=rav4&ymin=2018&pmax=30000000' })
      .catch((e: unknown) => e)) as ApiError
    expect(duplicate.code).toBe('conflict')
    expect(duplicate.reason).toBe('already_saved')
  })

  it('labels part searches and updates alerts and labels', async () => {
    actAs('buyer')
    const created = (await savedSearches.create({ category: 'part', query: 'cat=brakes&brand=Bosch' })).data
    expect(created.label).toBe('Brakes · Bosch')
    const updated = (await savedSearches.update(created.id, { alertEnabled: true, label: 'Bosch brakes' })).data
    expect(updated).toMatchObject({ alertEnabled: true, label: 'Bosch brakes' })
    await expect(savedSearches.update(created.id, { label: '' })).rejects.toMatchObject({
      code: 'validation_error',
    })
    await savedSearches.remove(created.id)
    expect((await savedSearches.list()).data).toHaveLength(1)
  })

  it('keeps users apart', async () => {
    actAs('buyer', 'usr-olivier-hakizimana')
    expect((await savedSearches.list()).data).toEqual([])
    await expect(savedSearches.remove('ss-aline-rav4')).rejects.toMatchObject({ code: 'not_found' })
  })
})

describe('recently viewed', () => {
  it('dedupes, keeps the newest first, caps at 20 and counts a view', async () => {
    await recentlyViewed.record({ listingType: 'car', listingId: 'car-1' })
    advanceClock(MINUTE)
    await recentlyViewed.record({ listingType: 'part', listingId: 'part-1' })
    advanceClock(2 * MINUTE)
    await recentlyViewed.record({ listingType: 'car', listingId: 'car-1' })
    const list = (await recentlyViewed.list()).data
    expect(list.map((r) => r.listingId)).toEqual(['car-1', 'part-1'])
    expect((await cars.get('car-1')).data.views).toBe(102)
  })

  it('does not record hidden listings and keeps visitors and users apart', async () => {
    expect((await recentlyViewed.record({ listingType: 'car', listingId: 'car-5' })).data.recorded).toBe(false)
    await recentlyViewed.record({ listingType: 'car', listingId: 'car-2' })
    actAs('buyer')
    expect((await recentlyViewed.list()).data).toEqual([])
  })

  it('caps the list at 20 entries', async () => {
    const db = await getDb()
    const visitor = useAppStore.getState().visitorId
    const rows = Array.from({ length: 25 }, (_, i) => ({
      userId: visitor,
      listingType: 'car' as const,
      listingId: `missing-${i}`,
      viewedAt: new Date(DEMO_NOW_MS - (i + 1) * MINUTE).toISOString(),
    }))
    useAppStore.getState().writeData((w) => w.setList('recentlyViewed', visitor, rows))
    expect(db).toBeTruthy()
    await recentlyViewed.record({ listingType: 'car', listingId: 'car-3' })
    expect(useAppStore.getState().data.lists.recentlyViewed[visitor]).toHaveLength(20)
  })
})

describe('enquiries (contact taps)', () => {
  it('releases only public channels and merges repeat taps within 10 minutes', async () => {
    actAs('buyer')
    const first = (await enquiries.contact({ listingType: 'part', listingId: 'part-1', channel: 'whatsapp' })).data
    // Gikondo Brake & Clutch Centre only made WhatsApp public
    expect(first).toMatchObject({ whatsapp: '+250788200004', channels: ['whatsapp'], merged: false })
    expect(first.phone).toBeUndefined()

    advanceClock(9 * MINUTE)
    const second = (await enquiries.contact({ listingType: 'part', listingId: 'part-1', channel: 'whatsapp' })).data
    expect(second).toMatchObject({ merged: true, enquiryId: first.enquiryId })
    const merged = (await getDb()).enquiries.find((e) => e.id === first.enquiryId)!
    expect(merged.tapCount).toBe(2)

    // another channel is another enquiry
    const call = (await enquiries.contact({ listingType: 'part', listingId: 'part-1', channel: 'show_contacts' })).data
    expect(call.enquiryId).not.toBe(first.enquiryId)

    // 10 minutes after the LAST tap: a new enquiry
    advanceClock(9 * MINUTE + 10 * MINUTE + 1000)
    const later = (await enquiries.contact({ listingType: 'part', listingId: 'part-1', channel: 'whatsapp' })).data
    expect(later.merged).toBe(false)
    expect((await getDb()).enquiries).toHaveLength(3)
  })

  it('records visitor taps by device id and notifies the seller once', async () => {
    await enquiries.contact({ listingType: 'car', listingId: 'car-1', channel: 'call' })
    await enquiries.contact({ listingType: 'car', listingId: 'car-1', channel: 'call' })
    const db = await getDb()
    expect(db.enquiries).toHaveLength(1)
    expect(db.enquiries[0]).toMatchObject({ visitorId: useAppStore.getState().visitorId, tapCount: 2 })
    expect(db.enquiries[0]!.buyerUserId).toBeUndefined()
    expect(db.notifications.filter((n) => n.type === 'new_enquiry')).toHaveLength(1)
    expect((await cars.get('car-1')).data.contactTaps).toBe(5)
  })
})

describe('reports', () => {
  it('needs a login and allows one report per listing per user', async () => {
    const input = { listingType: 'car' as const, listingId: 'car-3', reason: 'wrong_price' as const, note: 'Price changed on the phone' }
    await expect(reports.create(input)).rejects.toMatchObject({ code: 'unauthorized' })
    actAs('buyer')
    const report = (await reports.create(input)).data
    expect(report).toMatchObject({ status: 'open', reporterUserId: DEMO_ACCOUNTS.buyer })
    const again = (await reports.create({ ...input, reason: 'scam_or_fraud' }).catch((e: unknown) => e)) as ApiError
    expect(again.code).toBe('conflict')
    expect(again.reason).toBe('already_reported')
    expect((await reports.hasReported(input)).data).toBe(true)
    actAs('buyer', 'usr-olivier-hakizimana')
    await expect(reports.create(input)).resolves.toBeTruthy()
  })
})

describe('media and settings', () => {
  const file = (name: string, type: string, size: number) =>
    new File([new Uint8Array(size)], name, { type })

  it('accepts jpg, png, webp and avif up to 8 MB with typed errors', () => {
    const result = media.validateFiles([
      file('front.jpg', 'image/jpeg', 1000),
      file('rear.avif', '', 1000),
      file('scan.pdf', 'application/pdf', 1000),
      file('huge.png', 'image/png', media.MAX_FILE_BYTES + 1),
    ])
    expect(result.accepted.map((f) => f.name)).toEqual(['front.jpg', 'rear.avif'])
    expect(result.errors).toEqual([
      { fileName: 'scan.pdf', code: 'file_type', messageKey: 'validation.fileType' },
      { fileName: 'huge.png', code: 'file_size', messageKey: 'validation.fileSize' },
    ])
  })

  it('scales the long edge down to 1600 px and never up', () => {
    expect(media.fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 })
    expect(media.fitWithin(1200, 1600)).toEqual({ width: 1200, height: 1600 })
  })

  it('uploads to IndexedDB for signed-in users only', async () => {
    const photo = file('front.webp', 'image/webp', 2048)
    await expect(media.upload(photo)).rejects.toMatchObject({ code: 'unauthorized' })
    actAs('individual_seller')
    await expect(media.upload(file('a.gif', 'image/gif', 10))).rejects.toMatchObject({
      code: 'validation_error',
      details: { reason: 'file_type' },
    })
    const uploaded = (await media.upload(photo, { kind: 'interior', sortOrder: 2 })).data
    expect(uploaded.url).toMatch(/^idb:ph-/)
    expect(uploaded).toMatchObject({ kind: 'interior', sortOrder: 2 })
    // jsdom Blobs do not survive fake-indexeddb's structured clone, so check the stored keys
    const { photoKeys } = await import('@/store/photo-store')
    const key = media.idbKeyOf(uploaded.url)!
    expect(await photoKeys()).toContain(key)
    expect((await media.remove(uploaded.url)).data.removed).toBe(true)
    expect(await photoKeys()).not.toContain(key)
    expect(await media.resolveUrl('/images/rav4-01-960.webp')).toBe('/images/rav4-01-960.webp')
  })

  it('exposes the public settings only', async () => {
    const data = (await settings.publicSettings()).data
    expect(data).toEqual({ listingExpiryDays: 60, staleStockDays: 7, fxRwfPerUsd: 1450, termsVersion: '2026-11' })
  })
})
