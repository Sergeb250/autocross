import { z } from 'zod'
import { nowIso, nowMs } from '@/lib/clock'
import type { ApiResponse, CarListing, PartListing, Promotion, PromotionStatus } from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { getDb, write, type Db } from '../db'
import { auditEntry, notificationFor } from '../records'
import { idSchema } from '../schemas'
import { listingTitle } from '../views'
import {
  listingSummary,
  mergedListing,
  personRef,
  rawListing,
  staffContext,
  staffOwnsListing,
} from './shared'
import type { AdminPromotionRow } from './types'

/**
 * Featured placement requests (BRIEF §9 /admin "Promotions"): admin only (section "promotions";
 * decisions need 'promotions.manage').
 * Approval sets the promotion's dates, makes it active and writes the listing's featuredUntil =
 * endsAt, so the listing shows the Featured label everywhere. The requester gets
 * 'promotion_decided' (payload { title, status }).
 */

const STATUSES = [
  'requested',
  'active',
  'ended',
  'declined',
] as const satisfies readonly PromotionStatus[]

/** Status as of now: an active promotion whose end has passed reads as 'ended'. */
export function effectiveStatus(promotion: Promotion, now = nowMs()): PromotionStatus {
  if (promotion.status === 'active' && Date.parse(promotion.endsAt) <= now) return 'ended'
  return promotion.status
}

function row(db: Db, promotion: Promotion, now: number): AdminPromotionRow {
  const listing = mergedListing(db, promotion)
  return {
    ...promotion,
    status: effectiveStatus(promotion, now),
    listing: listing ? listingSummary(db, listing, now) : null,
    requestedBy: personRef(db, promotion.requestedByUserId),
    ...(promotion.decidedByUserId ? { decidedBy: personRef(db, promotion.decidedByUserId) } : {}),
  }
}

const listSchema = z.object({ status: z.enum(STATUSES).optional() })

/** GET /api/v1/admin/promotions?status= — requests first (oldest first), then the rest newest first. */
export function list(
  input: { status?: PromotionStatus } = {},
): Promise<ApiResponse<AdminPromotionRow[]>> {
  return call('admin.promotions.list', async () => {
    const { status } = parseInput(listSchema, input)
    const { db } = await staffContext('promotions')
    const now = nowMs()
    const rows = db.promotions
      .map((p) => row(db, p, now))
      .filter((p) => !status || p.status === status)
      .sort((a, b) => {
        const ra = a.status === 'requested'
        const rb = b.status === 'requested'
        if (ra !== rb) return ra ? -1 : 1
        const diff = Date.parse(a.createdAt) - Date.parse(b.createdAt)
        return ra ? diff : -diff
      })
    return ok(rows)
  })
}

const isoDateTime = z.iso.datetime({ offset: true })
const approveSchema = z
  .object({
    startsAt: isoDateTime,
    endsAt: isoDateTime,
    note: z.string().trim().max(500).optional(),
  })
  .refine((v) => Date.parse(v.endsAt) > Date.parse(v.startsAt), {
    message: 'The end must be after the start.',
    path: ['endsAt'],
  })

function requested(db: Db, id: string): Promotion {
  const promotion = db.promotions.find((p) => p.id === id)
  if (!promotion) throw fail.notFound('Promotion')
  if (promotion.status !== 'requested') {
    throw fail.conflict('This request has already been decided.', { reason: 'already_decided' })
  }
  return promotion
}

/**
 * POST /api/v1/admin/promotions/:id/approve — { startsAt, endsAt } (ISO date-times, end after
 * start and in the future). Status 'active'; the listing's featuredUntil becomes endsAt. Audit
 * promotion.approved. Admins cannot approve promotions of their own listings ('self_approval').
 */
export function approve(
  id: string,
  input: { startsAt: string; endsAt: string; note?: string },
): Promise<ApiResponse<AdminPromotionRow>> {
  return call('admin.promotions.approve', async () => {
    const promotionId = parseInput(idSchema, id)
    const value = parseInput(approveSchema, input)
    const { db, actor } = await staffContext('promotions', 'promotions.manage')
    const promotion = requested(db, promotionId)
    if (Date.parse(value.endsAt) <= nowMs()) {
      throw fail.validation('The end must be in the future.', { reason: 'ends_in_past' })
    }
    const listing = rawListing(db, promotion)
    if (!listing) throw fail.notFound('Listing')
    if (staffOwnsListing(actor, listing)) {
      throw fail.forbidden('Nobody can approve a promotion of their own listing.', {
        reason: 'self_approval',
      })
    }
    const at = nowIso()
    const startsAt = new Date(value.startsAt).toISOString()
    const endsAt = new Date(value.endsAt).toISOString()
    const updated: Promotion = {
      ...promotion,
      startsAt,
      endsAt,
      status: 'active',
      decidedByUserId: actor.userId,
      decidedAt: at,
    }
    write((w) => {
      w.upsert('promotions', updated)
      if (promotion.listingType === 'car')
        w.upsert('cars', { ...(listing as CarListing), featuredUntil: endsAt })
      else w.upsert('parts', { ...(listing as PartListing), featuredUntil: endsAt })
      w.upsert(
        'notifications',
        notificationFor({
          userId: promotion.requestedByUserId,
          type: 'promotion_decided',
          payload: { title: listingTitle(listing), status: 'active' },
          href: '/dashboard/performance',
          at,
        }),
      )
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'promotion.approved',
          targetType: 'promotion',
          targetId: promotion.id,
          ...(value.note ? { reason: value.note } : {}),
          meta: {
            listingType: promotion.listingType,
            listingId: promotion.listingId,
            startsAt,
            endsAt,
          },
          at,
        }),
      )
    })
    return ok(row(await getDb(), updated, nowMs()))
  })
}

const declineSchema = z.object({ reason: z.string().trim().min(1).max(500) })

/** POST /api/v1/admin/promotions/:id/decline — reason required (sent to the seller); audit promotion.declined. */
export function decline(id: string, reason: string): Promise<ApiResponse<AdminPromotionRow>> {
  return call('admin.promotions.decline', async () => {
    const promotionId = parseInput(idSchema, id)
    const value = parseInput(declineSchema, { reason })
    const { db, actor } = await staffContext('promotions', 'promotions.manage')
    const promotion = requested(db, promotionId)
    const listing = rawListing(db, promotion)
    const at = nowIso()
    const note = value.reason && value.reason.length > 0 ? value.reason : undefined
    const updated: Promotion = {
      ...promotion,
      status: 'declined',
      decidedByUserId: actor.userId,
      decidedAt: at,
    }
    write((w) => {
      w.upsert('promotions', updated)
      w.upsert(
        'notifications',
        notificationFor({
          userId: promotion.requestedByUserId,
          type: 'promotion_decided',
          payload: {
            title: listing ? listingTitle(listing) : '',
            status: 'declined',
            ...(note ? { reason: note } : {}),
          },
          href: '/dashboard/performance',
          at,
        }),
      )
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'promotion.declined',
          targetType: 'promotion',
          targetId: promotion.id,
          ...(note ? { reason: note } : {}),
          meta: { listingType: promotion.listingType, listingId: promotion.listingId },
          at,
        }),
      )
    })
    return ok(row(await getDb(), updated, nowMs()))
  })
}
