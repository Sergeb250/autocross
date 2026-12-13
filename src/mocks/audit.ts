/**
 * Exactly 60 audit entries over the last 30 days. Every entry mirrors something that exists in
 * the seed: the reports and their resolutions, verification decisions, active promotions,
 * published or hidden reviews and the listing status changes. Catalogue, settings, localization
 * and "view as" entries fill in the admin work that has no other trace in the data. When more
 * events exist than fit, the newest listing events win.
 */
import type {
  AuditAction,
  AuditLog,
  AuditTargetType,
  CarListing,
  ID,
  PartListing,
  Promotion,
  Report,
  Review,
  VerificationCase,
} from '@/types'
import { DAY, NOW_MS, daysAgoMs } from './helpers'
import { USR } from './ids'

export const AUDIT_COUNT = 60
export const AUDIT_DAYS = 30

interface Event {
  ms: number
  actor: ID | 'system'
  action: AuditAction
  targetType: AuditTargetType
  targetId: ID
  reason?: string
  meta?: Record<string, string | number | boolean>
}

const WINDOW_START = NOW_MS - AUDIT_DAYS * DAY

function ev(
  ms: number,
  actor: ID | 'system',
  action: AuditAction,
  targetType: AuditTargetType,
  targetId: ID,
  extra: Pick<Event, 'reason' | 'meta'> = {},
): Event {
  return { ms, actor, action, targetType, targetId, ...extra }
}

