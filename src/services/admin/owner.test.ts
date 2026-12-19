import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEMO_NOW_MS } from '@/config/demo'
import { freezeClock } from '@/lib/clock'
import { IDS, installAdminFixture, isoIn, signInAs } from '@/test/admin-fixtures'
import { getDb, setSeedForTests } from '../db'
import { setSession } from '../session'
import * as listings from '../listings'
import { preferences } from '../me'
import * as access from './access'
import * as audit from './audit'
import * as catalogue from './catalogue'
import { counts } from './dashboard'
import * as promotions from './promotions'
import { decide, plateChecks, revealPrivate } from './review'
import * as settings from './settings'
import * as users from './users'
import * as verification from './verification'

/**
 * Owner pages and capability enforcement: private-field reveals, plate checks, sidebar counts,
 * staff invitations, per-staff permission overrides, sensitive settings and the security log.
 */

const car = { listingType: 'car' as const, listingId: 'car-ax-2004' }

async function lastAudit() {
  return (await getDb()).auditLogs.at(-1)
}

beforeEach(() => {
  installAdminFixture()
  signInAs('moderator')
})

afterEach(() => {
  setSeedForTests(null)
  freezeClock(null)
})

describe('private fields', () => {
  it('reveals the VIN and plate number and records who looked', async () => {
    const { data } = await revealPrivate(car)
    expect(data).toMatchObject({ vin: 'JTMBFREV10D444444', plate: 'RAD 444 D' })
    expect(await lastAudit()).toMatchObject({
      action: 'listing.private_viewed',
      actorUserId: IDS.moderator,
      targetType: 'car',
      targetId: 'car-ax-2004',
      meta: { vin: true, plate: true, status: 'submitted' },
    })
  })

  it('refuses parts, buyers and staff without the moderation capability', async () => {
    await expect(
      revealPrivate({ listingType: 'part', listingId: 'part-px-3002' }),
    ).rejects.toMatchObject({ code: 'bad_request', reason: 'not_a_car' })
    signInAs('buyer')
    await expect(revealPrivate(car)).rejects.toMatchObject({ code: 'forbidden' })
    signInAs('owner')
    await access.setPermissions({
      id: IDS.moderator,
      capabilities: ['reports.resolve', 'verification.decide', 'verification.documents'],
      reason: 'On reports duty this month',
    })
    signInAs('moderator')
    await expect(revealPrivate(car)).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'capability',
    })
    await expect(decide(car, { decision: 'approve' })).rejects.toMatchObject({
      reason: 'capability',
    })
  })
})

describe('plate checks', () => {
  it('follows a plate-number return from the seller to the resubmission', async () => {
    expect((await plateChecks()).data).toEqual([])
    await decide(car, {
      decision: 'return',
      reason: 'Plate number in the photos does not match the plate number field.',
      presetKey: 'plate_mismatch',
    })
    const [returned] = (await plateChecks()).data
    expect(returned).toMatchObject({
      ref: 'AX-2004',
      plateCheck: 'awaiting_seller',
      returnedBy: { id: IDS.moderator, name: 'Patrick Nshimiyimana' },
      reason: 'Plate number in the photos does not match the plate number field.',
    })
    expect((await counts()).data.returns).toBe(1)

    signInAs('individual_seller')
    await listings.submit(car)
    signInAs('moderator')
    const [resubmitted] = (await plateChecks()).data
    expect(resubmitted).toMatchObject({ ref: 'AX-2004', plateCheck: 'resubmitted' })
    expect(resubmitted!.resubmittedAt).toBeDefined()

    await decide(car, { decision: 'approve' })
    expect((await plateChecks()).data).toEqual([])
  })

  it('leaves out returns for other reasons', async () => {
    await decide(car, { decision: 'return', reason: 'Add an odometer photo' })
    expect((await plateChecks()).data).toEqual([])
  })
})

describe('sidebar counts and my access', () => {
  it('counts only the sections the member can open', async () => {
    const moderator = (await counts()).data
    expect(moderator).toMatchObject({ review: 4, returns: 0, reports: 4, verification: 3 })
    expect(moderator.promotions).toBeUndefined()
    signInAs('admin')
    expect((await counts()).data.promotions).toBe(1)
  })

  it('describes the role, capabilities and sections', async () => {
    const { data } = await access.me()
    expect(data).toMatchObject({
      role: 'moderator',
      capabilities: [
        'listings.moderate',
        'reports.resolve',
        'verification.decide',
        'verification.documents',
      ],
      sections: ['review', 'returns', 'reports', 'verification'],
    })
    signInAs('owner')
    expect((await access.me()).data.sections).toContain('security-log')
  })
})

