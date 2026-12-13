import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_ACCOUNTS, DEMO_OTP } from '@/config/demo'
import { useAppStore } from '@/store/app-store'
import { createSellerFixture } from '@/test/fixtures'
import { ApiError } from './api'
import * as auth from './auth'
import { getDb } from './db'
import * as me from './me'
import { actAs, resetServices } from './testing/harness'
import * as uploads from './uploads'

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

describe('auth', () => {
  it('signs in as a demo role and back out', async () => {
    const session = (await auth.loginDemo('dealer')).data
    expect(session).toMatchObject({ role: 'dealer', userId: DEMO_ACCOUNTS.dealer })
    expect(session.current?.memberships.map((m) => m.businessId)).toEqual([
      'biz-kacyiru-auto-studio',
      'biz-nyarutarama-motors',
    ])
    expect((await auth.loginDemo('visitor')).data).toEqual({
      role: 'visitor',
      userId: null,
      current: null,
    })
    await auth.viewAs('admin')
    expect(useAppStore.getState().session.role).toBe('admin')
    expect((await getDb()).auditLogs.at(-1)?.action).toBe('role.viewed_as')
  })

  it('requests and verifies an OTP: existing phone signs in, unknown phone creates a buyer', async () => {
    const challenge = (await auth.requestOtp('078 810 0002')).data
    expect(challenge).toMatchObject({ phone: '+250788100002', demoCode: DEMO_OTP })
    expect((await rejection(auth.requestOtp('12345'))).code).toBe('validation_error')
    expect(
      (await rejection(auth.verifyOtp({ phone: '+250788100002', code: '000000' }))).reason,
    ).toBe('invalid_code')
    const eric = (await auth.verifyOtp({ phone: '0788100002', code: DEMO_OTP })).data
    expect(eric).toMatchObject({
      role: 'individual_seller',
      userId: DEMO_ACCOUNTS.individual_seller,
      created: false,
    })
    const fresh = (await auth.verifyOtp({ phone: '0722123456', code: DEMO_OTP })).data
    expect(fresh).toMatchObject({ role: 'buyer', created: true })
    expect(fresh.current?.user.phone).toBe('+250722123456')
  })

  it('records the first-run terms acceptance without signing in', async () => {
    const result = (await auth.acceptTerms({ phone: '0788999000', code: DEMO_OTP })).data
    expect(useAppStore.getState().termsAcceptance).toMatchObject({
      phone: '+250788999000',
      version: result.version,
    })
    expect(useAppStore.getState().session.role).toBe('visitor')
  })

  it('logs in with e-mail (8+ characters) and rejects anything else', async () => {
    const seed = createSellerFixture()
    seed.users.find((u) => u.id === DEMO_ACCOUNTS.admin)!.email = 'diane@example.com'
    resetServices(seed)
    expect(
      (await rejection(auth.loginWithEmail({ email: 'diane@example.com', password: 'short' })))
        .code,
    ).toBe('unauthorized')
    expect(
      (
        await rejection(
          auth.loginWithEmail({ email: 'nobody@example.com', password: 'long-enough' }),
        )
      ).code,
    ).toBe('unauthorized')
    const session = (
      await auth.loginWithEmail({ email: 'DIANE@example.com', password: 'long-enough' })
    ).data
    expect(session).toMatchObject({ role: 'admin', created: false })
  })

  it('registers a buyer, refusing taken phones and e-mails', async () => {
    expect(
      (
        await rejection(
          auth.register({
            name: 'Aline Two',
            phone: '+250788100001',
            preferredLanguage: 'en',
            consent: true,
          }),
        )
      ).reason,
    ).toBe('phone_taken')
    expect(
      (
        await rejection(
          auth.register({
            name: 'Alexis Two',
            email: 'alexis@example.com',
            preferredLanguage: 'rw',
            consent: true,
          }),
        )
      ).reason,
    ).toBe('email_taken')
    expect(
      (
        await rejection(
          auth.register({
            name: 'No Consent',
            phone: '0788444555',
            preferredLanguage: 'en',
            consent: false as true,
          }),
        )
      ).code,
    ).toBe('validation_error')
    const session = (
      await auth.register({
        name: 'Jeanne Mukamana',
        phone: '0788444555',
        preferredLanguage: 'rw',
        consent: true,
      })
    ).data
    expect(session).toMatchObject({ role: 'buyer', created: true })
    expect(session.current?.user).toMatchObject({
      name: 'Jeanne Mukamana',
      preferredLanguage: 'rw',
      locationId: 'loc-gasabo',
    })
  })

  it('answers recovery with a reference and resets the demo', async () => {
    expect((await auth.recover({ phoneOrEmail: 'someone@example.com' })).data).toMatchObject({
      channel: 'email',
      reference: expect.stringMatching(/^REC-/),
    })
    expect((await rejection(auth.recover({ phoneOrEmail: 'hello' }))).reason).toBe(
      'invalid_contact',
    )
    actAs('buyer')
    await me.markNotificationsRead('all')
    await auth.resetDemo()
    expect(useAppStore.getState().session.role).toBe('visitor')
    expect(useAppStore.getState().data.notificationReadAt).toEqual({})
  })
})

