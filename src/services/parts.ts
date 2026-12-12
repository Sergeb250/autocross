import { z } from 'zod'
import { describeFitments } from '@/lib/fitment'
import {
  compareNewest,
  countParts,
  isPublicListing,
  partFacets,
  partNumbers,
  partPriceHistogram,
  searchParts,
} from '@/lib/listing-query'
import { toRwfMinor } from '@/lib/money'
import { normalizePartSearch } from '@/lib/search-params'
import { normalizePartNumber } from '@/lib/search-parser'
import type {
  ApiResponse,
  Currency,
  Paginated,
  PartFacets,
  PartListing,
  PartSearchParams,
  PriceHistogram,
  VehicleSelection,
} from '@/types'
import { call, fail, ok, paged, parseInput } from './api'
import { dbIndex, getDb, queryContext } from './db'
import {
  currencySchema,
  idSchema,
  limitSchema,
  partSearchSchema,
  slugSchema,
  vehicleSelectionSchema,
} from './schemas'
import { getActor } from './session'
import type { PartFitmentRow, PartView } from './types'
import { canSeeListing, toPartView } from './views'

/**
 * Spare parts (public side). Fit is matched on fitment records only (lib/fitment), never on the
 * part name. Search lists `published` parts; get() also opens out-of-stock parts, and any status
 * for the owner, their business team and staff.
 */

/**
 * GET /api/v1/parts — filtered, sorted (relevance | newest | price_asc), 24 per page. When
 * `vehicle` names a model and year, each result carries `fit` if a fitment record matches.
 */
export function search(params: PartSearchParams = {}): Promise<Paginated<PartView>> {
  return call('parts.search', async () => {
    const input = parseInput(partSearchSchema, params)
    const db = await getDb()
    const ctx = queryContext(db)
    const page = searchParts(db.parts, input, ctx)
    const vehicle = normalizePartSearch(input).vehicle
    return paged({
      data: page.data.map((part) => toPartView(part, db, ctx.now, { vehicle })),
      meta: page.meta,
    })
  })
}

/** GET /api/v1/parts/count */
export function count(params: PartSearchParams = {}): Promise<ApiResponse<number>> {
  return call('parts.count', async () => {
    const input = parseInput(partSearchSchema, params)
    const db = await getDb()
    return ok(countParts(db.parts, input, queryContext(db)))
  })
}

/** GET /api/v1/parts/facets — category tree, brands, condition, origin, availability, … */
export function facets(params: PartSearchParams = {}): Promise<ApiResponse<PartFacets>> {
  return call('parts.facets', async () => {
    const input = parseInput(partSearchSchema, params)
    const db = await getDb()
    return ok(partFacets(db.parts, input, queryContext(db)))
  })
}

/** GET /api/v1/parts/price-histogram?currency= */
export function priceHistogram(
  params: PartSearchParams = {},
  currency: Currency = 'RWF',
): Promise<ApiResponse<PriceHistogram>> {
  return call('parts.priceHistogram', async () => {
    const input = parseInput(partSearchSchema, params)
    const cur = parseInput(currencySchema, currency)
    const db = await getDb()
    return ok(partPriceHistogram(db.parts, input, cur, queryContext(db)))
  })
}

/** GET /api/v1/parts/:slug?vehicle= — detail; `fit` is set when the vehicle matches a record. */
export function get(
  slug: string,
  options: { vehicle?: VehicleSelection } = {},
): Promise<ApiResponse<PartView>> {
  return call('parts.get', async () => {
    const value = parseInput(slugSchema, slug)
    const vehicle = parseInput(vehicleSelectionSchema.optional(), options.vehicle)
    const db = await getDb()
    const index = dbIndex(db)
    const part = index.partBySlug.get(value) ?? index.partById.get(value)
    const actor = getActor(db)
    if (!part || !canSeeListing(part, actor)) throw fail.notFound('Part')
    return ok(toPartView(part, db, queryContext(db).now, { vehicle }))
  })
}

/**
 * GET /api/v1/parts/:id/fitments — the fitment table: make, model (generation), variant (engine
 * code, cc, fuel), years, notes and the record's source. Empty for universal-fit parts.
 */