export function buildAuditLogs(input: {
  cars: CarListing[]
  parts: PartListing[]
  reports: Report[]
  cases: VerificationCase[]
  promotions: Promotion[]
  reviews: Review[]
}): AuditLog[] {
  const fixed: Event[] = []

  // reports and what moderators did with them
  for (const report of input.reports) {
    fixed.push(
      ev(
        Date.parse(report.createdAt),
        report.reporterUserId ?? 'system',
        'report.created',
        'report',
        report.id,
        { reason: report.reason },
      ),
    )
    const resolution = report.resolution
    if (!resolution) continue
    const at = Date.parse(resolution.at)
    if (resolution.action === 'dismissed') {
      fixed.push(
        ev(at, resolution.byUserId, 'report.dismissed', 'report', report.id, {
          reason: resolution.note,
        }),
      )
    } else if (resolution.action === 'seller_warned') {
      fixed.push(
        ev(at, resolution.byUserId, 'report.seller_warned', 'report', report.id, {
          reason: resolution.note,
        }),
      )
    } else {
      fixed.push(
        ev(at, resolution.byUserId, 'listing.taken_down', report.listingType, report.listingId, {
          reason: resolution.note,
          meta: { reportId: report.id },
        }),
      )
    }
  }

  // verification
  for (const item of input.cases) {
    if (!item.decidedAt || !item.reviewerId) continue
    const decided = Date.parse(item.decidedAt)
    if (decided < WINDOW_START) continue
    fixed.push(
      ev(
        decided - 25 * 60_000,
        item.reviewerId,
        'verification.document_opened',
        'verification_case',
        item.id,
      ),
    )
    if (item.status === 'approved') {
      fixed.push(
        ev(decided, item.reviewerId, 'verification.approved', 'verification_case', item.id, {
          reason: item.decisionNote,
        }),
      )
    }
  }

  // featured placement approved by the admin
  for (const promo of input.promotions) {
    if (promo.status !== 'active' || !promo.decidedAt || !promo.decidedByUserId) continue
    fixed.push(
      ev(
        Date.parse(promo.decidedAt),
        promo.decidedByUserId,
        'promotion.approved',
        'promotion',
        promo.id,
      ),
    )
  }

  // reviews moderated in the last 30 days
  for (const review of input.reviews) {
    if (review.status === 'pending') continue
    const at = Date.parse(review.createdAt) + 0.9 * DAY
    if (at < WINDOW_START || at > NOW_MS) continue
    fixed.push(
      ev(
        at,
        USR.patrick,
        review.status === 'published' ? 'review.published' : 'review.hidden',
        'review',
        review.id,
        {
          reason:
            review.status === 'hidden'
              ? 'Contains a phone number and a personal insult'
              : undefined,
        },
      ),
    )
  }

  // admin work with no other trace in the data
  fixed.push(
    ev(daysAgoMs(29), USR.diane, 'settings.updated', 'settings', 'settings', {
      meta: { setting: 'listingExpiryDays', from: 45, to: 60 },
    }),
    ev(daysAgoMs(26), USR.diane, 'settings.updated', 'settings', 'settings', {
      meta: { setting: 'staleStockDays', from: 10, to: 7 },
    }),
    ev(daysAgoMs(24.4), USR.diane, 'catalogue.created', 'vehicle_model', 'byd-atto-3'),
    ev(
      daysAgoMs(24.3),
      USR.diane,
      'catalogue.created',
      'vehicle_variant',
      'var-byd-atto-3-extended-range',
    ),
    ev(
      daysAgoMs(21),
      USR.diane,
      'catalogue.created',
      'part_category',
      'cat-batteries-battery-chargers',
    ),
    ev(
      daysAgoMs(19),
      USR.diane,
      'catalogue.updated',
      'part_catalog_entry',
      'pce-toyota-pads-42180',
      {
        reason: 'Corrected the OEM number format',
      },
    ),
    ev(daysAgoMs(15.2), USR.diane, 'role.viewed_as', 'user', USR.aline, {
      meta: { role: 'buyer' },
    }),
    ev(daysAgoMs(9.1), USR.diane, 'role.viewed_as', 'user', USR.grace, {
      meta: { role: 'parts_shop' },
    }),
    ev(daysAgoMs(5.4), USR.diane, 'role.viewed_as', 'user', USR.jeanClaude, {
      meta: { role: 'dealer' },
    }),
    ev(daysAgoMs(22.1), USR.diane, 'user.suspended', 'user', USR.fabrice, {
      reason: 'Possible duplicate account, waiting for the ID check',
    }),
    ev(daysAgoMs(21.4), USR.diane, 'user.reinstated', 'user', USR.fabrice, {
      reason: 'ID checked, the two accounts belong to different people',
    }),
    ev(
      daysAgoMs(12.5),
      USR.diane,
      'localization.updated',
      'translation',
      'listing.price.discount',
      {
        meta: { locale: 'rw' },
      },
    ),
    ev(
      daysAgoMs(7.7),
      USR.diane,
      'localization.updated',
      'translation',
      'notifications.low_stock',
      {
        meta: { locale: 'rw' },
      },
    ),
  )

  // listing status changes of the last 30 days
  const listingEvents: Event[] = []
  const collect = (type: 'car' | 'part', listing: CarListing | PartListing) => {
    for (const step of listing.statusHistory) {
      const at = Date.parse(step.at)
      if (at < WINDOW_START) continue
      if (step.from === 'draft' && step.to === 'submitted') {
        listingEvents.push(ev(at, step.byUserId, 'listing.submitted', type, listing.id))
      } else if (step.from === 'submitted' && step.to === 'published') {
        listingEvents.push(ev(at, step.byUserId, 'listing.approved', type, listing.id))
      } else if (step.to === 'changes_requested') {
        listingEvents.push(
          ev(at, step.byUserId, 'listing.changes_requested', type, listing.id, {
            reason: step.reason,
          }),
        )
      } else if (
        step.from === 'published' &&
        (step.to === 'paused' || step.to === 'sold' || step.to === 'out_of_stock')
      ) {
        listingEvents.push(
          ev(at, step.byUserId, 'listing.status_changed', type, listing.id, {
            meta: { from: step.from, to: step.to },
          }),
        )
      }
    }
  }
  input.cars.forEach((car) => collect('car', car))
  input.parts.forEach((part) => collect('part', part))

  const byNewest = (a: Event, b: Event) => b.ms - a.ms
  let chosen = fixed.filter((e) => e.ms >= WINDOW_START && e.ms <= NOW_MS).sort(byNewest)
  if (chosen.length > AUDIT_COUNT) chosen = chosen.slice(0, AUDIT_COUNT)
  const fill = listingEvents.sort(byNewest).slice(0, AUDIT_COUNT - chosen.length)
  chosen = [...chosen, ...fill]
  if (chosen.length !== AUDIT_COUNT) {
    throw new Error(`Audit log has ${chosen.length} entries, expected ${AUDIT_COUNT}`)
  }

  return chosen
    .sort((a, b) => a.ms - b.ms)
    .map((event, index): AuditLog => {
      const row: AuditLog = {
        id: `aud-${String(index + 1).padStart(3, '0')}`,
        actorUserId: event.actor,
        action: event.action,
        targetType: event.targetType,
        targetId: event.targetId,
        createdAt: new Date(event.ms).toISOString(),
      }
      if (event.reason) row.reason = event.reason
      if (event.meta) row.meta = event.meta
      return row
    })
}
