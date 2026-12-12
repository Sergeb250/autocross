import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import { isStaff } from '@/lib/permissions'
import type { ApiResponse, AuditLog, ListingRef, Notification, Report, ReportReason } from '@/types'
import { call, fail, ok, parseInput, randomId } from './api'
import { dbIndex, getDb, write } from './db'
import { idSchema, listingTypeSchema, reportReasonSchema } from './schemas'
import { getActor, requireUser } from './session'
import { canSeeListing, listingTitle } from './views'

/**
 * Reports on listings (BRIEF §5, §9). Reporting needs a login (the UI opens the login sheet on
 * ApiError unauthorized). One report per listing per user: a second one is a conflict with
 * details.reason 'already_reported'. New reports land in the admin Reports queue as 'open'.
 */

const createSchema = z.object({
  listingType: listingTypeSchema,
  listingId: idSchema,
  reason: reportReasonSchema,
  note: z.string().trim().max(1000).default(''),
})

export interface CreateReportInput extends ListingRef {
  reason: ReportReason
  note?: string
}

/** POST /api/v1/reports */
export function create(input: CreateReportInput): Promise<ApiResponse<Report>> {
  return call('reports.create', async () => {
    const value = parseInput(createSchema, input)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const index = dbIndex(db)
    const listing =
      value.listingType === 'car' ? index.carById.get(value.listingId) : index.partById.get(value.listingId)
    if (!listing || !canSeeListing(listing, actor)) throw fail.notFound('Listing')
    if (listing.sellerUserId === actor.userId) {
      throw fail.forbidden('You cannot report your own listing.', { reason: 'own_listing' })
    }
    const existing = db.reports.find(
      (r) =>
        r.listingType === value.listingType &&
        r.listingId === value.listingId &&
        r.reporterUserId === actor.userId,
    )
    if (existing) {
      throw fail.conflict('You have already reported this listing.', { reason: 'already_reported' })
    }
    const at = nowIso()
    const report: Report = {
      id: `rep-${randomId()}`,
      listingType: value.listingType,
      listingId: value.listingId,
      reporterUserId: actor.userId,
      reason: value.reason,
      note: value.note,
      status: 'open',
      createdAt: at,
    }
    const audit: AuditLog = {
      id: `aud-${randomId()}`,
      actorUserId: actor.userId,
      action: 'report.created',
      targetType: 'report',
      targetId: report.id,
      reason: value.reason,
      createdAt: at,
      meta: { listingType: value.listingType, listingId: value.listingId },
    }
    const title = listingTitle(listing)
    const staffNotifications: Notification[] = db.users
      .filter((u) => isStaff(u.role) && u.status === 'active')
      .map((u) => ({
        id: `ntf-${randomId()}`,
        userId: u.id,
        type: 'report_received',
        payload: { title, reason: value.reason },
        href: '/admin/reports',
        createdAt: at,
      }))
    write((w) => {
      w.upsert('reports', report)
      w.upsert('notifications', ...staffNotifications)
      w.appendAudit(audit)
    })
    return ok(report)
  })
}

/** GET /api/v1/me/reports — whether the signed-in user already reported a listing. */
export function hasReported(ref: ListingRef): Promise<ApiResponse<boolean>> {
  return call('reports.hasReported', async () => {
    const db = await getDb()
    const actor = getActor(db)
    if (!actor.userId) return ok(false)
    return ok(
      db.reports.some(
        (r) =>
          r.listingType === ref.listingType &&
          r.listingId === ref.listingId &&
          r.reporterUserId === actor.userId,
      ),
    )
  })
}