describe('permissions (owner only)', () => {
  it('refuses a staff session with a non-staff account and checks the stored role', async () => {
    setSession({ role: 'owner', userId: IDS.eric })
    await expect(access.staff()).rejects.toMatchObject({ code: 'forbidden' })
    setSession({ role: 'owner', userId: IDS.moderator })
    await expect(settings.sensitive()).rejects.toMatchObject({ code: 'forbidden' })
    expect((await access.me()).data.role).toBe('moderator')
  })

  it('revokes a capability: the admin can still read the catalogue but not change it', async () => {
    signInAs('admin')
    await expect(
      access.setPermissions({ id: IDS.moderator, capabilities: [], reason: 'x' }),
    ).rejects.toMatchObject({ code: 'forbidden', reason: 'section' })
    signInAs('owner')
    const { data } = await access.setPermissions({
      id: IDS.admin,
      capabilities: [
        'listings.moderate',
        'reports.resolve',
        'verification.decide',
        'verification.documents',
        'users.manage',
        'businesses.manage',
        'promotions.manage',
        'localization.edit',
        'settings.edit',
        'audit.view',
      ],
      reason: 'Catalogue edits go through the data team',
    })
    expect(data.overrides).toEqual({ granted: [], revoked: ['catalogue.edit'] })
    expect(await lastAudit()).toMatchObject({
      action: 'staff.permissions_changed',
      targetId: IDS.admin,
      reason: 'Catalogue edits go through the data team',
      meta: { role: 'admin', removed: 'catalogue.edit', added: '', revoked: 'catalogue.edit' },
    })

    signInAs('admin')
    await expect(catalogue.makes()).resolves.toBeDefined()
    await expect(catalogue.createMake({ name: 'Peugeot' })).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'capability',
    })
    expect((await access.me()).data.capabilities).not.toContain('catalogue.edit')
  })

  it('grants a capability that opens a section beyond the role', async () => {
    await expect(promotions.list()).rejects.toMatchObject({ reason: 'section' })
    signInAs('owner')
    await access.setPermissions({
      id: IDS.moderator,
      capabilities: [
        'listings.moderate',
        'reports.resolve',
        'verification.decide',
        'verification.documents',
        'promotions.manage',
      ],
      reason: 'Covers promotions during the holidays',
    })
    signInAs('moderator')
    expect((await access.me()).data.sections).toContain('promotions')
    await promotions.approve('promo-1', { startsAt: isoIn(0), endsAt: isoIn(7) })
    expect((await getDb()).promotions.find((p) => p.id === 'promo-1')!.status).toBe('active')
    // owner pages and the dashboard never open through a grant
    await expect(access.staff()).rejects.toMatchObject({ reason: 'section' })
  })

  it('refuses no-op changes, the owner and oneself', async () => {
    signInAs('owner')
    await expect(
      access.setPermissions({
        id: IDS.moderator,
        capabilities: [
          'listings.moderate',
          'reports.resolve',
          'verification.decide',
          'verification.documents',
        ],
        reason: 'Same as before',
      }),
    ).rejects.toMatchObject({ code: 'conflict', reason: 'unchanged' })
    const owner = (await access.me()).data.userId
    await expect(
      access.setPermissions({ id: owner, capabilities: [], reason: 'Lock myself out' }),
    ).rejects.toMatchObject({ code: 'forbidden', reason: 'staff_role' })
  })

  it('closes the audit log when audit.view is revoked', async () => {
    signInAs('owner')
    await access.setPermissions({
      id: IDS.admin,
      capabilities: (await access.staff()).data
        .find((s) => s.id === IDS.admin)!
        .capabilities.filter((c) => c !== 'audit.view'),
      reason: 'Audit reads move to the owner',
    })
    signInAs('admin')
    await expect(audit.list()).rejects.toMatchObject({ code: 'forbidden', reason: 'section' })
  })
})

