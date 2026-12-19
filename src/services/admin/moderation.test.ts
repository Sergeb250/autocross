import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEMO_NOW_MS } from '@/config/demo'
import { freezeClock } from '@/lib/clock'
import { IDS, installAdminFixture, isoIn, signInAs } from '@/test/admin-fixtures'
import { getDb, setSeedForTests } from '../db'
import * as cars from '../cars'
import * as promotions from './promotions'
import * as reports from './reports'
import * as reviews from './reviews'
import * as verification from './verification'

beforeEach(() => {
  installAdminFixture()
  signInAs('moderator')
})

afterEach(() => {
  setSeedForTests(null)
  freezeClock(null)
})

describe('reports', () => {
  it('lists open reports first with listing, reporter and open count', async () => {
    const { data } = await reports.list()
    expect(data.at(-1)!.id).toBe('rep-5')
    const rep1 = data.find((r) => r.id === 'rep-1')!
    expect(rep1.listing?.ref).toBe('AX-2001')
    expect(rep1.reporter?.name).toBe('Aline Uwase')
    expect(rep1.openReportsOnListing).toBe(2)
    expect((await reports.list({ status: 'dismissed' })).data.map((r) => r.id)).toEqual(['rep-5'])
  })

  it('dismisses: status, audit and reporter notification', async () => {
    const { data } = await reports.resolve('rep-3', { action: 'dismissed', note: 'Genuine part' })
    expect(data.status).toBe('dismissed')
    const db = await getDb()
    expect(db.auditLogs.map((a) => a.action)).toEqual(['report.dismissed'])
    expect(db.notifications).toEqual([
      expect.objectContaining({ userId: IDS.buyer, type: 'report_resolved' }),
    ])
  })

  it('warns the seller', async () => {
    await reports.resolve('rep-3', { action: 'seller_warned', note: 'Show the part number' })
    const db = await getDb()
    expect(db.reports.find((r) => r.id === 'rep-3')!.status).toBe('actioned')
    expect(db.auditLogs.map((a) => a.action)).toEqual(['report.seller_warned'])
    expect(db.notifications).toContainEqual(
      expect.objectContaining({
        userId: IDS.grace,
        type: 'report_received',
        payload: expect.objectContaining({ reason: 'counterfeit_part' }),
      }),
    )
  })

  it('takes a listing down: archived, every open report on it closed, reporters notified', async () => {
    await expect(reports.resolve('rep-1', { action: 'taken_down', note: ' ' })).rejects.toMatchObject({
      reason: 'reason_required',
    })
    await reports.resolve('rep-1', { action: 'taken_down', note: 'Fraudulent deposit request' })
    const db = await getDb()
    const car = db.cars.find((c) => c.id === 'car-ax-2001')!
    expect(car.status).toBe('archived')
    expect(car.moderation?.reason).toBe('Fraudulent deposit request')
    expect(db.reports.filter((r) => r.listingId === 'car-ax-2001').map((r) => r.status)).toEqual([
      'actioned',
      'actioned',
    ])
    expect(db.auditLogs.map((a) => a.action)).toEqual(['listing.taken_down'])
    const types = db.notifications.map((n) => `${n.type}:${n.userId}`)
    expect(types).toContain(`report_resolved:${IDS.buyer}`)
    expect(types).toContain(`report_resolved:${IDS.jeanPierre}`)
    expect(types).toContain(`listing_rejected:${IDS.dealer}`)
    signInAs('visitor')
    expect((await cars.search({})).data.map((c) => c.ref)).not.toContain('AX-2001')
  })

  it('refuses resolved reports and reports on one’s own listing', async () => {
    await expect(
      reports.resolve('rep-5', { action: 'dismissed', note: 'Checked again' }),
    ).rejects.toMatchObject({ code: 'conflict' })
    await expect(
      reports.resolve('rep-4', { action: 'dismissed', note: 'Checked the listing' }),
    ).rejects.toMatchObject({ reason: 'self_approval' })
    await expect(reports.resolve('rep-3', { action: 'dismissed', note: '' })).rejects.toMatchObject({
      reason: 'reason_required',
    })
  })
})

