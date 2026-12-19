import { afterEach, beforeEach, expect, it } from 'vitest'
import { DEMO_ACCOUNTS, DEMO_OTP } from '@/config/demo'
import { createSeed } from '@/mocks'
import { useAppStore } from '@/store/app-store'
import { enableSelling, loginDemo, register, viewAs } from '../auth'
import { getDb, setSeedForTests } from '../db'
import { changeStaffRole } from './users'
import { update, updateSensitive } from './settings'

beforeEach(() => {
  useAppStore.getState().resetDemo({ full: true })
  setSeedForTests(createSeed())
})
afterEach(() => {
  useAppStore.getState().resetDemo({ full: true })
  setSeedForTests(null)
})
it('restricts admin grants and currency changes to the owner and records both decisions', async () => {
  const grant = {
    id: DEMO_ACCOUNTS.moderator,
    role: 'admin' as const,
    reason: 'Cover platform support',
  }
  const fx = { setting: 'fxRwfPerUsd' as const, value: 1582, reason: 'Central bank rate' }
  await viewAs('admin')
  await expect(changeStaffRole(grant)).rejects.toMatchObject({ code: 'forbidden' })
  await expect(updateSensitive(fx)).rejects.toMatchObject({ code: 'forbidden' })
  // the admin settings endpoint refuses sensitive keys for everyone
  await expect(update({ fxRwfPerUsd: 1582 } as never)).rejects.toMatchObject({
    code: 'forbidden',
    reason: 'sensitive',
  })
  await viewAs('owner')
  await expect(changeStaffRole({ ...grant, reason: ' ' })).rejects.toMatchObject({
    code: 'validation_error',
  })
  await changeStaffRole(grant)
  await updateSensitive(fx)
  const db = await getDb()
  expect(db.settings.fxRwfPerUsd).toBe(fx.value)
  expect(db.users.find((u) => u.id === grant.id)?.role).toBe('admin')
  expect(db.auditLogs).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        actorUserId: DEMO_ACCOUNTS.owner,
        targetId: grant.id,
        reason: grant.reason,
        action: 'user.role_changed',
      }),
      expect.objectContaining({
        actorUserId: DEMO_ACCOUNTS.owner,
        action: 'settings.sensitive_updated',
        reason: fx.reason,
        meta: { setting: 'fxRwfPerUsd', from: 1450, to: 1582 },
      }),
    ]),
  )
  await expect(loginDemo('moderator')).rejects.toMatchObject({ code: 'forbidden' })
})
it('lets a buyer sell with the same identity without giving staff access', async () => {
  const { data: buyer } = await loginDemo('buyer')
  const { data: seller } = await enableSelling()
  expect(seller).toMatchObject({ userId: buyer.userId, role: 'individual_seller' })
  expect(seller.current?.user.publicChannels).toEqual(['call'])
  await expect(update({ listingExpiryDays: 20 })).rejects.toMatchObject({ code: 'forbidden' })
  expect((await loginDemo('buyer')).data.userId).toBe(buyer.userId)
})
it('requires a verified, unused phone before an email-only buyer can list', async () => {
  const { data: buyer } = await register({
    name: 'Test Seller',
    email: 'test@example.com',
    preferredLanguage: 'en',
    consent: true,
  })
  const phone = '+250788252525'
  await expect(enableSelling({ phone, code: '000000' })).rejects.toMatchObject({
    code: 'validation_error',
  })
  const { data: seller } = await enableSelling({ phone, code: DEMO_OTP })
  expect(seller.userId).toBe(buyer.userId)
  expect(seller.current?.user.phone).toBe(phone)
})
