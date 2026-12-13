/** The services read the seed: public search totals match the published listings. */
import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_NOW_MS } from '@/config/demo'
import { freezeClock } from '@/lib/clock'
import * as cars from '@/services/cars'
import { setSeedForTests } from '@/services/db'
import * as parts from '@/services/parts'
import { createSeed } from './index'

describe('services over the seed', () => {
  const seed = createSeed()

  beforeEach(() => {
    freezeClock(DEMO_NOW_MS)
    setSeedForTests(null)
  })

  it('lists the 48 published cars and the 6 featured ones', async () => {
    const result = await cars.search({})
    expect(result.meta.total).toBe(48)
    const featured = await cars.featured()
    expect(featured.data).toHaveLength(6)
  })

  it('lists every published part', async () => {
    const published = seed.parts.filter((p) => p.status === 'published').length
    const result = await parts.search({})
    expect(result.meta.total).toBe(published)
  })

  it('opens a car by slug without private fields for visitors', async () => {
    const car = seed.cars.find((c) => c.status === 'published')!
    const result = await cars.get(car.slug)
    expect(result.data.id).toBe(car.id)
    expect(JSON.stringify(result.data)).not.toContain(car.vinPrivate ?? '@@none')
  })
})
