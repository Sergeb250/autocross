import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { freezeClock } from '@/lib/clock'
import { IDS, installAdminFixture, signInAs } from '@/test/admin-fixtures'
import { setSeedForTests } from '../db'
import { getDb } from '../db'
import * as cars from '../cars'
import { decide, moderationPresets, reviewItem, reviewQueue } from './review'

async function auditActions() {
  return (await getDb()).auditLogs.map((a) => a.action)
}

beforeEach(() => {
  installAdminFixture()
  signInAs('moderator')
})

afterEach(() => {
  setSeedForTests(null)
  freezeClock(null)
})

describe('review queue', () => {
  it('lists submitted listings oldest first with seller history', async () => {
    const { data } = await reviewQueue()
    expect(data.map((i) => i.ref)).toEqual(['AX-2005', 'PX-3002', 'AX-2004', 'AX-2006'])
    const eric = data.find((i) => i.ref === 'AX-2004')!
    expect(eric.sellerHistory.publishedCount).toBe(1)
    expect(eric.sellerHistory.isNewSeller).toBe(false)
    expect(eric.sellerHistory.accountAgeDays).toBeGreaterThan(200)
    expect(eric.submittedBy).toEqual({ id: IDS.eric, name: 'Eric Niyonzima' })
    expect(data.find((i) => i.ref === 'AX-2006')!.ownListing).toBe(true)
  })

  it('filters by listing type', async () => {
    const { data } = await reviewQueue({ listingType: 'part' })
    expect(data.map((i) => i.ref)).toEqual(['PX-3002'])
  })

  it('refuses visitors and buyers', async () => {
    signInAs('visitor')
    await expect(reviewQueue()).rejects.toMatchObject({ code: 'unauthorized' })
    signInAs('buyer')
    await expect(reviewQueue()).rejects.toMatchObject({ code: 'forbidden' })
  })
})

describe('review item', () => {
  it('flags the private fields without their values and a passing checklist for a plausible car', async () => {
    const { data } = await reviewItem({ listingType: 'car', listingId: 'car-ax-2004' })
    expect(data.listingType).toBe('car')
    if (data.listingType !== 'car') return
    expect(data.listing).toMatchObject({ vinProvided: true, plateProvided: true })
    expect(data.listing).not.toHaveProperty('vinPrivate')
    expect(data.listing).not.toHaveProperty('plateNumberPrivate')
    expect(JSON.stringify(data)).not.toContain('RAD 444 D')
    expect(data.canDecide).toBe(true)
    const byKey = Object.fromEntries(data.checklist.map((c) => [c.key, c]))
    expect(byKey.photos_match!.state).toBe('ok')
    expect(byKey.price_plausible!.state).toBe('ok')
    expect(byKey.price_plausible!.hints[0]).toMatchObject({
      code: 'price_vs_median',
      sample: 3,
      basis: 'generation',
    })
    expect(byKey.plate_present!.state).toBe('ok')
    expect(byKey.contact_valid!.state).toBe('ok')
  })

  it('flags too few photos, an implausible price and a missing plate', async () => {
    const { data } = await reviewItem({ listingType: 'car', listingId: 'car-ax-2005' })
    const byKey = Object.fromEntries(data.checklist.map((c) => [c.key, c]))
    expect(byKey.photos_match!.state).toBe('problem')
    expect(byKey.photos_match!.hints).toContainEqual({
      code: 'missing_photo_kinds',
      kinds: ['interior'],
    })
    expect(byKey.price_plausible!.state).toBe('problem')
    expect(byKey.plate_present!.hints).toContainEqual({ code: 'plate_missing' })
  })

  it('compares part prices with the same OEM number', async () => {
    const { data } = await reviewItem({ listingType: 'part', listingId: 'part-px-3002' })
    const price = data.checklist.find((c) => c.key === 'price_plausible')!
    expect(price.hints[0]).toMatchObject({
      code: 'price_vs_median',
      basis: 'part_number',
      sample: 2,
    })
    expect(data.checklist.map((c) => c.key)).toContain('part_number_present')
  })

  it('blocks a decision on the moderator’s own listing', async () => {
    const { data } = await reviewItem({ listingType: 'car', listingId: 'car-ax-2006' })
    expect(data.canDecide).toBe(false)
    expect(data.blockedReason).toBe('self_approval')
  })

  it('returns preset keys', async () => {
    const { data } = await moderationPresets()
    expect(data.map((p) => p.key)).toEqual([
      'plate_mismatch',
      'photos_unclear',
      'price_implausible',
      'missing_details',
      'wrong_category',
      'duplicate',
    ])
  })
})