export function fitments(id: string): Promise<ApiResponse<PartFitmentRow[]>> {
  return call('parts.fitments', async () => {
    const partId = parseInput(idSchema, id)
    const db = await getDb()
    const index = dbIndex(db)
    const part = index.partById.get(partId) ?? index.partBySlug.get(partId)
    if (!part || !canSeeListing(part, getActor(db))) throw fail.notFound('Part')
    return ok(describeFitments(part, index.catalogue))
  })
}

function numberSet(part: PartListing): Set<string> {
  return new Set(partNumbers(part).map(normalizePartNumber).filter(Boolean))
}

function sharesFitment(a: PartListing, b: PartListing): boolean {
  return a.fitments.some((fa) =>
    b.fitments.some(
      (fb) => fa.variantId === fb.variantId && fa.yearFrom <= fb.yearTo && fb.yearFrom <= fa.yearTo,
    ),
  )
}

/**
 * GET /api/v1/parts/:id/alternatives — compatible alternatives: other published parts with the
 * same catalogue entry or a shared OEM / alternate number first, then parts of the same
 * subcategory with an overlapping fitment record. Cheapest first within each group; 8 by default.
 */
export function alternatives(
  id: string,
  options: { limit?: number } = {},
): Promise<ApiResponse<PartView[]>> {
  return call('parts.alternatives', async () => {
    const partId = parseInput(idSchema, id)
    const limit = parseInput(limitSchema.optional(), options.limit) ?? 8
    const db = await getDb()
    const ctx = queryContext(db)
    const part = dbIndex(db).partById.get(partId)
    if (!part) throw fail.notFound('Part')
    const numbers = numberSet(part)
    const scored = db.parts
      .filter((other) => other.id !== part.id && isPublicListing(other))
      .map((other) => {
        const sameEntry = Boolean(part.catalogPartId && other.catalogPartId === part.catalogPartId)
        const sharedNumber = [...numberSet(other)].some((n) => numbers.has(n))
        const sameGroup =
          (part.subcategoryId ? other.subcategoryId === part.subcategoryId : other.categoryId === part.categoryId) &&
          sharesFitment(part, other)
        const rank = sameEntry || sharedNumber ? 2 : sameGroup ? 1 : 0
        return { other, rank }
      })
      .filter((s) => s.rank > 0)
      .sort(
        (a, b) =>
          b.rank - a.rank ||
          toRwfMinor(a.other.price, ctx.fxRwfPerUsd) - toRwfMinor(b.other.price, ctx.fxRwfPerUsd) ||
          compareNewest(a.other, b.other),
      )
      .slice(0, limit)
    return ok(scored.map((s) => toPartView(s.other, db, ctx.now)))
  })
}

/** GET /api/v1/parts/popular — most viewed published parts (8 by default). */
export function popular(options: { limit?: number } = {}): Promise<ApiResponse<PartView[]>> {
  return call('parts.popular', async () => {
    const limit = parseInput(limitSchema.optional(), options.limit) ?? 8
    const db = await getDb()
    const ctx = queryContext(db)
    const list = db.parts
      .filter(isPublicListing)
      .sort((a, b) => b.views - a.views || compareNewest(a, b))
      .slice(0, limit)
    return ok(list.map((part) => toPartView(part, db, ctx.now)))
  })
}

/** GET /api/v1/parts?ids= — parts by id in the given order; missing or hidden ids are skipped. */
export function byIds(
  ids: readonly string[],
  options: { vehicle?: VehicleSelection } = {},
): Promise<ApiResponse<PartView[]>> {
  return call('parts.byIds', async () => {
    const list = parseInput(z.array(idSchema).max(100), ids)
    const vehicle = parseInput(vehicleSelectionSchema.optional(), options.vehicle)
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const index = dbIndex(db)
    const out: PartView[] = []
    for (const id of list) {
      const part = index.partById.get(id)
      if (part && canSeeListing(part, actor)) out.push(toPartView(part, db, ctx.now, { vehicle }))
    }
    return ok(out)
  })
}
