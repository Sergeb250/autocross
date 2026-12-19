import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createSeed } from '@/mocks'
import { useAppStore } from '@/store/app-store'
import { setSeedForTests } from './db'
import { directory } from './sellers'

beforeEach(() => {
  useAppStore.getState().resetDemo({ full: true })
  setSeedForTests(createSeed())
})
afterEach(() => {
  useAppStore.getState().resetDemo({ full: true })
  setSeedForTests(null)
})

describe('sellers.directory', () => {
  it('lists active businesses and individual sellers with public listings, most listings first', async () => {
    const { data, meta } = await directory()
    expect(meta.total).toBeGreaterThan(0)
    expect(data.length).toBeLessThanOrEqual(24)
    for (let i = 1; i < data.length; i++) {
      const prev = data[i - 1]!
      const cur = data[i]!
      expect(prev.activeCars + prev.activeParts).toBeGreaterThanOrEqual(cur.activeCars + cur.activeParts)
    }
    for (const seller of data.filter((s) => s.kind === 'individual')) {
      expect(seller.activeCars + seller.activeParts).toBeGreaterThan(0)
    }
  })

  it('filters by type, verification and text', async () => {
    const shops = await directory({ type: 'parts_shop' })
    expect(shops.data.every((s) => s.businessType === 'parts_shop')).toBe(true)
    const people = await directory({ type: 'individual' })
    expect(people.data.every((s) => s.kind === 'individual')).toBe(true)
    const verified = await directory({ verified: true })
    expect(verified.data.every((s) => s.verified)).toBe(true)
    const first = (await directory()).data[0]!
    const named = await directory({ q: first.name.slice(0, 6) })
    expect(named.data.some((s) => s.id === first.id)).toBe(true)
  })

  it('sorts by name and paginates', async () => {
    const { data, meta } = await directory({ sort: 'name', pageSize: 5, page: 1 })
    expect(meta.pageSize).toBe(5)
    const names = data.map((s) => s.name)
    expect([...names].sort((a, b) => a.localeCompare(b, 'en'))).toEqual(names)
  })

  it('rejects an unknown seller type', async () => {
    await expect(directory({ type: 'robot' as never })).rejects.toMatchObject({ code: 'validation_error' })
  })
})
