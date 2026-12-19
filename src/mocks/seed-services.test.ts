/** The services read the seed: public search totals match the published listings. */
import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_NOW_MS } from '@/config/demo'
import { freezeClock } from '@/lib/clock'
import * as cars from '@/services/cars'
import { setSeedForTests } from '@/services/db'
import * as parts from '@/services/parts'
import { IMAGE_MANIFEST } from './image-manifest'
import { createMarketplaceSeed } from './index'
import { partPhotoAssets } from './media'

describe('services over the seed', () => {
  const seed = createMarketplaceSeed()

  beforeEach(() => {
    freezeClock(DEMO_NOW_MS)
    setSeedForTests(null)
  })

  it('lists the 500 published cars and the 6 featured ones', async () => {
    const result = await cars.search({})
    expect(result.meta.total).toBe(500)
    const featured = await cars.featured()
    expect(featured.data).toHaveLength(6)
  })

  it('lists every published part', async () => {
    const published = seed.parts.filter((p) => p.status === 'published').length
    const result = await parts.search({})
    expect(published).toBeGreaterThanOrEqual(500)
    expect(result.meta.total).toBe(published)
  })

  it('opens a car by slug without private fields for visitors', async () => {
    const car = seed.cars.find((c) => c.status === 'published')!
    const result = await cars.get(car.slug)
    expect(result.data.id).toBe(car.id)
    expect(JSON.stringify(result.data)).not.toContain(car.vinPrivate ?? '@@none')
  })
})

it('keeps stable, distinct records on every page and uses existing fitment variants', async () => {
  const seed = createMarketplaceSeed()
  const ids = new Set(seed.variants.map((v) => v.id))
  for (const rows of [seed.cars, seed.parts]) {
    expect(new Set(rows.map((r) => r.slug)).size).toBe(rows.length)
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
    expect(rows.every((r) => Number.isSafeInteger(r.price.amountMinor) && r.price.amountMinor > 0)).toBe(
      true,
    )
  }
  // every car has photos of its own model; a part has photos only when one shows its own type
  expect(seed.cars.every((c) => c.media.length > 0)).toBe(true)
  expect(
    seed.parts.every((p) => (partPhotoAssets(p, IMAGE_MANIFEST).length > 0) === p.media.length > 0),
  ).toBe(true)
  expect(
    seed.parts.every(
      (p) => p.universalFit || (p.fitments.length && p.fitments.every((f) => ids.has(f.variantId))),
    ),
  ).toBe(true)
  for (const service of [cars, parts]) {
    const results = await Promise.all(
      Array.from({ length: 21 }, (_, i) => service.search({ page: i + 1 })),
    )
    expect(new Set(results.flatMap((r) => r.data.map((x) => x.id))).size).toBe(500)
  }
})
