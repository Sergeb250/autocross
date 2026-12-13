import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS } from '@/config/demo'
import { useAppStore } from '@/store/app-store'
import { ALEXIS, createSellerFixture, photos } from '@/test/fixtures'
import { ApiError } from './api'
import * as business from './business'
import * as dashboard from './dashboard'
import { getDb } from './db'
import * as enquiries from './enquiries'
import * as listings from './listings'
import type { CarFieldsInput, PartFieldsInput } from './schemas'
import { actAs, resetServices } from './testing/harness'

beforeEach(() => {
  resetServices(createSellerFixture())
})

async function rejection(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise
  } catch (error) {
    if (error instanceof ApiError) return error
    throw error
  }
  throw new Error('expected a rejection')
}

const carInput = (extra: Partial<CarFieldsInput> = {}): CarFieldsInput => ({
  variantId: 'var-rav4-xa50-25',
  year: 2019,
  condition: 'used',
  mileageKm: 64_000,
  doors: 5,
  seats: 5,
  exteriorColour: { name: 'Pearl White', hex: '#F2F2EE', family: 'white' },
  interiorColour: { name: 'Black cloth', hex: '#1C1C1C', family: 'black' },
  price: { amountMinor: 28_000_000, currency: 'RWF' },
  negotiable: true,
  originCountry: 'jp',
  importStatus: 'imported_used',
  customsCleared: true,
  accidentHistory: 'none_reported',
  serviceHistory: 'partial',
  previousOwners: 1,
  vinPrivate: 'jtmbfrev10d099999',
  plateNumberPrivate: 'rad 777 b',
  description: { en: 'One owner, serviced in Kigali.', rw: '' },
  media: photos(4, 'new'),
  locationId: 'loc-kicukiro',
  viewingLocation: 'Kicukiro centre',
  ...extra,
})

const partInput = (extra: Partial<PartFieldsInput> = {}): PartFieldsInput => ({
  categoryId: 'cat-brakes',
  subcategoryId: 'cat-brake-pads',
  name: { en: 'Front brake pad set' },
  brand: 'Toyota Genuine',
  oemNumber: '04465-42180',
  condition: 'new',
  origin: 'oem',
  authenticity: 'genuine',
  countryOfManufacture: 'JP',
  price: { amountMinor: 45_000, currency: 'RWF' },
  quantity: 10,
  media: photos(1, 'pp'),
  pickupLocationId: 'loc-kicukiro-gikondo',
  fitments: [{ variantId: 'var-rav4-xa50-25', yearFrom: 2018, yearTo: 2024 }],
  ...extra,
})

describe('ownership', () => {
  it('stops a seller from editing or pausing another seller’s listing', async () => {
    actAs('individual_seller')
    const edit = await rejection(listings.updateCar('car-1', { mileageKm: 1 }))
    expect(edit.code).toBe('forbidden')
    expect(edit.reason).toBe('not_owner')
    const pause = await rejection(
      listings.changeStatus({ listingType: 'car', listingId: 'car-1' }, 'paused'),
    )
    expect(pause.code).toBe('forbidden')
    // a draft of someone else is not even visible
    actAs('dealer')
    expect((await rejection(listings.updateCar('car-5', { mileageKm: 1 }))).code).toBe('not_found')
  })

  it('lets a business member edit the business’s listing and keeps a published one published', async () => {
    actAs('dealer', ALEXIS)
    const updated = (
      await listings.updateCar('car-1', { price: { amountMinor: 28_900_000, currency: 'RWF' } })
    ).data
    expect(updated.status).toBe('published')
    expect(updated.price.amountMinor).toBe(28_900_000)
    expect(updated.vinPrivate).toBe('JTMBFREV10D012345')
    const db = await getDb()
    expect(db.auditLogs.at(-1)).toMatchObject({
      action: 'listing.edited',
      actorUserId: ALEXIS,
      targetId: 'car-1',
    })
  })

  it('lists own and business listings with private fields and the moderator note', async () => {
    actAs('dealer')
    const cars = (await listings.myListings({ listingType: 'car' })).data
    expect(cars.map((c) => c.id).sort()).toEqual([
      'car-1',
      'car-3',
      'car-4',
      'car-7',
      'car-8',
      'car-9',
    ])
    const returned = cars.find((c) => c.id === 'car-9')!
    expect(returned.moderation?.reason).toMatch(/Plate number/)
    expect(returned.allowedStatuses).toEqual(['submitted'])
    const onlyKacyiru = (
      await listings.myListings({
        listingType: 'car',
        businessId: 'biz-kacyiru-auto-studio',
        status: 'published',
      })
    ).data
    expect(onlyKacyiru.map((c) => c.id).sort()).toEqual(['car-1', 'car-3', 'car-8'])
    expect(
      (
        await rejection(
          listings.myListings({ listingType: 'car', businessId: 'biz-gikondo-brake-clutch' }),
        )
      ).code,
    ).toBe('forbidden')
  })
})