describe('staff access (owner only)', () => {
  it('lists staff with capabilities, owner first', async () => {
    signInAs('owner')
    const { data } = await access.staff()
    expect(data.map((s) => s.role)).toEqual(['owner', 'admin', 'moderator'])
    expect(data[0]).toMatchObject({
      isSelf: true,
      capabilities: expect.arrayContaining(['audit.view']),
    })
    expect(data.find((s) => s.id === IDS.moderator)!.capabilities).toHaveLength(4)
  })

  it('invites a staff member and audits it; contact details must be free', async () => {
    signInAs('admin')
    await expect(
      access.invite({
        name: 'Claudine Uwera',
        email: 'claudine@autocross.rw',
        role: 'moderator',
        reason: 'New hire',
      }),
    ).rejects.toMatchObject({ code: 'forbidden' })
    signInAs('owner')
    const { data } = await access.invite({
      name: 'Claudine Uwera',
      email: 'Claudine@Autocross.rw',
      role: 'moderator',
      reason: 'Joins the weekend moderation shift',
    })
    expect(data).toMatchObject({ name: 'Claudine Uwera', role: 'moderator', status: 'active' })
    const db = await getDb()
    expect(db.users.find((u) => u.id === data.id)).toMatchObject({ email: 'claudine@autocross.rw' })
    expect(db.auditLogs.at(-1)).toMatchObject({
      action: 'staff.invited',
      targetId: data.id,
      reason: 'Joins the weekend moderation shift',
      meta: { role: 'moderator', contact: 'email' },
    })
    await expect(
      access.invite({
        name: 'Someone Else',
        email: 'claudine@autocross.rw',
        role: 'admin',
        reason: 'Dup',
      }),
    ).rejects.toMatchObject({ code: 'conflict', reason: 'email_taken' })
    const phone = db.users.find((u) => u.id === IDS.eric)!.phone
    await expect(
      access.invite({ name: 'Someone Else', phone, role: 'admin', reason: 'Dup' }),
    ).rejects.toMatchObject({ code: 'conflict', reason: 'phone_taken' })
    await expect(
      access.invite({ name: 'No Contact', role: 'admin', reason: 'Missing contact' }),
    ).rejects.toMatchObject({ code: 'validation_error' })
  })

  it('suspends and reinstates staff; admins cannot', async () => {
    signInAs('admin')
    await expect(users.suspend(IDS.moderator, 'Left')).rejects.toMatchObject({
      reason: 'staff_target',
    })
    signInAs('owner')
    await users.suspend(IDS.moderator, 'Left the team')
    await users.reinstate(IDS.moderator, 'Back from leave')
    expect((await getDb()).auditLogs.map((a) => a.action)).toEqual([
      'user.suspended',
      'user.reinstated',
    ])
  })
})

describe('sensitive settings (owner only)', () => {
  it('changes one setting with a reason and records the old and new values', async () => {
    signInAs('admin')
    await expect(settings.sensitive()).rejects.toMatchObject({ code: 'forbidden' })
    await expect(
      settings.updateSensitive({ setting: 'documentLinkMinutes', value: 10, reason: 'Slow links' }),
    ).rejects.toMatchObject({ code: 'forbidden' })
    signInAs('owner')
    await settings.updateSensitive({
      setting: 'documentLinkMinutes',
      value: 10,
      reason: 'Moderators on slow connections',
    })
    expect(await lastAudit()).toMatchObject({
      action: 'settings.sensitive_updated',
      targetType: 'settings',
      targetId: 'documentLinkMinutes',
      reason: 'Moderators on slow connections',
      meta: { setting: 'documentLinkMinutes', from: 5, to: 10 },
    })
    const view = (await settings.sensitive()).data
    expect(view.values.documentLinkMinutes).toBe(10)
    expect(view.lastChange.documentLinkMinutes).toMatchObject({ from: '5', to: '10' })

    // the signed link follows the new lifetime
    signInAs('moderator')
    const link = (await verification.openDocument('ver-1', 0)).data
    expect(link.minutes).toBe(10)
    expect(link.expiresAt).toBe(new Date(DEMO_NOW_MS + 10 * 60_000).toISOString())
  })

  it('shows the owner-configured deletion period to signed-in buyers', async () => {
    signInAs('owner')
    await settings.updateSensitive({
      setting: 'deletionGraceDays',
      value: 45,
      reason: 'Allow longer recovery',
    })
    signInAs('buyer')
    expect((await preferences()).data.deletionGraceDays).toBe(45)
  })

  it('validates limits and refuses unchanged values', async () => {
    signInAs('owner')
    await expect(
      settings.updateSensitive({ setting: 'deletionGraceDays', value: 3, reason: 'Too short' }),
    ).rejects.toMatchObject({ code: 'validation_error' })
    await expect(
      settings.updateSensitive({ setting: 'staffTwoStepRequired', value: true, reason: 'Same' }),
    ).rejects.toMatchObject({ code: 'conflict', reason: 'unchanged' })
    await expect(
      settings.updateSensitive({ setting: 'fxRwfPerUsd', value: 1500, reason: '' }),
    ).rejects.toMatchObject({ code: 'validation_error' })
  })
})

describe('security log (owner only)', () => {
  it('keeps only sensitive actions and counts them', async () => {
    await revealPrivate(car)
    await verification.openDocument('ver-1', 0)
    await decide(car, { decision: 'approve' })
    signInAs('owner')
    await users.suspend(IDS.eric, 'Fake listings')
    const { data, meta } = await audit.securityLog()
    expect(meta.total).toBe(3)
    expect(data.map((a) => a.action)).toEqual([
      'user.suspended',
      'verification.document_opened',
      'listing.private_viewed',
    ])
    const facets = (await audit.facets({ scope: 'security' })).data
    expect(facets.summary).toEqual({
      privateViews: 1,
      documentOpens: 1,
      accessChanges: 0,
      suspensions: 1,
    })
    expect(facets.actions).not.toContain('listing.approved')
    signInAs('admin')
    await expect(audit.securityLog()).rejects.toMatchObject({ reason: 'section' })
  })
})
