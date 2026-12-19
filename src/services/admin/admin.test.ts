import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { freezeClock } from '@/lib/clock'
import { useAppStore } from '@/store/app-store'
import { IDS, installAdminFixture, signInAs } from '@/test/admin-fixtures'
import { getDb, setSeedForTests } from '../db'
import * as audit from './audit'
import * as businesses from './businesses'
import * as catalogue from './catalogue'
import { dashboard } from './dashboard'
import * as localization from './localization'
import * as reports from './reports'
import * as settings from './settings'
import * as users from './users'
import * as verification from './verification'
import { reviewQueue } from './review'

beforeEach(() => {
  installAdminFixture()
  signInAs('admin')
})

afterEach(() => {
  setSeedForTests(null)
  freezeClock(null)
})

describe('section limits', () => {
  it('moderators get review, reports and verification only', async () => {
    signInAs('moderator')
    await expect(reviewQueue()).resolves.toBeDefined()
    await expect(reports.list()).resolves.toBeDefined()
    await expect(verification.list()).resolves.toBeDefined()
    for (const blocked of [
      dashboard,
      () => users.list(),
      () => businesses.list(),
      catalogue.makes,
      settings.get,
      () => audit.list(),
      () => localization.rows(),
    ]) {
      await expect(blocked()).rejects.toMatchObject({ code: 'forbidden', reason: 'section' })
    }
  })

  it('sellers get nothing', async () => {
    signInAs('dealer')
    await expect(reviewQueue()).rejects.toMatchObject({ code: 'forbidden', reason: 'role' })
  })
})

describe('dashboard', () => {
  it('counts the queues and builds a 30-day trend', async () => {
    const { data } = await dashboard()
    expect(data).toMatchObject({
      pendingReview: 4,
      openReports: 4,
      pendingVerification: 3,
      pendingPromotions: 1,
    })
    expect(data.publishedLast7Days).toBe(3)
    expect(data.activeSellers).toBe(6)
    expect(data.trend).toHaveLength(30)
    expect(data.trend.at(-1)!.contactTaps).toBe(4)
    expect(data.trend.reduce((s, p) => s + p.published, 0)).toBe(6)
  })
})

describe('users and businesses', () => {
  it('searches by name, phone and role', async () => {
    expect((await users.list({ q: 'aline' })).data.map((u) => u.id)).toEqual([IDS.buyer])
    const phone = (await getDb()).users.find((u) => u.id === IDS.eric)!.phone
    expect((await users.list({ q: phone.slice(-7) })).data.map((u) => u.id)).toEqual([IDS.eric])
    expect((await users.list({ role: 'moderator' })).data.map((u) => u.id)).toEqual([IDS.moderator])
  })

  it('suspends and reinstates with audits, never oneself', async () => {
    await expect(users.suspend(IDS.eric, '')).rejects.toMatchObject({ code: 'validation_error' })
    const { data } = await users.suspend(IDS.eric, 'Fake listings')
    expect(data.status).toBe('suspended')
    await expect(users.reinstate(IDS.eric, ' ')).rejects.toMatchObject({ code: 'validation_error' })
    await users.reinstate(IDS.eric, 'Listings corrected')
    await expect(users.suspend(IDS.admin, 'x')).rejects.toMatchObject({ reason: 'self' })
    expect((await getDb()).auditLogs.map((a) => a.action)).toEqual([
      'user.suspended',
      'user.reinstated',
    ])
  })

  it('staff accounts are suspended by the owner only, and a suspended member can no longer act', async () => {
    await expect(users.suspend(IDS.moderator, 'Left the team')).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'staff_target',
    })
    signInAs('owner')
    await users.suspend(IDS.moderator, 'Left the team')
    signInAs('moderator')
    await expect(reviewQueue()).rejects.toMatchObject({ code: 'forbidden', reason: 'suspended' })
  })

  it('lists businesses with counts and suspends them', async () => {
    const { data } = await businesses.list({ type: 'dealer', verification: 'pending' })
    expect(data.map((b) => b.id)).toEqual([IDS.rubavu])
    const kacyiru = (await businesses.list({ q: 'kacyiru' })).data[0]!
    expect(kacyiru.listings).toMatchObject({ cars: 2, published: 1, pending: 1 })
    expect(kacyiru.owner.id).toBe(IDS.dealer)
    await businesses.suspend(IDS.kacyiru, 'Unpaid fees')
    await expect(businesses.suspend(IDS.kacyiru, 'again')).rejects.toMatchObject({
      code: 'conflict',
    })
    await businesses.reinstate(IDS.kacyiru, 'Fees paid')
    expect((await getDb()).auditLogs.map((a) => a.action)).toEqual([
      'business.suspended',
      'business.reinstated',
    ])
  })
})