describe('create → submit', () => {
  it('creates a draft car with derived fields and submits it for review', async () => {
    actAs('individual_seller')
    const car = (await listings.createCar(carInput())).data
    expect(car).toMatchObject({
      ref: 'AX-1011',
      id: 'car-ax-1011',
      title: 'Toyota RAV4 2.5 GX',
      status: 'draft',
      engineCc: 2487,
      fuel: 'petrol',
      drive: 'awd',
      bodyType: 'suv',
      originCountry: 'JP',
      vinPrivate: 'JTMBFREV10D099999',
      plateNumberPrivate: 'RAD 777 B',
      description: { en: 'One owner, serviced in Kigali.' },
    })
    expect(car.slug).toBe('toyota-rav4-2-5-gx-2019-ax-1011')
    expect(car.businessId).toBeUndefined()
    const submitted = (await listings.submit({ listingType: 'car', listingId: car.id })).data
    expect(submitted.status).toBe('submitted')
    expect(submitted.statusHistory.map((s) => s.to)).toEqual(['draft', 'submitted'])
  })

  it('auto-approves a known seller in new_sellers_only mode', async () => {
    const seed = createSellerFixture()
    seed.settings.moderationMode = 'new_sellers_only'
    resetServices(seed)
    actAs('individual_seller')
    const car = (await listings.createCar(carInput())).data
    const result = (await listings.submit({ listingType: 'car', listingId: car.id })).data
    expect(result.status).toBe('published')
    expect(result.expiresAt).toBeDefined()
    const db = await getDb()
    expect(db.auditLogs.at(-1)).toMatchObject({
      action: 'listing.auto_approved',
      actorUserId: 'system',
    })
  })

  it('keeps a first-time seller in review in new_sellers_only mode', async () => {
    const seed = createSellerFixture()
    seed.settings.moderationMode = 'new_sellers_only'
    seed.cars = seed.cars.filter(
      (c) => c.sellerUserId !== DEMO_ACCOUNTS.individual_seller || c.status === 'draft',
    )
    seed.parts = seed.parts.filter((p) => p.sellerUserId !== DEMO_ACCOUNTS.individual_seller)
    resetServices(seed)
    actAs('individual_seller')
    const result = (await listings.submit({ listingType: 'car', listingId: 'car-5' })).data
    expect(result.status).toBe('submitted')
  })

  it('refuses an incomplete submission and validates the vehicle and year', async () => {
    actAs('individual_seller')
    const car = (await listings.createCar(carInput({ media: photos(2) }))).data
    const error = await rejection(listings.submit({ listingType: 'car', listingId: car.id }))
    expect(error.code).toBe('validation_error')
    expect(error.details).toMatchObject({ reason: 'incomplete', missing: ['photos'] })
    expect((await rejection(listings.createCar(carInput({ year: 2010 })))).reason).toBe(
      'year_out_of_range',
    )
    expect((await rejection(listings.createCar(carInput({ variantId: 'nope' })))).reason).toBe(
      'unknown_variant',
    )
  })

  it('creates a part under the seller’s business with SKU and fitment defaults', async () => {
    actAs('parts_shop')
    const part = (await listings.createPart(partInput())).data
    expect(part).toMatchObject({
      ref: 'PX-2207',
      businessId: 'biz-gikondo-brake-clutch',
      sku: 'PX-2207',
      status: 'draft',
      fitments: [{ source: 'seller_provided' }],
    })
    const submitted = (await listings.submit({ listingType: 'part', listingId: part.id })).data
    expect(submitted.status).toBe('submitted')
    expect(
      (
        await rejection(
          listings.createPart(
            partInput({
              fitments: [
                {
                  variantId: 'var-rav4-xa50-25',
                  yearFrom: 2018,
                  yearTo: 2020,
                  source: 'manufacturer_catalogue',
                },
              ],
            }),
          ),
        )
      ).reason,
    ).toBe('fitment_source')
  })
})