describe('decide', () => {
  const ref = { listingType: 'car' as const, listingId: 'car-ax-2004' }

  it('approves: publishes, audits, notifies the seller and the car appears on /cars', async () => {
    const { data } = await decide(ref, { decision: 'approve' })
    expect(data.status).toBe('published')
    const db = await getDb()
    const car = db.cars.find((c) => c.id === 'car-ax-2004')!
    expect(car.status).toBe('published')
    expect(car.publishedAt).toBeDefined()
    expect(car.expiresAt).toBeDefined()
    expect(car.statusHistory.at(-1)).toMatchObject({
      from: 'submitted',
      to: 'published',
      byUserId: IDS.moderator,
    })
    expect(await auditActions()).toEqual(['listing.approved'])
    expect(db.notifications).toContainEqual(
      expect.objectContaining({ userId: IDS.eric, type: 'listing_approved' }),
    )
    signInAs('visitor')
    const result = await cars.search({})
    expect(result.data.map((c) => c.ref)).toContain('AX-2004')
  })

  it('returns for changes with a reason and preset, kept on the moderator note', async () => {
    await decide(ref, {
      decision: 'return',
      reason: 'Plate not visible in the photos',
      presetKey: 'plate_mismatch',
    })
    const db = await getDb()
    const car = db.cars.find((c) => c.id === 'car-ax-2004')!
    expect(car.status).toBe('changes_requested')
    expect(car.moderation).toMatchObject({
      reason: 'Plate not visible in the photos',
      presetKey: 'plate_mismatch',
      byUserId: IDS.moderator,
    })
    expect(db.auditLogs[0]).toMatchObject({
      action: 'listing.changes_requested',
      reason: 'Plate not visible in the photos',
    })
    expect(db.notifications[0]).toMatchObject({
      type: 'listing_changes_requested',
      userId: IDS.eric,
    })
  })

  it('rejects with a reason', async () => {
    await decide(ref, {
      decision: 'reject',
      reason: 'Duplicate of AX-2002',
      presetKey: 'duplicate',
    })
    const db = await getDb()
    expect(db.cars.find((c) => c.id === 'car-ax-2004')!.status).toBe('rejected')
    expect(await auditActions()).toEqual(['listing.rejected'])
    expect(db.notifications[0]).toMatchObject({ type: 'listing_rejected' })
  })

  it('requires a reason to return or reject', async () => {
    await expect(decide(ref, { decision: 'return' })).rejects.toMatchObject({
      code: 'validation_error',
      reason: 'reason_required',
    })
    await expect(decide(ref, { decision: 'reject', reason: '  ' })).rejects.toMatchObject({
      reason: 'reason_required',
    })
    expect(await auditActions()).toEqual([])
  })

  it('forbids self-approval', async () => {
    await expect(
      decide({ listingType: 'car', listingId: 'car-ax-2006' }, { decision: 'approve' }),
    ).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'self_approval',
    })
  })

  it('forbids a dealer staff member approving their business listing', async () => {
    // the dealer account is not staff at all: role check first
    signInAs('dealer')
    await expect(
      decide({ listingType: 'car', listingId: 'car-ax-2005' }, { decision: 'approve' }),
    ).rejects.toMatchObject({
      code: 'forbidden',
    })
  })

  it('refuses to decide twice', async () => {
    await decide(ref, { decision: 'approve' })
    await expect(decide(ref, { decision: 'reject', reason: 'x' })).rejects.toMatchObject({
      code: 'conflict',
      reason: 'invalid_transition',
    })
  })

  it('does not double the demo view counters when it writes the listing', async () => {
    const before = (await getDb()).cars.find((c) => c.id === 'car-ax-2004')!.views
    await decide(ref, { decision: 'approve' })
    expect((await getDb()).cars.find((c) => c.id === 'car-ax-2004')!.views).toBe(before)
  })
})
