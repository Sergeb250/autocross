import { DAY, nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import type { ApiResponse } from '@/types'
import { call, ok } from '../api'
import { getDb } from '../db'
import { getActor, requireStaff } from '../session'
import { isOpenPlateCheck } from './review'
import { allListings, canOpenSection, sellerKey, staffContext } from './shared'
import type { AdminCounts, AdminDashboard, AdminTrendPoint } from './types'

/** Days in the dashboard trend chart. */
export const TREND_DAYS = 30

/**
 * GET /api/v1/admin/dashboard — admins and the owner (section "dashboard").
 * Counters: submitted listings, open reports (open or reviewing), pending verification cases,
 * listings first published in the last 7 days, sellers with at least one published listing,
 * pending promotion requests, pending reviews and open plate checks. Trend: the last 30 Kigali
 * days, oldest first, with listings published per day (from publishedAt) and contact taps and
 * views per day (daily stats, demo taps included).
 */
export function dashboard(): Promise<ApiResponse<AdminDashboard>> {
  return call('admin.dashboard', async () => {
    const { db } = await staffContext('dashboard')
    const now = nowMs()
    const listings = allListings(db)

    const weekAgo = now - 7 * DAY
    let pendingReview = 0
    let publishedLast7Days = 0
    const plateChecks = { awaitingSeller: 0, resubmitted: 0 }
    const sellers = new Set<string>()
    for (const { listing } of listings) {
      if (listing.status === 'submitted') pendingReview += 1
      if (listing.status === 'published') sellers.add(sellerKey(listing))
      const published = listing.publishedAt ? Date.parse(listing.publishedAt) : NaN
      if (!Number.isNaN(published) && published > weekAgo && published <= now)
        publishedLast7Days += 1
      if (isOpenPlateCheck(listing)) {
        if (listing.status === 'submitted') plateChecks.resubmitted += 1
        else plateChecks.awaitingSeller += 1
      }
    }

    const days: AdminTrendPoint[] = []
    const byDate = new Map<string, AdminTrendPoint>()
    for (let offset = TREND_DAYS - 1; offset >= 0; offset--) {
      const date = kigaliDateKey(now - offset * DAY)
      const point: AdminTrendPoint = { date, published: 0, contactTaps: 0, views: 0 }
      days.push(point)
      byDate.set(date, point)
    }
    for (const { listing } of listings) {
      if (!listing.publishedAt) continue
      const point = byDate.get(kigaliDateKey(listing.publishedAt))
      if (point) point.published += 1
    }
    for (const stat of db.dailyStats) {
      const point = byDate.get(stat.date)
      if (!point) continue
      point.contactTaps += stat.contactTaps
      point.views += stat.views
    }

    return ok({
      pendingReview,
      openReports: db.reports.filter((r) => r.status === 'open' || r.status === 'reviewing').length,
      pendingVerification: db.verificationCases.filter((c) => c.status === 'pending').length,
      publishedLast7Days,
      activeSellers: sellers.size,
      pendingPromotions: db.promotions.filter((p) => p.status === 'requested').length,
      pendingReviews: db.reviews.filter((r) => r.status === 'pending').length,
      plateChecks,
      trend: days,
    })
  })
}

/**
 * GET /api/v1/admin/counts — the sidebar badges for any staff member: submitted listings, open
 * plate checks, open reports, pending verification cases and promotion requests. A count is left
 * out when the member cannot open that section.
 */
export function counts(): Promise<ApiResponse<AdminCounts>> {
  return call('admin.counts', async () => {
    const db = await getDb()
    const actor = requireStaff(getActor(db))
    const out: AdminCounts = {}
    const listings = allListings(db)
    if (canOpenSection(actor, 'review')) {
      out.review = listings.filter(({ listing }) => listing.status === 'submitted').length
    }
    if (canOpenSection(actor, 'returns')) {
      out.returns = listings.filter(({ listing }) => isOpenPlateCheck(listing)).length
    }
    if (canOpenSection(actor, 'reports')) {
      out.reports = db.reports.filter((r) => r.status === 'open' || r.status === 'reviewing').length
    }
    if (canOpenSection(actor, 'verification')) {
      out.verification = db.verificationCases.filter((c) => c.status === 'pending').length
    }
    if (canOpenSection(actor, 'promotions')) {
      out.promotions = db.promotions.filter((p) => p.status === 'requested').length
    }
    return ok(out)
  })
}
