import { DEMO_ACCOUNTS, DEMO_NOW_MS } from '@/config/demo'
import { kigaliDateKey } from '@/lib/dates'
import { createFixtureSeed } from '@/services/testing/fixture-seed'
import type { DailyStat, Enquiry, Media, Notification, SeedDb } from '@/types'

/**
 * Seller/account fixture: the shared service fixture (services/testing/fixture-seed.ts) plus what
 * the seller and account tests need:
 * - Alexis (dealer, STAFF at Kacyiru Auto Studio) — a business member who does not own the business;
 * - car-9: Kacyiru car listed by Alexis, changes requested with a moderator reason;
 * - car-10: Eric's published car expiring in 3 days; car-5 (Eric's draft) gets 4 photos;
 * - daily stats for car-1: 10 views / 1 tap a day for the last 30 days, 5 views / 2 taps a day
 *   for the 30 days before (views 300 vs 150, taps 30 vs 60);
 * - enquiries from Aline and a visitor; notifications for Aline.
 */

const DAY = 86_400_000
export const ALEXIS = 'usr-alexis-mugisha'
const ago = (days: number) => new Date(DEMO_NOW_MS - days * DAY).toISOString()
const ahead = (days: number) => new Date(DEMO_NOW_MS + days * DAY).toISOString()

export function photos(count: number, prefix = 'p'): Media[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i}`,
    url: `/images/rav4-0${(i % 4) + 1}-960.webp`,
    kind: 'exterior' as const,
    alt: '',
    sortOrder: i,
    width: 960,
    height: 720,
  }))
}

export function createSellerFixture(): SeedDb {
  // the shared fixture reuses module-level arrays: clone before changing anything
  const seed = structuredClone(createFixtureSeed())
  const car1 = seed.cars.find((c) => c.id === 'car-1')!
  const car5 = seed.cars.find((c) => c.id === 'car-5')!
  car5.media = photos(4, 'car-5')

  seed.users.push({
    ...seed.users.find((u) => u.id === DEMO_ACCOUNTS.dealer)!,
    id: ALEXIS,
    name: 'Alexis Mugisha',
    phone: '+250788100009',
    email: 'alexis@example.com',
  })
  seed.members.push({
    businessId: 'biz-kacyiru-auto-studio',
    userId: ALEXIS,
    role: 'staff',
    status: 'active',
    joinedAt: ago(100),
  })

  seed.cars.push(
    {
      ...car1,
      id: 'car-9',
      ref: 'AX-1009',
      slug: 'toyota-rav4-2-5-gx-2018-ax-1009',
      sellerUserId: ALEXIS,
      year: 2018,
      status: 'changes_requested',
      featuredUntil: undefined,
      publishedAt: undefined,
      expiresAt: undefined,
      media: photos(5, 'car-9'),
      moderation: {
        reason: 'Plate number does not match the photos',
        byUserId: DEMO_ACCOUNTS.moderator,
        at: ago(1),
      },
      statusHistory: [
        { from: null, to: 'draft', byUserId: ALEXIS, at: ago(5) },
        { from: 'draft', to: 'submitted', byUserId: ALEXIS, at: ago(4) },
        {
          from: 'submitted',
          to: 'changes_requested',
          byUserId: DEMO_ACCOUNTS.moderator,
          at: ago(1),
        },
      ],
      createdAt: ago(5),
      updatedAt: ago(1),
    },
    {
      ...car1,
      id: 'car-10',
      ref: 'AX-1010',
      slug: 'toyota-rav4-2-5-gx-2019-ax-1010',
      sellerUserId: DEMO_ACCOUNTS.individual_seller,
      businessId: undefined,
      status: 'published',
      featuredUntil: undefined,
      moderation: undefined,
      publishedAt: ago(57),
      expiresAt: ahead(3),
      statusHistory: [
        { from: null, to: 'draft', byUserId: DEMO_ACCOUNTS.individual_seller, at: ago(59) },
        { from: 'draft', to: 'submitted', byUserId: DEMO_ACCOUNTS.individual_seller, at: ago(58) },
        { from: 'submitted', to: 'published', byUserId: DEMO_ACCOUNTS.moderator, at: ago(57) },
      ],
      createdAt: ago(59),
      updatedAt: ago(57),
    },
  )
  // car-1 was published 5 days ago (history replay for the active-listings KPI)
  car1.statusHistory = [
    { from: null, to: 'draft', byUserId: DEMO_ACCOUNTS.dealer, at: ago(30) },
    { from: 'draft', to: 'submitted', byUserId: DEMO_ACCOUNTS.dealer, at: ago(6) },
    { from: 'submitted', to: 'published', byUserId: DEMO_ACCOUNTS.moderator, at: ago(5) },
  ]

  const stats: DailyStat[] = []
  for (let i = 0; i < 60; i++) {
    const recent = i < 30
    stats.push({
      listingType: 'car',
      listingId: 'car-1',
      date: kigaliDateKey(DEMO_NOW_MS - i * DAY),
      views: recent ? 10 : 5,
      contactTaps: recent ? 1 : 2,
    })
  }
  seed.dailyStats = stats

  const enquiry = (id: string, extra: Partial<Enquiry>, hoursAgo: number): Enquiry => ({
    id,
    listingType: 'car',
    listingId: 'car-1',
    sellerUserId: DEMO_ACCOUNTS.dealer,
    businessId: 'biz-kacyiru-auto-studio',
    channel: 'whatsapp',
    status: 'new',
    tapCount: 1,
    createdAt: new Date(DEMO_NOW_MS - hoursAgo * 3_600_000).toISOString(),
    lastTapAt: new Date(DEMO_NOW_MS - hoursAgo * 3_600_000).toISOString(),
    ...extra,
  })
  seed.enquiries = [
    enquiry('enq-1', { buyerUserId: DEMO_ACCOUNTS.buyer }, 2),
    enquiry('enq-2', { visitorId: 'v-test', channel: 'call' }, 5),
    enquiry(
      'enq-3',
      {
        listingId: 'car-2',
        sellerUserId: DEMO_ACCOUNTS.individual_seller,
        businessId: undefined,
        buyerUserId: DEMO_ACCOUNTS.buyer,
        channel: 'show_contacts',
      },
      30,
    ),
  ]

  const notification = (id: string, hoursAgo: number, readAt?: string): Notification => ({
    id,
    userId: DEMO_ACCOUNTS.buyer,
    type: 'saved_search_match',
    payload: { count: 2, label: 'Toyota RAV4' },
    href: '/saved-searches',
    createdAt: new Date(DEMO_NOW_MS - hoursAgo * 3_600_000).toISOString(),
    ...(readAt ? { readAt } : {}),
  })
  seed.notifications = [
    notification('ntf-1', 10),
    notification('ntf-2', 1),
    notification('ntf-3', 50, ago(1)),
  ]
  return seed
}