describe('me', () => {
  it('lists notifications newest first and marks them read', async () => {
    expect((await me.notifications()).data).toEqual({ items: [], unreadCount: 0 })
    actAs('buyer')
    const list = (await me.notifications()).data
    expect(list.items.map((n) => n.id)).toEqual(['ntf-2', 'ntf-1', 'ntf-3'])
    expect(list.unreadCount).toBe(2)
    expect((await me.markNotificationsRead(['ntf-1'])).data.marked).toBe(1)
    expect((await me.notifications()).data.unreadCount).toBe(1)
    expect((await me.markNotificationsRead('all')).data.marked).toBe(1)
  })

  it('updates the profile and preferences, and records a deletion request once', async () => {
    actAs('buyer')
    expect((await rejection(me.updateProfile({ email: 'alexis@example.com' }))).reason).toBe(
      'email_taken',
    )
    const updated = (await me.updateProfile({ name: 'Aline U.', email: 'aline@example.com' })).data
    expect(updated.user).toMatchObject({ name: 'Aline U.', email: 'aline@example.com' })
    const prefs = (await me.updatePreferences({ notifications: { tips: true } })).data
    expect(prefs.notifications).toMatchObject({ tips: true, savedSearchAlerts: true })
    const first = (await me.requestDeletion()).data
    expect(first.reference).toMatch(/^DEL-/)
    expect((await me.requestDeletion()).data.reference).toBe(first.reference)
    expect((await me.preferences()).data.deletionRequestedAt).toBe(first.requestedAt)
  })

  it('shows the buyer’s enquiry history and blocks sellers', async () => {
    actAs('buyer')
    const history = (await me.enquiryHistory()).data
    expect(history.map((e) => [e.id, e.sellerName])).toEqual([
      ['enq-1', 'Kacyiru Auto Studio'],
      ['enq-3', 'Eric Niyonzima'],
    ])
    expect(history[0]!.listing?.listingType).toBe('car')
    await me.blockSeller('biz-kacyiru-auto-studio')
    expect((await me.blockedSellers()).data.map((s) => s.name)).toEqual(['Kacyiru Auto Studio'])
    await me.unblockSeller('biz-kacyiru-auto-studio')
    expect((await me.preferences()).data.blockedSellerIds).toEqual([])
  })

  it('sets public channels for individual sellers only', async () => {
    actAs('individual_seller')
    expect((await me.setPublicChannels(['whatsapp'])).data.user.publicChannels).toEqual([
      'whatsapp',
    ])
    expect((await rejection(me.setPublicChannels([]))).code).toBe('validation_error')
    actAs('dealer')
    expect((await rejection(me.setPublicChannels(['call']))).code).toBe('forbidden')
  })
})

describe('uploads', () => {
  it('validates type and size', () => {
    expect(uploads.validatePhoto(new File(['x'], 'a.jpg', { type: 'image/jpeg' }))).toEqual({
      ok: true,
    })
    expect(uploads.validatePhoto({ name: 'b.avif', type: '', size: 10 })).toEqual({ ok: true })
    expect(uploads.validatePhoto(new File(['x'], 'a.gif', { type: 'image/gif' }))).toEqual({
      ok: false,
      code: 'unsupported_type',
    })
    expect(
      uploads.validatePhoto({ name: 'big.png', type: 'image/png', size: 8 * 1024 * 1024 + 1 }),
    ).toEqual({ ok: false, code: 'too_large' })
    expect(uploads.validatePhoto({ name: 'empty.png', type: 'image/png', size: 0 })).toEqual({
      ok: false,
      code: 'empty',
    })
  })

  it('stores an upload in IndexedDB and rejects invalid files with a typed reason', async () => {
    actAs('individual_seller')
    expect(
      (await rejection(uploads.uploadPhoto(new File(['x'], 'a.pdf', { type: 'application/pdf' }))))
        .reason,
    ).toBe('unsupported_type')
    const media = (
      await uploads.uploadPhoto(
        new File([new Uint8Array([1, 2, 3])], 'car.webp', { type: 'image/webp' }),
        'interior',
      )
    ).data
    expect(media).toMatchObject({ kind: 'interior', url: expect.stringMatching(/^idb:/) })
    expect((await uploads.removePhoto(media.url)).data.removed).toBe(true)
  })
})