describe('owner status transitions', () => {
  it('pauses, resumes, sells and archives; refuses moves the workflow does not allow', async () => {
    actAs('individual_seller')
    const ref = { listingType: 'car' as const, listingId: 'car-2' }
    expect((await listings.changeStatus(ref, 'paused')).data.status).toBe('paused')
    expect((await listings.changeStatus(ref, 'published')).data.status).toBe('published')
    expect((await listings.changeStatus(ref, 'sold')).data.status).toBe('sold')
    expect((await rejection(listings.changeStatus(ref, 'paused'))).code).toBe('conflict')
    expect((await rejection(listings.updateCar('car-2', { mileageKm: 5 }))).reason).toBe(
      'not_editable',
    )
    expect((await listings.changeStatus(ref, 'archived')).data.status).toBe('archived')
    expect(
      (
        await rejection(
          listings.changeStatus({ listingType: 'car', listingId: 'car-10' }, 'out_of_stock'),
        )
      ).reason,
    ).toBe('parts_only')
  })

  it('renews an expiring listing by the expiry setting', async () => {
    actAs('individual_seller')
    const before = (await getDb()).cars.find((c) => c.id === 'car-10')!.expiresAt!
    const renewed = (await listings.renew({ listingType: 'car', listingId: 'car-10' })).data
    expect(renewed.status).toBe('published')
    expect(Date.parse(renewed.expiresAt!) - Date.parse(before)).toBe(60 * 86_400_000)
    expect(
      (await rejection(listings.renew({ listingType: 'car', listingId: 'car-2' }))).reason,
    ).toBe('not_renewable')
  })

  it('reports per-item results for bulk changes', async () => {
    actAs('individual_seller')
    const results = (
      await listings.bulkChangeStatus(
        [
          { listingType: 'car', listingId: 'car-2' },
          { listingType: 'car', listingId: 'car-1' },
          { listingType: 'car', listingId: 'car-5' },
        ],
        'paused',
      )
    ).data
    expect(results.map((r) => r.ok)).toEqual([true, false, false])
    expect(results[1]).toMatchObject({ code: 'forbidden', reason: 'not_owner' })
    expect(results[2]).toMatchObject({ code: 'conflict', reason: 'invalid_transition' })
  })
})

describe('stock rules', () => {
  it('moves a part to out of stock at 0 and back to published above 0', async () => {
    actAs('parts_shop')
    const zero = (await listings.updateStock('part-1', { quantity: 0 })).data
    expect(zero).toMatchObject({ status: 'out_of_stock', quantity: 0 })
    expect(zero.stockUpdatedAt).toBe('2026-12-11T16:00:00.000Z')
    const back = (await listings.updateStock('part-1', { quantity: 4 })).data
    expect(back).toMatchObject({ status: 'published', quantity: 4 })
    const off = (await listings.updateStock('part-1', { inStock: false })).data
    expect(off).toMatchObject({ status: 'out_of_stock', quantity: 4 })
    // a part under review keeps its status
    expect((await listings.updateStock('part-6', { quantity: 0 })).data.status).toBe('submitted')
    actAs('individual_seller')
    expect((await rejection(listings.updateStock('part-1', { quantity: 1 }))).code).toBe(
      'forbidden',
    )
  })
})

