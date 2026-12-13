import { describe, expect, it } from 'vitest'
import { NEEDS_REVIEW_KEYS } from './needs-review'
import { rwDict } from './rw-bundle'
import { flattenDict } from './translate'
import type { Dict } from './types'

/** Fails when src/lib/i18n/needs-review.ts is stale: re-run `node scripts/needs-review.mjs`. */
describe('needs-review keys', () => {
  const flat = flattenDict(rwDict as unknown as Dict)

  it('names only real dictionary keys, sorted and unique', () => {
    const missing = NEEDS_REVIEW_KEYS.filter((key) => !flat.has(key))
    expect(missing).toEqual([])
    expect(new Set(NEEDS_REVIEW_KEYS).size).toBe(NEEDS_REVIEW_KEYS.length)
    expect([...NEEDS_REVIEW_KEYS].sort()).toEqual(NEEDS_REVIEW_KEYS)
  })

  it('leaves out the brief’s exact terms', () => {
    for (const key of [
      'terms.carsForSale',
      'terms.contactSeller',
      'nav.home',
      'nav.sell',
      'greeting.morning',
    ]) {
      expect(NEEDS_REVIEW_KEYS).not.toContain(key)
    }
    expect(NEEDS_REVIEW_KEYS).toContain('nav.favorites')
    expect(NEEDS_REVIEW_KEYS).toContain('common.results')
  })
})
