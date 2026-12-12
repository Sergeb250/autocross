import { z } from 'zod'
import { countCars, isPublicListing, isVerifiedSeller } from '@/lib/listing-query'
import {
  buildSuggestions,
  type SuggestPart,
  type SuggestScope,
  type SuggestSeller,
  type SuggestionGroups,
} from '@/lib/search-parser'
import type { ApiResponse, Locale } from '@/types'
import { call, ok, parseInput } from './api'
import { getDb, queryContext, type Db } from './db'
import { localeSchema } from './schemas'
import { activeCounts } from './sellers'
import { individualSellerSlug } from './views'

/**
 * Search box suggestions (Home, /cars, /parts): models and makes with published-car counts,
 * parts by name or part number, and sellers with active listings. Built on lib/search-parser,
 * so "rav 4 2019", "land cruiser prado" and "04465-42180" are recognised.
 */

const suggestSchema = z.object({
  q: z.string().max(100),
  scope: z.enum(['cars', 'parts', 'all']),
  limit: z.number().int().min(1).max(10).optional(),
  locale: localeSchema.optional(),
})

function sellerSources(db: Db): SuggestSeller[] {
  const ctx = queryContext(db)
  const out: SuggestSeller[] = []
  for (const business of db.businesses) {
    if (business.status !== 'active') continue
    const counts = activeCounts(db, { kind: 'business', id: business.id })
    if (counts.activeCars + counts.activeParts === 0) continue
    out.push({
      id: business.id,
      slug: business.slug,
      name: business.name,
      businessType: business.type,
      verified: business.verification.status === 'verified',
      ...counts,
    })
  }
  for (const user of db.users) {
    if (user.status !== 'active') continue
    const counts = activeCounts(db, { kind: 'individual', id: user.id })
    if (counts.activeCars + counts.activeParts === 0) continue
    out.push({
      id: user.id,
      slug: individualSellerSlug(user.id),
      name: user.name,
      verified: isVerifiedSeller({ sellerUserId: user.id }, ctx),
      ...counts,
    })
  }
  return out
}

/**
 * GET /api/v1/search/suggest?q=&scope= — grouped suggestions { models, parts, sellers }, each with
 * a label, an in-app href and (models, sellers) a count. At most `limit` (5) per group.
 * Scope 'cars' leaves parts out, 'parts' leaves models out.
 */
export function suggest(
  q: string,
  scope: SuggestScope = 'all',
  options: { limit?: number; locale?: Locale } = {},
): Promise<ApiResponse<SuggestionGroups>> {
  return call('search.suggest', async () => {
    const input = parseInput(suggestSchema, { q, scope, ...options })
    const db = await getDb()
    const ctx = queryContext(db)
    const parts: SuggestPart[] = db.parts.filter(isPublicListing).map((part) => ({
      id: part.id,
      slug: part.slug,
      name: input.locale === 'rw' ? (part.name.rw ?? part.name.en) : part.name.en,
      brand: part.brand,
      oemNumber: part.oemNumber,
      altNumbers: part.altNumbers,
    }))
    const groups = buildSuggestions(
      input.q,
      input.scope,
      {
        catalogue: ctx.catalogue,
        countCars: (filter) => countCars(db.cars, filter, ctx),
        parts,
        sellers: sellerSources(db),
      },
      { limit: input.limit ?? 5 },
    )
    return ok(groups)
  })
}
