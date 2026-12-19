/**
 * In-app notifications for the seven demo users. Payload keys match the templates in
 * src/lib/i18n/core/en.ts (notifications.<type>); enum values (channel, reason, status) are
 * stored raw and translated by src/lib/notifications.ts. Each row mirrors seeded data: the
 * enquiry, the moderation note, the report or the stock level it talks about.
 */
import { DEMO_ACCOUNTS } from '@/config/demo'
import type {
  Business,
  CarListing,
  Enquiry,
  Notification,
  NotificationType,
  PartListing,
  Promotion,
  Report,
  SavedSearch,
  VerificationCase,
} from '@/types'
import { CAR_PLAN, type CarPlan } from './car-plan'
import { DAY, HOUR, NOW_MS, isoAt } from './helpers'
import { BIZ, USR } from './ids'
import { carLabel, findPart, partLabel } from './lookup'
import type { SavedSearchSeed } from './activity'

interface Draft {
  userId: string
  type: NotificationType
  payload: Notification['payload']
  href?: string
  ms: number
  read: boolean
}

function carWhere(cars: CarListing[], predicate: (plan: CarPlan) => boolean): CarListing {
  const index = CAR_PLAN.findIndex(predicate)
  if (index < 0) throw new Error('Seed lookup failed: car plan')
  return cars[index]!
}

