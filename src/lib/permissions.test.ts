import { describe, expect, it } from 'vitest'
import {
  adminSectionsFor,
  canAccessAdminSection,
  canApprove,
  canEditListing,
  canManageBusiness,
  canViewBusinessPrivate,
  canViewPrivateFields,
  effectiveCapabilities,
  hasCapability,
  ownsListing,
  type PermissionActor,
} from './permissions'

const dealer: PermissionActor = {
  userId: 'usr-dealer',
  role: 'dealer',
  memberships: [
    { businessId: 'biz-a', role: 'owner', status: 'active' },
    { businessId: 'biz-b', role: 'staff', status: 'active' },
    { businessId: 'biz-c', role: 'manager', status: 'invited' },
  ],
}
const moderator: PermissionActor = { userId: 'usr-mod', role: 'moderator', memberships: [] }
const buyer: PermissionActor = { userId: 'usr-buyer', role: 'buyer' }
const visitor: PermissionActor = { userId: null, role: 'visitor' }

describe('ownership guards', () => {
  it('owns own listings and listings of active businesses only', () => {
    expect(ownsListing(dealer, { sellerUserId: 'someone', businessId: 'biz-a' })).toBe(true)
    expect(ownsListing(dealer, { sellerUserId: 'someone', businessId: 'biz-c' })).toBe(false)
    expect(ownsListing(dealer, { sellerUserId: 'usr-dealer' })).toBe(true)
    expect(ownsListing(visitor, { sellerUserId: 'usr-dealer' })).toBe(false)
  })

  it('lets sellers edit only what they own', () => {
    expect(canEditListing(dealer, { sellerUserId: 'x', businessId: 'biz-b' })).toBe(true)
    expect(canEditListing(dealer, { sellerUserId: 'x', businessId: 'biz-z' })).toBe(false)
    // a buyer is not a seller, even on a listing that names them
    expect(canEditListing(buyer, { sellerUserId: 'usr-buyer' })).toBe(false)
  })

  it('shows VIN and plate to owners, their team and staff only', () => {
    const listing = { sellerUserId: 'usr-dealer', businessId: 'biz-a' }
    expect(canViewPrivateFields(dealer, listing)).toBe(true)
    expect(canViewPrivateFields(moderator, listing)).toBe(true)
    expect(canViewPrivateFields(buyer, listing)).toBe(false)
    expect(canViewPrivateFields(visitor, listing)).toBe(false)
  })

  it('never lets staff approve their own listing', () => {
    expect(canApprove(moderator, { sellerUserId: 'usr-dealer' })).toBe(true)
    expect(canApprove(moderator, { sellerUserId: 'usr-mod' })).toBe(false)
    expect(canApprove(dealer, { sellerUserId: 'other' })).toBe(false)
  })

  it('business privacy and management', () => {
    expect(canViewBusinessPrivate(dealer, 'biz-b')).toBe(true)
    expect(canViewBusinessPrivate(buyer, 'biz-b')).toBe(false)
    expect(canViewBusinessPrivate(moderator, 'biz-b')).toBe(true)
    expect(canManageBusiness(dealer, 'biz-a')).toBe(true)
    expect(canManageBusiness(dealer, 'biz-b')).toBe(false)
    expect(canManageBusiness(dealer, 'biz-c')).toBe(false)
  })

  it('admin sections by role', () => {
    expect(adminSectionsFor('moderator')).toEqual(['review', 'returns', 'reports', 'verification'])
    expect(adminSectionsFor('admin')).toHaveLength(12)
    expect(adminSectionsFor('owner')).toHaveLength(16)
    expect(canAccessAdminSection('admin', 'sensitive-settings')).toBe(false)
  })

  it('applies owner grants and revocations on top of the role defaults', () => {
    expect(hasCapability('moderator', 'audit.view')).toBe(false)
    expect(hasCapability('moderator', 'audit.view', { granted: ['audit.view'], revoked: [] })).toBe(true)
    expect(hasCapability('admin', 'catalogue.edit', { granted: [], revoked: ['catalogue.edit'] })).toBe(false)
    expect(hasCapability('owner', 'catalogue.edit', { granted: [], revoked: ['catalogue.edit'] })).toBe(true)
    expect(effectiveCapabilities('dealer')).toEqual([])
    expect(effectiveCapabilities('admin')).toHaveLength(11)
    expect(canAccessAdminSection('moderator', 'settings')).toBe(false)
    expect(adminSectionsFor('dealer')).toEqual([])
  })
})