describe('drafts', () => {
  it('saves, resumes, reuses the edit-mode draft and deletes on create', async () => {
    actAs('individual_seller')
    const first = (
      await listings.saveDraft({ listingType: 'car', step: 1, values: { make: 'toyota' } })
    ).data
    const again = (
      await listings.saveDraft({
        id: first.id,
        listingType: 'car',
        step: 2,
        values: { make: 'toyota', year: 2019 },
      })
    ).data
    expect(again.id).toBe(first.id)
    expect((await listings.getDraft(first.id)).data).toMatchObject({
      step: 2,
      values: { year: 2019 },
    })
    const edit1 = (
      await listings.saveDraft({ listingType: 'car', listingId: 'car-2', step: 0, values: {} })
    ).data
    const edit2 = (
      await listings.saveDraft({ listingType: 'car', listingId: 'car-2', step: 3, values: {} })
    ).data
    expect(edit2.id).toBe(edit1.id)
    const mine = (await listings.myListings({ listingType: 'car' })).data
    expect(mine.find((c) => c.id === 'car-2')?.draftId).toBe(edit1.id)
    expect((await listings.listDrafts()).data).toHaveLength(2)
    await listings.createCar(carInput(), { draftId: first.id })
    expect((await listings.listDrafts()).data.map((d) => d.id)).toEqual([edit1.id])
    actAs('dealer')
    expect((await rejection(listings.getDraft(edit1.id))).code).toBe('not_found')
    actAs('individual_seller')
    await listings.deleteDraft(edit1.id)
    expect((await listings.listDrafts()).data).toEqual([])
  })
})

describe('dashboard', () => {
  it('computes the KPIs, series, needs attention and latest enquiries', async () => {
    actAs('dealer')
    const overview = (await dashboard.overview({ businessId: 'biz-kacyiru-auto-studio' })).data
    expect(overview.kpis.views30d).toEqual({ value: 300, previous: 150, delta: 150, change: 1 })
    expect(overview.kpis.contactTaps30d).toEqual({
      value: 30,
      previous: 60,
      delta: -30,
      change: -0.5,
    })
    // car-1, car-3, car-8 published now; none of them was published 30 days ago
    expect(overview.kpis.activeListings).toMatchObject({ value: 3, previous: 0, change: null })
    expect(overview.series).toHaveLength(30)
    expect(overview.series.at(-1)).toMatchObject({ date: '2026-12-11', views: 10, contactTaps: 1 })
    expect(overview.needsAttention[0]).toMatchObject({
      kind: 'changes_requested',
      listingId: 'car-9',
    })
    expect(overview.latestEnquiries.map((e) => [e.id, e.buyerName])).toEqual([
      ['enq-1', 'Aline Uwase'],
      ['enq-2', null],
    ])
    actAs('individual_seller')
    const eric = (await dashboard.overview()).data
    expect(eric.needsAttention.some((i) => i.kind === 'expiring' && i.listingId === 'car-10')).toBe(
      true,
    )
  })

  it('lists performance rows with tap rates and handles promotion requests', async () => {
    actAs('dealer')
    const perf = (await dashboard.performance({ businessId: 'biz-kacyiru-auto-studio' })).data
    expect(perf.rows[0]).toMatchObject({
      listingId: 'car-1',
      views30d: 300,
      contactTaps30d: 30,
      tapRate: 0.1,
      featured: true,
      canRequestPromotion: false,
    })
    const promo = (
      await dashboard.requestPromotion({ listingType: 'car', listingId: 'car-3' }, { days: 14 })
    ).data
    expect(promo.status).toBe('requested')
    expect(
      (
        await rejection(
          dashboard.requestPromotion({ listingType: 'car', listingId: 'car-3' }, { days: 7 }),
        )
      ).reason,
    ).toBe('already_requested')
    expect(
      (
        await rejection(
          dashboard.requestPromotion({ listingType: 'car', listingId: 'car-9' }, { days: 7 }),
        )
      ).reason,
    ).toBe('not_published')
    const db = await getDb()
    expect(
      db.notifications.filter((n) => n.type === 'promotion_requested').map((n) => n.userId),
    ).toEqual([DEMO_ACCOUNTS.admin])
  })
})