describe('catalogue', () => {
  it('creates and updates makes with unique slugs', async () => {
    const { data } = await catalogue.createMake({ name: 'Peugeot' })
    expect(data).toMatchObject({ id: 'make-peugeot', slug: 'peugeot' })
    await expect(catalogue.createMake({ name: 'Toyota' })).rejects.toMatchObject({
      reason: 'slug_taken',
    })
    await expect(catalogue.updateMake(data.id, { slug: 'toyota' })).rejects.toMatchObject({
      reason: 'slug_taken',
    })
    await catalogue.updateMake(data.id, { name: 'Peugeot Automobiles' })
    expect((await catalogue.makes()).data.find((m) => m.id === data.id)!.name).toBe(
      'Peugeot Automobiles',
    )
    expect((await getDb()).auditLogs.map((a) => a.action)).toEqual([
      'catalogue.created',
      'catalogue.updated',
    ])
  })

  it('creates model generations and variants', async () => {
    const model = (
      await catalogue.createModel({
        makeId: 'make-toyota',
        name: 'RAV4',
        slug: 'rav4',
        generation: 'XA60',
        startYear: 2026,
        endYear: null,
        bodyType: 'suv',
      })
    ).data
    await expect(
      catalogue.createModel({
        makeId: 'make-toyota',
        name: 'RAV4',
        slug: 'rav4',
        generation: 'XA50',
        startYear: 2018,
        endYear: null,
        bodyType: 'suv',
      }),
    ).rejects.toMatchObject({ reason: 'duplicate_generation' })
    await expect(
      catalogue.createModel({
        makeId: 'make-lexus',
        name: 'RAV4',
        slug: 'rav4',
        generation: 'X',
        startYear: 2018,
        endYear: null,
        bodyType: 'suv',
      }),
    ).rejects.toMatchObject({ reason: 'slug_taken' })
    const variant = (
      await catalogue.createVariant({
        modelId: model.id,
        trim: '2.5 Hybrid',
        engineCc: 2487,
        fuel: 'hybrid',
        transmission: 'cvt',
        drive: 'awd',
      })
    ).data
    expect((await catalogue.variants(model.id)).data.map((v) => v.id)).toEqual([variant.id])
    await expect(
      catalogue.createVariant({
        modelId: model.id,
        trim: '2.5 hybrid',
        engineCc: 2487,
        fuel: 'hybrid',
        transmission: 'cvt',
        drive: 'awd',
      }),
    ).rejects.toMatchObject({ code: 'conflict' })
  })

  it('manages part categories (EN/RW) and catalogue entries', async () => {
    const top = (
      await catalogue.createPartCategory({
        parentId: null,
        name: { en: 'Body parts', rw: "Ibice by'umubiri" },
      })
    ).data
    const sub = (
      await catalogue.createPartCategory({
        parentId: top.id,
        name: { en: 'Mirrors', rw: 'Indorerwamo' },
      })
    ).data
    await expect(
      catalogue.createPartCategory({ parentId: sub.id, name: { en: 'Too deep', rw: 'x' } }),
    ).rejects.toMatchObject({ reason: 'nesting' })
    await expect(
      catalogue.createPartCategory({ parentId: null, slug: 'brakes', name: { en: 'B', rw: 'B' } }),
    ).rejects.toMatchObject({ reason: 'slug_taken' })
    const rows = (await catalogue.partCategories()).data
    expect(rows.find((r) => r.id === sub.id)).toMatchObject({ depth: 1, parentId: top.id })
    await catalogue.createPartCatalogEntry({
      categoryId: top.id,
      subcategoryId: sub.id,
      name: { en: 'Door mirror' },
      brand: 'Toyota Genuine',
      oemNumber: '87940-42B40',
    })
    await expect(
      catalogue.createPartCatalogEntry({
        categoryId: 'cat-brakes',
        name: { en: 'Pads' },
        brand: 'toyota genuine',
        oemNumber: '0446542180',
      }),
    ).rejects.toMatchObject({ reason: 'duplicate_part_number' })
    const found = (await catalogue.partCatalog({ q: '04465-42180' })).data
    expect(found[0]).toMatchObject({ oemNumber: '04465-42180', listings: 3 })
  })
})

