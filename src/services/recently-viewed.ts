import { nowIso, nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import type { ApiResponse, ListingRef, RecentlyViewed } from '@/types'
import { call, ok, parseInput } from './api'
import { dbIndex, getDb, queryContext, write, type Db } from './db'
import { listingRefSchema } from './schemas'
import { getActor, type Actor } from './session'
import type { RecentlyViewedView } from './types'
import { canSeeListing, listingViewOf } from './views'

/**
 * Recently viewed listings, newest first, at most 20, kept per user (or per device for visitors).
 * record() also counts a view on the listing (seller statistics).
 */

export const RECENTLY_VIEWED_MAX = 20

function ownerOf(actor: Actor): string {
  return actor.userId ?? actor.visitorId
}

function rowsOf(db: Db, owner: string): RecentlyViewed[] {
  return db.recentlyViewed
    .filter((r) => r.userId === owner)
    .sort((a, b) => b.viewedAt.localeCompare(a.viewedAt))
}

/** GET /api/v1/me/recently-viewed — hydrated, newest first (listings no longer visible are left out). */
export function list(options: { limit?: number } = {}): Promise<ApiResponse<RecentlyViewedView[]>> {
  return call('recentlyViewed.list', async () => {
    const db = await getDb()
    const actor = getActor(db)
    const now = queryContext(db).now
    const limit = Math.min(RECENTLY_VIEWED_MAX, Math.max(1, options.limit ?? RECENTLY_VIEWED_MAX))
    const out: RecentlyViewedView[] = []
    for (const row of rowsOf(db, ownerOf(actor))) {
      if (out.length >= limit) break
      const listing = listingViewOf(row, db, actor, now)
      if (!listing) continue
      out.push({ listingType: row.listingType, listingId: row.listingId, viewedAt: row.viewedAt, listing })
    }
    return ok(out)
  })
}

/** POST /api/v1/me/recently-viewed — moves the listing to the top (deduped, max 20) and counts a view. */
export function record(ref: ListingRef): Promise<ApiResponse<{ recorded: boolean }>> {
  return call('recentlyViewed.record', async () => {
    const input = parseInput(listingRefSchema, ref)
    const db = await getDb()
    const actor = getActor(db)
    const index = dbIndex(db)
    const listing = input.listingType === 'car' ? index.carById.get(input.listingId) : index.partById.get(input.listingId)
    if (!listing || !canSeeListing(listing, actor)) return ok({ recorded: false })
    const owner = ownerOf(actor)
    const rows = rowsOf(db, owner).filter(
      (r) => !(r.listingType === input.listingType && r.listingId === input.listingId),
    )
    const next: RecentlyViewed[] = [{ userId: owner, ...input, viewedAt: nowIso() }, ...rows].slice(
      0,
      RECENTLY_VIEWED_MAX,
    )
    const ownListing = actor.userId !== null && listing.sellerUserId === actor.userId
    write((w) => {
      w.setList('recentlyViewed', owner, next)
      // sellers looking at their own listing do not inflate their views
      if (!ownListing && listing.status === 'published') {
        w.bumpStats(input, kigaliDateKey(nowMs()), { views: 1 })
      }
    })
    return ok({ recorded: true })
  })
}
