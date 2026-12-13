import { describe, expect, it } from 'vitest'
import type { CarListing } from '@/types'
import {
  applyTransition,
  canTransition,
  isTransitionAllowed,
  StatusTransitionError,
  type StatusActor,
} from './status'

const at = '2026-12-11T16:00:00.000Z'
const seller: StatusActor = { kind: 'user', userId: 'usr-eric', role: 'individual_seller', businessIds: [] }
const teamMember: StatusActor = { kind: 'user', userId: 'usr-staff', role: 'dealer', businessIds: ['biz-a'] }
const moderator: StatusActor = { kind: 'user', userId: 'usr-patrick', role: 'moderator', businessIds: [] }
const admin: StatusActor = { kind: 'user', userId: 'usr-diane', role: 'admin', businessIds: [] }
const stranger: StatusActor = { kind: 'user', userId: 'usr-x', role: 'dealer', businessIds: [] }
const system: StatusActor = { kind: 'system' }

type Subject = Pick<CarListing, 'status' | 'sellerUserId' | 'businessId' | 'statusHistory' | 'updatedAt' | 'publishedAt' | 'expiresAt' | 'moderation'>

function listing(status: CarListing['status'], sellerUserId = 'usr-eric', businessId?: string): Subject {
  return { status, sellerUserId, ...(businessId ? { businessId } : {}), statusHistory: [], updatedAt: at }
}

describe('status transitions', () => {
  it('follows the workflow graph', () => {
    expect(isTransitionAllowed('draft', 'submitted')).toBe(true)
    expect(isTransitionAllowed('draft', 'published')).toBe(false)
    expect(isTransitionAllowed('archived', 'published')).toBe(false)
    expect(canTransition(listing('draft'), 'published', seller)).toEqual({ ok: false, reason: 'invalid_transition' })
  })

  it('lets owners and their business team submit, pause and sell', () => {
    expect(canTransition(listing('draft'), 'submitted', seller).ok).toBe(true)
    expect(canTransition(listing('published', 'usr-owner', 'biz-a'), 'paused', teamMember).ok).toBe(true)
    expect(canTransition(listing('published'), 'sold', stranger)).toEqual({ ok: false, reason: 'not_owner' })
  })

  it('reserves moderation decisions for staff and needs reasons', () => {
    expect(canTransition(listing('submitted'), 'published', seller)).toEqual({ ok: false, reason: 'not_staff' })
    expect(canTransition(listing('submitted'), 'published', moderator).ok).toBe(true)
    expect(canTransition(listing('submitted'), 'changes_requested', moderator)).toEqual({
      ok: false,
      reason: 'reason_required',
    })
    expect(canTransition(listing('submitted'), 'rejected', admin, { reason: 'Duplicate listing' }).ok).toBe(true)
  })

  it('never allows self-approval, also for a staff member’s business', () => {
    expect(canTransition(listing('submitted', 'usr-patrick'), 'published', moderator)).toEqual({
      ok: false,
      reason: 'self_approval',
    })
    const staffDealer: StatusActor = { kind: 'user', userId: 'usr-diane', role: 'admin', businessIds: ['biz-a'] }
    expect(canTransition(listing('submitted', 'usr-other', 'biz-a'), 'published', staffDealer)).toEqual({
      ok: false,
      reason: 'self_approval',
    })
    expect(
      canTransition(listing('published', 'usr-patrick'), 'archived', moderator, { reason: 'x' }),
    ).toEqual({ ok: true }) // owner archiving their own listing is an owner action
  })

  it('lets staff take listings down with a reason; expiry is system-only', () => {
    expect(canTransition(listing('published'), 'archived', moderator)).toEqual({ ok: false, reason: 'reason_required' })
    expect(canTransition(listing('published'), 'archived', moderator, { reason: 'Stolen vehicle report' }).ok).toBe(true)
    expect(canTransition(listing('published'), 'expired', seller)).toEqual({ ok: false, reason: 'system_only' })
    expect(canTransition(listing('published'), 'expired', system).ok).toBe(true)
    expect(canTransition(listing('submitted'), 'published', system).ok).toBe(true)
    expect(canTransition(listing('submitted'), 'rejected', system).ok).toBe(false)
  })

  it('applies a transition with history, timestamps, expiry and the moderator note', () => {
    const returned = applyTransition(listing('submitted'), 'changes_requested', moderator, {
      at,
      reason: 'Plate number in the photos does not match the plate number field',
      presetKey: 'plate_mismatch',
    })
    expect(returned.change).toEqual({
      from: 'submitted',
      to: 'changes_requested',
      byUserId: 'usr-patrick',
      at,
      reason: 'Plate number in the photos does not match the plate number field',
    })
    expect(returned.listing.moderation).toMatchObject({ presetKey: 'plate_mismatch', byUserId: 'usr-patrick' })

    const resubmitted = applyTransition(returned.listing, 'submitted', seller, { at })
    const approved = applyTransition(resubmitted.listing, 'published', admin, { at, listingExpiryDays: 60 })
    expect(approved.listing.status).toBe('published')
    expect(approved.listing.publishedAt).toBe(at)
    expect(approved.listing.expiresAt).toBe('2027-02-09T16:00:00.000Z')
    expect(approved.listing.moderation).toBeUndefined()
    expect(approved.listing.statusHistory.map((c) => c.to)).toEqual(['changes_requested', 'submitted', 'published'])
  })

  it('throws a typed error when refused', () => {
    expect(() => applyTransition(listing('submitted', 'usr-patrick'), 'published', moderator, { at })).toThrow(
      StatusTransitionError,
    )
  })
})