describe('verification', () => {
  it('lists pending cases with a subject summary', async () => {
    const { data } = await verification.list({ status: 'pending' })
    expect(data.map((c) => c.id)).toEqual(['ver-1', 'ver-2', 'ver-3'])
    expect(data[0]!.subject).toMatchObject({
      kind: 'business',
      name: 'Rubavu Lakeside Autos',
      verification: { status: 'pending' },
    })
  })

  it('opens a document through a 5-minute signed link and audits it', async () => {
    const { data } = await verification.openDocument('ver-1', 0)
    const expires = DEMO_NOW_MS + 5 * 60_000
    expect(data.url).toBe(`/signed/ver-1/rdb-certificate.pdf?expires=${Math.floor(expires / 1000)}`)
    expect(data.expiresAt).toBe(new Date(expires).toISOString())
    const db = await getDb()
    expect(db.auditLogs[0]).toMatchObject({
      action: 'verification.document_opened',
      targetId: 'ver-1',
    })
    await expect(verification.openDocument('ver-1', 5)).rejects.toMatchObject({ code: 'not_found' })
  })

  it('approval sets the public verification scope and notifies the owner', async () => {
    await verification.decide('ver-1', {
      decision: 'approve',
      scopeKind: 'business_registration_premises',
    })
    const db = await getDb()
    const business = db.businesses.find((b) => b.id === IDS.rubavu)!
    expect(business.verification).toMatchObject({
      status: 'verified',
      scope: { kind: 'business_registration_premises' },
    })
    expect(business.verification.verifiedAt).toBeDefined()
    expect(db.verificationCases.find((c) => c.id === 'ver-1')).toMatchObject({
      status: 'approved',
      reviewerId: IDS.moderator,
    })
    expect(db.auditLogs.map((a) => a.action)).toEqual(['verification.approved'])
    expect(db.notifications[0]).toMatchObject({
      type: 'verification_decided',
      payload: { status: 'approved' },
    })
  })

  it('approves an individual seller with the identity scope; rejects need a note', async () => {
    await expect(verification.decide('ver-2', { decision: 'reject' })).rejects.toMatchObject({
      reason: 'reason_required',
    })
    await verification.decide('ver-2', { decision: 'approve' })
    const user = (await getDb()).users.find((u) => u.id === IDS.fabrice)!
    expect(user.verification).toMatchObject({ status: 'verified', scope: { kind: 'identity' } })
    await expect(verification.decide('ver-2', { decision: 'approve' })).rejects.toMatchObject({
      reason: 'already_decided',
    })
  })

  it('reject marks the subject rejected; nobody verifies themselves', async () => {
    await verification.decide('ver-1', { decision: 'reject', note: 'Certificate expired' })
    expect((await getDb()).businesses.find((b) => b.id === IDS.rubavu)!.verification.status).toBe(
      'rejected',
    )
    await expect(verification.decide('ver-3', { decision: 'approve' })).rejects.toMatchObject({
      reason: 'self_approval',
    })
  })
})

describe('promotions (admin only)', () => {
  it('is closed to moderators', async () => {
    await expect(promotions.list()).rejects.toMatchObject({ code: 'forbidden', reason: 'section' })
  })

  it('approval activates the promotion and features the listing', async () => {
    signInAs('admin')
    const listed = await promotions.list()
    expect(listed.data[0]!.id).toBe('promo-1')
    expect(listed.data.find((p) => p.id === 'promo-2')!.status).toBe('ended')
    const endsAt = isoIn(14)
    const { data } = await promotions.approve('promo-1', { startsAt: isoIn(0), endsAt })
    expect(data.status).toBe('active')
    const db = await getDb()
    expect(db.cars.find((c) => c.id === 'car-ax-2007')!.featuredUntil).toBe(endsAt)
    expect(db.auditLogs.map((a) => a.action)).toEqual(['promotion.approved'])
    expect(db.notifications[0]).toMatchObject({
      userId: IDS.sandrine,
      type: 'promotion_decided',
      payload: { status: 'active' },
    })
    signInAs('visitor')
    expect((await cars.search({ featuredOnly: true })).data.map((c) => c.ref)).toEqual(['AX-2007'])
  })

  it('validates dates and declines', async () => {
    signInAs('admin')
    await expect(
      promotions.approve('promo-1', { startsAt: isoIn(5), endsAt: isoIn(1) }),
    ).rejects.toMatchObject({ code: 'validation_error' })
    await promotions.decline('promo-1', 'Listing photos too dark')
    const db = await getDb()
    expect(db.promotions.find((p) => p.id === 'promo-1')!.status).toBe('declined')
    expect(db.auditLogs.map((a) => a.action)).toEqual(['promotion.declined'])
    await expect(
      promotions.approve('promo-1', { startsAt: isoIn(0), endsAt: isoIn(3) }),
    ).rejects.toMatchObject({ code: 'conflict' })
  })
})

describe('business reviews', () => {
  it('publishes a pending review and recomputes the rating', async () => {
    const { data } = await reviews.pendingReviews()
    expect(data.length).toBeGreaterThan(0)
    const target = data[0]!
    await reviews.publishReview(target.id)
    const db = await getDb()
    expect(db.reviews.find((r) => r.id === target.id)!.status).toBe('published')
    expect(db.businesses.find((b) => b.id === target.businessId)!.rating?.count).toBeGreaterThan(0)
    expect(db.auditLogs.map((a) => a.action)).toEqual(['review.published'])
    await reviews.hideReview(target.id)
    expect((await getDb()).auditLogs.map((a) => a.action)).toEqual([
      'review.published',
      'review.hidden',
    ])
  })
})
