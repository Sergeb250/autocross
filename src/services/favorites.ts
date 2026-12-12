import { nowIso } from '@/lib/clock'
import type { ApiResponse, Favorite, ListingRef } from '@/types'
import { call, fail, ok, parseInput } from './api'
import { dbIndex, getDb, queryContext, write, type Db } from './db'
import { listingRefSchema } from './schemas'
import { getActor, requireUser } from './session'
import type { FavoriteView } from './types'
import { canSeeListing, listingViewOf } from './views'

/**
 * Favorites (hearts) of the signed-in user, newest first. Visitors get an empty ids() list; add,
 * remove and list need a login (ApiError unauthorized → the UI opens the login sheet).
 */

function favoritesOf(db: Db, userId: string): Favorite[] {
  return db.favorites
    .filter((f) => f.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function sameRef(a: ListingRef, b: ListingRef): boolean {
  return a.listingType === b.listingType && a.listingId === b.listingId
}

/** GET /api/v1/me/favorites/ids — refs only, for heart state ([] for visitors). */
export function ids(): Promise<ApiResponse<ListingRef[]>> {
  return call('favorites.ids', async () => {
    const db = await getDb()
    const actor = getActor(db)
    if (!actor.userId) return ok([])
    return ok(
      favoritesOf(db, actor.userId).map((f) => ({ listingType: f.listingType, listingId: f.listingId })),
    )
  })
}

/** GET /api/v1/me/favorites — hydrated listings (sold cars stay, with their status); signed in. */
export function list(): Promise<ApiResponse<FavoriteView[]>> {
  return call('favorites.list', async () => {
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const now = queryContext(db).now
    const out: FavoriteView[] = []
    for (const favorite of favoritesOf(db, actor.userId)) {
      const listing = listingViewOf(favorite, db, actor, now)
      if (!listing) continue
      out.push({
        listingType: favorite.listingType,
        listingId: favorite.listingId,
        createdAt: favorite.createdAt,
        listing,
      })
    }
    return ok(out)
  })
}

/** POST /api/v1/me/favorites — idempotent (adding twice keeps one). */
export function add(ref: ListingRef): Promise<ApiResponse<Favorite>> {
  return call('favorites.add', async () => {
    const input = parseInput(listingRefSchema, ref)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const index = dbIndex(db)
    const listing = input.listingType === 'car' ? index.carById.get(input.listingId) : index.partById.get(input.listingId)
    if (!listing || !canSeeListing(listing, actor)) throw fail.notFound('Listing')
    const current = favoritesOf(db, actor.userId)
    const existing = current.find((f) => sameRef(f, input))
    if (existing) return ok(existing)
    const favorite: Favorite = { userId: actor.userId, ...input, createdAt: nowIso() }
    write((w) => w.setList('favorites', actor.userId, [favorite, ...current]))
    return ok(favorite)
  })
}

/** DELETE /api/v1/me/favorites/:type/:id — idempotent. */
export function remove(ref: ListingRef): Promise<ApiResponse<{ removed: boolean }>> {
  return call('favorites.remove', async () => {
    const input = parseInput(listingRefSchema, ref)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const current = favoritesOf(db, actor.userId)
    const next = current.filter((f) => !sameRef(f, input))
    if (next.length === current.length) return ok({ removed: false })
    write((w) => w.setList('favorites', actor.userId, next))
    return ok({ removed: true })
  })
}
