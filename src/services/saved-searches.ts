import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import { filterCars, filterParts } from '@/lib/listing-query'
import {
  carSearchString,
  createSearchNames,
  describeCarSearch,
  describePartSearch,
  parseCarSearch,
  parsePartSearch,
  partSearchString,
} from '@/lib/search-params'
import type { ApiResponse, ListingType, SavedSearch } from '@/types'
import { call, fail, ok, parseInput, randomId } from './api'
import { getDb, queryContext, write, type Db } from './db'
import { idSchema, listingTypeSchema } from './schemas'
import { getActor, requireUser } from './session'
import type { SavedSearchView } from './types'

/**
 * Saved searches of the signed-in user. `query` is the results page's URL search string in the
 * lib/search-params format ("make=toyota&model=rav4&ymin=2018"); it is stored canonical, without
 * page and view. New matches are published listings that match the query and were published
 * after lastViewedAt; markViewed() resets the count.
 */

export const SAVED_SEARCH_MAX = 50

/** Canonical stored query (no leading "?", no page or view). */
export function canonicalQuery(category: ListingType, query: string): string {
  if (category === 'car') {
    const { page: _page, view: _view, ...state } = parseCarSearch(query)
    return carSearchString(state).replace(/^\?/, '')
  }
  const { page: _page, view: _view, ...state } = parsePartSearch(query)
  return partSearchString(state).replace(/^\?/, '')
}

function matchesOf(db: Db, search: Pick<SavedSearch, 'category' | 'query'>) {
  const ctx = queryContext(db)
  if (search.category === 'car') {
    const { page: _p, pageSize: _s, view: _v, ...params } = parseCarSearch(search.query)
    return filterCars(db.cars, params, ctx)
  }
  const { page: _p, pageSize: _s, view: _v, ...params } = parsePartSearch(search.query)
  return filterParts(db.parts, params, ctx)
}

export function toSavedSearchView(db: Db, search: SavedSearch): SavedSearchView {
  const matches = matchesOf(db, search)
  const since = Date.parse(search.lastViewedAt)
  const newMatchCount = matches.filter((listing) => {
    const published = Date.parse(listing.publishedAt ?? listing.createdAt)
    return !Number.isNaN(published) && published > since
  }).length
  const base = search.category === 'car' ? '/cars' : '/parts'
  return {
    ...search,
    newMatchCount,
    totalCount: matches.length,
    href: search.query ? `${base}?${search.query}` : base,
  }
}

function searchesOf(db: Db, userId: string): SavedSearch[] {
  return db.savedSearches
    .filter((s) => s.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Automatic English label, e.g. "Toyota RAV4 · 2018+ · under RWF 30M". */
export function autoLabel(db: Db, category: ListingType, query: string): string {
  const names = createSearchNames({
    catalogue: { makes: db.makes, models: db.models, variants: db.variants },
    districts: db.locations.map((l) => ({ slug: l.districtSlug, name: l.district })),
    categories: db.partCategories,
  })
  return category === 'car'
    ? describeCarSearch(parseCarSearch(query), names)
    : describePartSearch(parsePartSearch(query), names)
}

/** GET /api/v1/me/saved-searches — newest first, with new-match and total counts. */
export function list(): Promise<ApiResponse<SavedSearchView[]>> {
  return call('savedSearches.list', async () => {
    const db = await getDb()
    const actor = requireUser(getActor(db))
    return ok(searchesOf(db, actor.userId).map((s) => toSavedSearchView(db, s)))
  })
}

const createSchema = z.object({
  category: listingTypeSchema,
  query: z.string().max(2000),
  label: z.string().trim().min(1).max(80).optional(),
  alertEnabled: z.boolean().optional(),
})

/**
 * POST /api/v1/me/saved-searches — saves the current results query. Conflict
 * { reason: 'already_saved', id } when the same query is already saved; { reason: 'limit' } past 50.
 */
export function create(input: {
  category: ListingType
  query: string
  label?: string
  alertEnabled?: boolean
}): Promise<ApiResponse<SavedSearchView>> {
  return call('savedSearches.create', async () => {
    const value = parseInput(createSchema, input)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const query = canonicalQuery(value.category, value.query)
    const current = searchesOf(db, actor.userId)
    const duplicate = current.find((s) => s.category === value.category && s.query === query)
    if (duplicate) {
      throw fail.conflict('This search is already saved.', { reason: 'already_saved', id: duplicate.id })
    }
    if (current.length >= SAVED_SEARCH_MAX) {
      throw fail.conflict('You have reached the saved-search limit.', { reason: 'limit', max: SAVED_SEARCH_MAX })
    }
    const at = nowIso()
    const search: SavedSearch = {
      id: `ss-${randomId()}`,
      userId: actor.userId,
      category: value.category,
      label: value.label ?? autoLabel(db, value.category, query),
      query,
      alertEnabled: value.alertEnabled ?? false,
      createdAt: at,
      lastViewedAt: at,
    }
    write((w) => w.setList('savedSearches', actor.userId, [search, ...current]))
    return ok(toSavedSearchView(await getDb(), search))
  })
}

const updateSchema = z.object({
  alertEnabled: z.boolean().optional(),
  label: z.string().trim().min(1).max(80).optional(),
})

function updateOne(
  name: string,
  id: string,
  change: (search: SavedSearch) => SavedSearch,
): Promise<ApiResponse<SavedSearchView>> {
  return call(name, async () => {
    const searchId = parseInput(idSchema, id)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const current = searchesOf(db, actor.userId)
    const target = current.find((s) => s.id === searchId)
    if (!target) throw fail.notFound('Saved search')
    const updated = change(target)
    write((w) =>
      w.setList(
        'savedSearches',
        actor.userId,
        current.map((s) => (s.id === searchId ? updated : s)),
      ),
    )
    return ok(toSavedSearchView(await getDb(), updated))
  })
}

/** PATCH /api/v1/me/saved-searches/:id — alerts on/off, rename. */
export function update(
  id: string,
  patch: { alertEnabled?: boolean; label?: string },
): Promise<ApiResponse<SavedSearchView>> {
  return updateOne('savedSearches.update', id, (search) => {
    // parsed inside the call, so invalid input rejects instead of throwing synchronously
    const value = parseInput(updateSchema, patch)
    return {
      ...search,
      ...(value.alertEnabled !== undefined ? { alertEnabled: value.alertEnabled } : {}),
      ...(value.label !== undefined ? { label: value.label } : {}),
    }
  })
}

/** POST /api/v1/me/saved-searches/:id/viewed — "Run": new matches are counted from now. */
export function markViewed(id: string): Promise<ApiResponse<SavedSearchView>> {
  return updateOne('savedSearches.markViewed', id, (search) => ({ ...search, lastViewedAt: nowIso() }))
}

/** DELETE /api/v1/me/saved-searches/:id */
export function remove(id: string): Promise<ApiResponse<{ removed: boolean }>> {
  return call('savedSearches.remove', async () => {
    const searchId = parseInput(idSchema, id)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const current = searchesOf(db, actor.userId)
    if (!current.some((s) => s.id === searchId)) throw fail.notFound('Saved search')
    write((w) => w.setList('savedSearches', actor.userId, current.filter((s) => s.id !== searchId)))
    return ok({ removed: true })
  })
}