export function buildNotifications(input: {
  cars: CarListing[]
  parts: PartListing[]
  enquiries: Enquiry[]
  reports: Report[]
  cases: VerificationCase[]
  promotions: Promotion[]
  businesses: Business[]
  savedSearches: SavedSearchSeed
  searches: SavedSearch[]
}): Notification[] {
  const { cars, parts, enquiries, reports, cases, promotions, businesses } = input
  const drafts: Draft[] = []
  const add = (draft: Draft) => drafts.push(draft)
  const carById = new Map(cars.map((c) => [c.id, c]))
  const partById = new Map(parts.map((p) => [p.id, p]))
  const titleOf = (type: 'car' | 'part', id: string): string =>
    type === 'car' ? carLabel(carById.get(id)!) : partLabel(partById.get(id)!)
  const businessName = (id: string) => businesses.find((b) => b.id === id)!.name
  const latest = (predicate: (e: Enquiry) => boolean, count: number) =>
    enquiries
      .filter(predicate)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, count)

  const ericCar = carWhere(cars, (p) => p.seller === 'eric' && p.tag === 'demo_published')
  const ericCR = carWhere(cars, (p) => p.seller === 'eric' && p.tag === 'plate_mismatch')
  const kacCR = carWhere(cars, (p) => p.seller === 'kac' && p.tag === 'odometer_photo')
  const kacExpiring = carWhere(cars, (p) => p.seller === 'kac' && p.tag === 'expiring')
  const kacPrado = carWhere(cars, (p) => p.seller === 'kac' && p.tag === 'demo_published')
  const kacLc300 = carWhere(
    cars,
    (p) => p.seller === 'kac' && p.model === 'toyota-land-cruiser-300-j300',
  )
  const kacHilux = carWhere(cars, (p) => p.seller === 'kac' && p.model === 'toyota-hilux-an120')
  const ericMirror = parts.find((p) => p.sellerUserId === USR.eric && p.status === 'published')!
  const gikondoPads = findPart(parts, 'gikondo', '04465-42180')
  const gikondoPadsBrembo = findPart(parts, 'gikondo', 'P 83 110')
  const caliper = findPart(parts, 'gikondo', '47730-0K060')
  const disc = findPart(parts, 'gikondo', '09.A727.11')

  // ---- Aline (buyer)
  const ss1 = input.searches.find((s) => s.id === 'ss-001')!
  add({
    userId: USR.aline,
    type: 'saved_search_match',
    payload: { count: input.savedSearches.newMatches['ss-001'] ?? 1, label: ss1.label },
    href: `/cars?${ss1.query}`,
    ms: Math.min(
      NOW_MS - 20 * 60_000,
      Date.parse(input.savedSearches.newestMatchAt['ss-001'] ?? isoAt(NOW_MS)) + 30 * 60_000,
    ),
    read: false,
  })
  const warned = reports.find((r) => r.reporterUserId === USR.aline)!
  add({
    userId: USR.aline,
    type: 'report_resolved',
    payload: { title: titleOf(warned.listingType, warned.listingId) },
    href: '/account',
    ms: Date.parse(warned.resolution!.at) + 2 * HOUR,
    read: true,
  })

  // ---- Eric (individual seller)
  add({
    userId: USR.eric,
    type: 'listing_changes_requested',
    payload: { title: carLabel(ericCR), reason: ericCR.moderation!.reason },
    href: '/dashboard/inventory',
    ms: Date.parse(ericCR.moderation!.at) + 5 * 60_000,
    read: false,
  })
  latest((e) => e.listingId === ericCar.id, 3).forEach((enquiry, i) =>
    add({
      userId: USR.eric,
      type: 'new_enquiry',
      payload: { channel: enquiry.channel, title: carLabel(ericCar) },
      href: '/dashboard/enquiries',
      ms: Date.parse(enquiry.createdAt),
      read: i > 0,
    }),
  )
  add({
    userId: USR.eric,
    type: 'listing_approved',
    payload: { title: carLabel(ericCar) },
    href: '/dashboard/inventory',
    ms: Date.parse(ericCar.publishedAt!) + 10 * 60_000,
    read: true,
  })
  add({
    userId: USR.eric,
    type: 'listing_approved',
    payload: { title: partLabel(ericMirror) },
    href: '/dashboard/inventory',
    ms: Date.parse(ericMirror.publishedAt!) + 10 * 60_000,
    read: true,
  })
  const ericCase = cases.find((c) => c.subjectId === USR.eric)!
  add({
    userId: USR.eric,
    type: 'verification_decided',
    payload: { name: 'Eric Niyonzima', status: ericCase.status },
    href: '/dashboard/verification',
    ms: Date.parse(ericCase.decidedAt!) + 5 * 60_000,
    read: true,
  })

  // ---- Jean Claude (dealer)
  add({
    userId: USR.jeanClaude,
    type: 'listing_changes_requested',
    payload: { title: carLabel(kacCR), reason: kacCR.moderation!.reason },
    href: '/dashboard/inventory',
    ms: Date.parse(kacCR.moderation!.at) + 5 * 60_000,
    read: false,
  })
  const daysLeft = Math.max(1, Math.floor((Date.parse(kacExpiring.expiresAt!) - NOW_MS) / DAY))
  add({
    userId: USR.jeanClaude,
    type: 'listing_expiring',
    payload: { title: carLabel(kacExpiring), count: daysLeft },
    href: '/dashboard/inventory',
    ms: NOW_MS - 2 * HOUR,
    read: false,
  })
  latest((e) => e.businessId === BIZ.kacyiru && e.listingType === 'car', 4).forEach((enquiry, i) =>
    add({
      userId: USR.jeanClaude,
      type: 'new_enquiry',
      payload: { channel: enquiry.channel, title: titleOf('car', enquiry.listingId) },
      href: '/dashboard/enquiries',
      ms: Date.parse(enquiry.createdAt),
      read: i > 1,
    }),
  )
  for (const car of [kacPrado, kacLc300]) {
    add({
      userId: USR.jeanClaude,
      type: 'listing_approved',
      payload: { title: carLabel(car) },
      href: '/dashboard/inventory',
      ms: Date.parse(car.publishedAt!) + 10 * 60_000,
      read: true,
    })
  }
  const pradoPromo = promotions.find((p) => p.listingId === kacPrado.id)!
  add({
    userId: USR.jeanClaude,
    type: 'promotion_decided',
    payload: { title: carLabel(kacPrado), status: pradoPromo.status },
    href: '/dashboard/performance',
    ms: Date.parse(pradoPromo.decidedAt!) + 5 * 60_000,
    read: true,
  })
  const kacCase = cases.find((c) => c.subjectId === BIZ.kacyiru)!
  add({
    userId: USR.jeanClaude,
    type: 'verification_decided',
    payload: { name: 'Kacyiru Auto Studio', status: kacCase.status },
    href: '/dashboard/verification',
    ms: Date.parse(kacCase.decidedAt!) + 5 * 60_000,
    read: true,
  })

  // ---- Grace (parts shop)
  for (const part of [caliper, disc]) {
    add({
      userId: USR.grace,
      type: 'low_stock',
      payload: { count: part.quantity, title: partLabel(part) },
      href: '/dashboard/inventory',
      ms: Date.parse(part.stockUpdatedAt) + 10 * 60_000,
      read: false,
    })
  }
  latest((e) => e.businessId === BIZ.gikondo, 3).forEach((enquiry, i) =>
    add({
      userId: USR.grace,
      type: 'new_enquiry',
      payload: { channel: enquiry.channel, title: titleOf('part', enquiry.listingId) },
      href: '/dashboard/enquiries',
      ms: Date.parse(enquiry.createdAt),
      read: i > 0,
    }),
  )
  add({
    userId: USR.grace,
    type: 'listing_approved',
    payload: { title: partLabel(gikondoPads) },
    href: '/dashboard/inventory',
    ms: Date.parse(gikondoPads.publishedAt!) + 10 * 60_000,
    read: true,
  })

  // ---- Patrick (moderator)
  reports
    .filter((r) => r.status === 'open')
    .forEach((report, i) =>
      add({
        userId: USR.patrick,
        type: 'report_received',
        payload: { title: titleOf(report.listingType, report.listingId), reason: report.reason },
        href: '/admin/reports',
        ms: Date.parse(report.createdAt) + 2 * 60_000,
        read: i >= 2,
      }),
    )
  const pending = cases.filter((c) => c.status === 'pending')
  pending.forEach((item, i) =>
    add({
      userId: USR.patrick,
      type: 'verification_submitted',
      payload: { name: businessName(item.subjectId) },
      href: '/admin/verification',
      ms: Date.parse(item.createdAt) + 2 * 60_000,
      read: i === 0,
    }),
  )

  // ---- Diane (admin)
  reports
    .filter((r) => r.status === 'reviewing')
    .forEach((report) =>
      add({
        userId: USR.diane,
        type: 'report_received',
        payload: { title: titleOf(report.listingType, report.listingId), reason: report.reason },
        href: '/admin/reports',
        ms: Date.parse(report.createdAt) + 2 * 60_000,
        read: true,
      }),
    )
  for (const [promo, title] of [
    [
      promotions.find((p) => p.listingId === kacHilux.id && p.status === 'requested')!,
      carLabel(kacHilux),
    ],
    [
      promotions.find((p) => p.listingId === gikondoPadsBrembo.id && p.status === 'requested')!,
      partLabel(gikondoPadsBrembo),
    ],
  ] as const) {
    add({
      userId: USR.diane,
      type: 'promotion_requested',
      payload: { title },
      href: '/admin/promotions',
      ms: Date.parse(promo.createdAt) + 2 * 60_000,
      read: false,
    })
  }
  add({
    userId: USR.diane,
    type: 'verification_submitted',
    payload: { name: businessName(pending[pending.length - 1]!.subjectId) },
    href: '/admin/verification',
    ms: Date.parse(pending[pending.length - 1]!.createdAt) + 2 * 60_000,
    read: false,
  })

  for (const item of pending)
    add({
      userId: DEMO_ACCOUNTS.owner,
      type: 'verification_submitted',
      payload: { name: businessName(item.subjectId) },
      href: '/admin/verification',
      ms: Date.parse(item.createdAt) + 2 * 60_000,
      read: false,
    })
  return drafts
    .sort((a, b) => a.ms - b.ms)
    .map((draft, index): Notification => {
      const row: Notification = {
        id: `ntf-${String(index + 1).padStart(3, '0')}`,
        userId: draft.userId,
        type: draft.type,
        payload: draft.payload,
        createdAt: isoAt(draft.ms),
      }
      if (draft.href) row.href = draft.href
      if (draft.read) row.readAt = isoAt(Math.min(NOW_MS, draft.ms + 3 * HOUR))
      return row
    })
}
