import { z } from 'zod'
import { nowIso, nowMs } from '@/lib/clock'
import type { ApiResponse, Notification, Report, ReportAction, ReportStatus } from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, write } from '../db'
import { auditEntry, changeListingStatus, notificationFor } from '../records'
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
import type { AdminReportRow } from './types'

/**
 * Reports queue (BRIEF §9 /admin "Reports"): moderators and admins (section "reports").
 * Actions: dismiss, take down (archives the listing through changeListingStatus, reason
 * required), or warn the seller. The reporter always gets a 'report_resolved' notification.
 */

const REPORT_STATUSES = [
  'open',
  'reviewing',
  'actioned',
  'dismissed',
] as const satisfies readonly ReportStatus[]
const OPEN: ReadonlySet<ReportStatus> = new Set(['open', 'reviewing'])

const listSchema = z.object({ status: z.enum(REPORT_STATUSES).optional() })

/**
 * GET /api/v1/admin/reports?status= — reports newest first (open and reviewing ones before
 * resolved ones), with the listing summary, the reporter and how many open reports the listing has.
 */
export function list(
  input: { status?: ReportStatus } = {},
): Promise<ApiResponse<AdminReportRow[]>> {
  return call('admin.reports.list', async () => {
    const { status } = parseInput(listSchema, input)
    const { db } = await staffContext('reports')
    const now = nowMs()
    const openCount = new Map<string, number>()
    for (const report of db.reports) {
      if (!OPEN.has(report.status)) continue
      const key = `${report.listingType}:${report.listingId}`
      openCount.set(key, (openCount.get(key) ?? 0) + 1)
    }
    const rows = db.reports
      .filter((report) => !status || report.status === status)
      .map((report): AdminReportRow => {
        const listing = mergedListing(db, report)
        return {
          ...report,
          listing: listing ? listingSummary(db, listing, now) : null,
          reporter: report.reporterUserId ? personRef(db, report.reporterUserId) : null,
          openReportsOnListing: openCount.get(`${report.listingType}:${report.listingId}`) ?? 0,
          ...(report.resolution ? { resolvedBy: personRef(db, report.resolution.byUserId) } : {}),
        }
      })
      .sort(
        (a, b) =>
          Number(OPEN.has(b.status)) - Number(OPEN.has(a.status)) ||
          Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
          a.id.localeCompare(b.id),
      )
    return ok(rows)
  })
}

const resolveSchema = z.object({
  action: z.enum(['dismissed', 'taken_down', 'seller_warned']),
  note: z.string().trim().max(1000).optional(),
})

export interface ResolveReportInput {
  action: ReportAction
  /** the reason, recorded in the audit log (for a take-down it is also shown to the seller) */
  note: string
}

/**
 * POST /api/v1/admin/reports/:id/resolve
 * - dismissed → status 'dismissed', audit report.dismissed;
 * - seller_warned → status 'actioned', audit report.seller_warned, and the seller gets a
 *   'report_received' notification (payload { title, reason: <report reason code>, note? },
 *   link /dashboard/inventory): the existing type whose text names the listing and the report
 *   reason in both languages, which is exactly what a warning has to say;
 * - taken_down → the listing is archived through changeListingStatus (reason = note, required;
 *   audit listing.taken_down and a 'listing_rejected' notification to the seller), status
 *   'actioned'. Other open reports on the same listing are closed as actioned too.
 * Every reporter of a closed report gets 'report_resolved'. A report that is already resolved is a
 * conflict ('already_resolved'); staff cannot resolve reports on their own listings
 * ('self_approval'). Every action needs a note (validation_error 'reason_required') and the
 * 'reports.resolve' capability.
 */
export function resolve(
  id: string,
  input: ResolveReportInput,
): Promise<ApiResponse<AdminReportRow>> {
  return call('admin.reports.resolve', async () => {
    const reportId = parseInput(idSchema, id)
    const value = parseInput(resolveSchema, input)
    const { db, actor } = await staffContext('reports', 'reports.resolve')
    const report = db.reports.find((r) => r.id === reportId)
    if (!report) throw fail.notFound('Report')
    if (!OPEN.has(report.status))
      throw fail.conflict('This report is already resolved.', { reason: 'already_resolved' })
    const note = value.note && value.note.length > 0 ? value.note : undefined
    const listing = rawListing(db, report)
    if (listing && staffOwnsListing(actor, listing)) {
      throw fail.forbidden('Nobody can moderate their own listing.', { reason: 'self_approval' })
    }
    if (!note) throw fail.validation('A reason is required.', { reason: 'reason_required' })
    const at = nowIso()
    const title = listing ? listingTitle(listing) : ''
    const resolution: NonNullable<Report['resolution']> = {
      action: value.action,
      byUserId: actor.userId,
      at,
      ...(note ? { note } : {}),
    }
    const status: ReportStatus = value.action === 'dismissed' ? 'dismissed' : 'actioned'
    const closeOthers = value.action === 'taken_down'
    const closed: Report[] = db.reports
      .filter(
        (r) =>
          r.id === report.id ||
          (closeOthers &&
            OPEN.has(r.status) &&
            r.listingType === report.listingType &&
            r.listingId === report.listingId),
      )
      .map((r) => ({ ...r, status, resolution }))
    const notifications: Notification[] = closed
      .filter((r) => r.reporterUserId && dbIndex(db).userById.has(r.reporterUserId))
      .map((r) =>
        notificationFor({
          userId: r.reporterUserId!,
          type: 'report_resolved',
          payload: { title },
          at,
        }),
      )

    if (value.action === 'taken_down') {
      if (!listing) throw fail.notFound('Listing')
      changeListingStatus(db, listing, report.listingType, 'archived', actor, {
        reason: note,
        meta: { reportId: report.id, reportReason: report.reason },
        extra: (w) => {
          w.upsert('reports', ...closed)
          w.upsert('notifications', ...notifications)
        },
      })
    } else {
      const sellerNotice =
        value.action === 'seller_warned' && listing
          ? notificationFor({
              userId: listing.sellerUserId,
              type: 'report_received',
              payload: { title, reason: report.reason, ...(note ? { note } : {}) },
              href: '/dashboard/inventory',
              at,
            })
          : null
      const audit = auditEntry({
        actorUserId: actor.userId,
        action: value.action === 'dismissed' ? 'report.dismissed' : 'report.seller_warned',
        targetType: 'report',
        targetId: report.id,
        ...(note ? { reason: note } : {}),
        meta: {
          listingType: report.listingType,
          listingId: report.listingId,
          reportReason: report.reason,
          ...(listing ? { sellerUserId: listing.sellerUserId } : {}),
        },
        at,
      })
      write((w) => {
        w.upsert('reports', ...closed)
        w.upsert('notifications', ...notifications, ...(sellerNotice ? [sellerNotice] : []))
        w.appendAudit(audit)
      })
    }

    const updated = closed.find((r) => r.id === report.id)!
    const merged = mergedListing(db, report)
    return ok({
      ...updated,
      listing: merged
        ? {
            ...listingSummary(db, merged),
            ...(value.action === 'taken_down' ? { status: 'archived' as const } : {}),
          }
        : null,
      reporter: updated.reporterUserId ? personRef(db, updated.reporterUserId) : null,
      openReportsOnListing: db.reports.filter(
        (r) =>
          OPEN.has(r.status) &&
          !closed.some((c) => c.id === r.id) &&
          r.listingType === report.listingType &&
          r.listingId === report.listingId,
      ).length,
      resolvedBy: personRef(db, actor.userId),
    })
  })
}