describe('seller enquiries', () => {
  it('lets only the seller or business members update the status', async () => {
    actAs('dealer', ALEXIS)
    expect((await enquiries.updateEnquiryStatus('enq-1', 'contacted')).data.status).toBe(
      'contacted',
    )
    actAs('individual_seller')
    expect((await rejection(enquiries.updateEnquiryStatus('enq-1', 'closed'))).code).toBe(
      'forbidden',
    )
    expect((await enquiries.sellerEnquiries()).data.map((e) => e.id)).toEqual(['enq-3'])
    actAs('dealer')
    expect(
      (await enquiries.sellerEnquiries({ status: 'contacted' })).data.map((e) => e.id),
    ).toEqual(['enq-1'])
  })
})

describe('business', () => {
  it('shows the TIN to members only and lets owners and managers edit', async () => {
    actAs('buyer')
    expect((await business.getBusiness('biz-kacyiru-auto-studio')).data.tin).toBeUndefined()
    actAs('dealer', ALEXIS)
    const asStaff = (await business.getBusiness('biz-kacyiru-auto-studio')).data
    expect(asStaff).toMatchObject({ tin: '102345678', myRole: 'staff', canManage: false })
    expect(
      (await rejection(business.updateBusiness('biz-kacyiru-auto-studio', { address: 'KG 1 Ave' })))
        .reason,
    ).toBe('not_manager')
    actAs('dealer')
    const updated = (
      await business.updateBusiness('biz-kacyiru-auto-studio', {
        tin: '',
        publicChannels: ['whatsapp'],
      })
    ).data
    expect(updated.tin).toBeUndefined()
    expect(updated.publicChannels).toEqual(['whatsapp'])
  })

  it('invites, changes roles and never touches the owner', async () => {
    actAs('dealer')
    const invited = (
      await business.inviteMember('biz-kacyiru-auto-studio', {
        phone: '0788 555 123',
        role: 'staff',
      })
    ).data
    expect(invited).toMatchObject({ status: 'invited', phone: '+250788555123', name: null })
    expect(
      (
        await rejection(
          business.inviteMember('biz-kacyiru-auto-studio', {
            phone: '+250788555123',
            role: 'staff',
          }),
        )
      ).reason,
    ).toBe('already_member')
    await business.updateMemberRole('biz-kacyiru-auto-studio', ALEXIS, 'manager')
    const team = (await business.listMembers('biz-kacyiru-auto-studio')).data
    expect(team.map((m) => m.role)).toEqual(['owner', 'manager', 'staff'])
    expect(
      (await rejection(business.removeMember('biz-kacyiru-auto-studio', DEMO_ACCOUNTS.dealer)))
        .reason,
    ).toBe('owner')
    await business.removeMember('biz-kacyiru-auto-studio', invited.userId)
    expect((await business.listMembers('biz-kacyiru-auto-studio')).data).toHaveLength(2)
  })

  it('submits verification documents and notifies staff', async () => {
    actAs('dealer', 'usr-claude-mugisha')
    const before = (await business.myVerification()).data
    expect(before).toMatchObject({
      subjectId: 'biz-nyarutarama-motors',
      status: 'pending',
      canSubmit: true,
    })
    const kase = (
      await business.submitVerification({
        subjectType: 'business',
        subjectId: 'biz-nyarutarama-motors',
        documents: [{ label: 'RDB certificate', fileName: 'rdb.pdf' }],
      })
    ).data
    expect(kase.status).toBe('pending')
    const after = (await business.myVerification()).data
    expect(after).toMatchObject({ canSubmit: false, documents: [{ label: 'RDB certificate' }] })
    const db = await getDb()
    expect(db.notifications.filter((n) => n.type === 'verification_submitted')).toHaveLength(2)
    expect(useAppStore.getState().data.records.verificationCases[kase.id]).toBeDefined()
  })
})
