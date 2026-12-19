import { nowIso } from '@/lib/clock'
import type { ApiResponse, Business, Review, ReviewStatus } from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, type Db, write } from '../db'
import { auditEntry } from '../records'
import { idSchema } from '../schemas'
import { staffContext } from './shared'
import type { AdminReviewRow } from './types'

/**
 * Business review moderation: moderators and admins. Reviews are user content, so they sit with
 * Reports (section "reports"). Publishing or hiding recomputes the business rating from its
 * published reviews (average to one decimal; no rating when none are published).
 * Audits review.published / review.hidden.
 */

function row(db: Db, review: Review): AdminReviewRow {
  const business = dbIndex(db).businessById.get(review.businessId)
  return {
    ...review,
    business: { id: review.businessId, name: business?.name ?? '', slug: business?.slug ?? '' },
  }
}

/** GET /api/v1/admin/reviews?status=pending — pending reviews, oldest first. */
export function pendingReviews(): Promise<ApiResponse<AdminReviewRow[]>> {
  return call('admin.reviews.pending', async () => {
    const { db } = await staffContext('reports')
    const rows = db.reviews
      .filter((r) => r.status === 'pending')
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
      .map((r) => row(db, r))
    return ok(rows)
  })
}

function ratingAfter(db: Db, businessId: string, changed: Review): Business['rating'] {
  const published = db.reviews
    .map((r) => (r.id === changed.id ? changed : r))
    .filter((r) => r.businessId === businessId && r.status === 'published')
  if (published.length === 0) return undefined
  const sum = published.reduce((total, r) => total + r.rating, 0)
  return { avg: Math.round((sum / published.length) * 10) / 10, count: published.length }
}

async function setStatus(
  id: string,
  status: Extract<ReviewStatus, 'published' | 'hidden'>,
): Promise<AdminReviewRow> {
  const reviewId = parseInput(idSchema, id)
  const { db, actor } = await staffContext('reports', 'reports.resolve')
  const review = db.reviews.find((r) => r.id === reviewId)
  if (!review) throw fail.notFound('Review')
  if (review.status === status)
    throw fail.conflict(`This review is already ${status}.`, { reason: `already_${status}` })
  if (actor.memberships.some((m) => m.businessId === review.businessId)) {
    throw fail.forbidden('Nobody can moderate reviews of their own business.', {
      reason: 'self_approval',
    })
  }
  const updated: Review = { ...review, status }
  const business = dbIndex(db).businessById.get(review.businessId)
  write((w) => {
    w.upsert('reviews', updated)
    if (business) {
      const rating = ratingAfter(db, business.id, updated)
      const next: Business = { ...business }
      if (rating) next.rating = rating
      else delete next.rating
      w.upsert('businesses', next)
    }
    w.appendAudit(
      auditEntry({
        actorUserId: actor.userId,
        action: status === 'published' ? 'review.published' : 'review.hidden',
        targetType: 'review',
        targetId: review.id,
        meta: { businessId: review.businessId, rating: review.rating },
        at: nowIso(),
      }),
    )
  })
  return row(db, updated)
}

/** POST /api/v1/admin/reviews/:id/publish — audit review.published. */
export function publishReview(id: string): Promise<ApiResponse<AdminReviewRow>> {
  return call('admin.reviews.publish', async () => ok(await setStatus(id, 'published')))
}

/** POST /api/v1/admin/reviews/:id/hide — audit review.hidden. */
export function hideReview(id: string): Promise<ApiResponse<AdminReviewRow>> {
  return call('admin.reviews.hide', async () => ok(await setStatus(id, 'hidden')))
}