describe('settings', () => {
  it('validates ranges and audits changes', async () => {
    await expect(settings.update({ listingExpiryDays: 6 })).rejects.toMatchObject({
      code: 'validation_error',
    })
    await expect(settings.update({ listingExpiryDays: 366 })).rejects.toMatchObject({
      code: 'validation_error',
    })
    await expect(settings.update({ staleStockDays: 0 })).rejects.toMatchObject({
      code: 'validation_error',
    })
    await expect(settings.update({ staleStockDays: 61 })).rejects.toMatchObject({
      code: 'validation_error',
    })
    const { data } = await settings.update({
      moderationMode: 'new_sellers_only',
      listingExpiryDays: 30,
      staleStockDays: 14,
    })
    expect(data).toMatchObject({
      moderationMode: 'new_sellers_only',
      listingExpiryDays: 30,
      staleStockDays: 14,
    })
    const entry = (await getDb()).auditLogs[0]!
    expect(entry).toMatchObject({
      action: 'settings.updated',
      meta: { listingExpiryDays: 30, listingExpiryDays_from: 60 },
    })
  })
})

describe('localization', () => {
  it('lists every key with en, rw, overrides and the needs-review flag', async () => {
    const { data } = await localization.rows()
    const home = data.find((r) => r.key === 'nav.home')!
    expect(home).toMatchObject({
      en: 'Home',
      rw: 'Ahabanza',
      needsReview: false,
      namespace: 'core',
    })
    expect(data.find((r) => r.key === 'nav.favorites')!.needsReview).toBe(true)
    expect(data.find((r) => r.key === 'common.results#other')).toMatchObject({
      path: 'common.results',
      plural: 'other',
    })
    expect(data.some((r) => r.namespace === 'admin')).toBe(true)
  })

  it('updates an override in the store and audits it', async () => {
    const { data } = await localization.update({
      locale: 'rw',
      key: 'nav.favorites',
      value: 'Ibyo nakunze',
    })
    expect(data.override.rw).toBe('Ibyo nakunze')
    expect(useAppStore.getState().localizationOverrides.rw['nav.favorites']).toBe('Ibyo nakunze')
    await localization.update({ locale: 'rw', key: 'nav.favorites', value: null })
    expect(useAppStore.getState().localizationOverrides.rw['nav.favorites']).toBeUndefined()
    await expect(
      localization.update({ locale: 'en', key: 'nope.nothing', value: 'x' }),
    ).rejects.toMatchObject({ code: 'not_found' })
    await expect(
      localization.update({ locale: 'en', key: 'common.results#other', value: '{total} results' }),
    ).rejects.toMatchObject({
      reason: 'unknown_placeholder',
    })
    expect((await getDb()).auditLogs.map((a) => a.action)).toEqual([
      'localization.updated',
      'localization.updated',
    ])
  })
})

describe('audit log', () => {
  it('lists newest first with actor names, filters and pages', async () => {
    await users.suspend(IDS.eric, 'Fake listings')
    await settings.update({ staleStockDays: 10 })
    const { data, meta } = await audit.list()
    expect(meta).toEqual({ page: 1, pageSize: 50, total: 2 })
    expect(data.map((a) => a.action)).toEqual(['settings.updated', 'user.suspended'])
    expect(data[1]).toMatchObject({
      actor: { kind: 'user', name: 'Diane Mukamana' },
      targetLabel: 'Eric Niyonzima',
    })
    expect((await audit.list({ action: 'user.suspended' })).data).toHaveLength(1)
    expect((await audit.list({ q: 'eric' })).data).toHaveLength(1)
    expect((await audit.list({ from: '2026-12-12' })).data).toHaveLength(0)
    expect((await audit.list({ from: '2026-12-11', to: '2026-12-11' })).data).toHaveLength(2)
    for (let i = 0; i < 60; i++)
      await localization.update({ locale: 'en', key: 'nav.home', value: `Home ${i}` })
    const page2 = await audit.list({ page: 2 })
    expect(page2.meta).toEqual({ page: 2, pageSize: 50, total: 62 })
    expect(page2.data).toHaveLength(12)
  })
})
