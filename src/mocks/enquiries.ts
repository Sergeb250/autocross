/**
 * Exactly 140 enquiries (recorded contact taps): about 55% WhatsApp, 25% call and 20% "show
 * contacts". They sit on listings that were live, never exceed a listing's contact taps, and
 * include the demo scenarios:
 * - Kacyiru Auto Studio and Kimironko Car Centre (the dealer demo businesses): 32 together;
 * - Gikondo Brake & Clutch Centre (the parts-shop demo business): exactly 12;
 * - Eric Niyonzima's published car: exactly 6;
 * - Aline Uwase (the buyer demo): exactly 5, the rest come from visitors or from another buyer.
 */
import type { Rng } from '@/lib/prng'
import type {
  CarListing,
  Enquiry,
  EnquiryChannel,
  EnquiryStatus,
  ID,
  ListingType,
  PartListing,
} from '@/types'
import type { ListingTotals } from './activity-stats'
import { CAR_PLAN } from './car-plan'
import { DAY, NOW_MS, daysAgoMs, isoAt } from './helpers'
import { BIZ, USR } from './ids'

export const ENQUIRY_COUNT = 140
export const ALINE_ENQUIRY_COUNT = 5

type AnyListing = { type: ListingType; listing: CarListing | PartListing }

interface Pool {
  entries: AnyListing[]
  capacity: Map<ID, number>
  views: Map<ID, number>
}

function liveWindow(item: AnyListing): { start: number; end: number } {
  const published = Date.parse(item.listing.publishedAt!)
  const status = item.listing.status
  let end = NOW_MS - 12 * 60_000
  if (status === 'paused' || status === 'sold' || status === 'archived') {
    const last = item.listing.statusHistory[item.listing.statusHistory.length - 1]
    if (last) end = Math.min(end, Date.parse(last.at))
  }
  return { start: Math.max(published + 30 * 60_000, NOW_MS - 45 * DAY), end }
}

function statusFor(ageDays: number, rng: Rng): EnquiryStatus {
  if (ageDays < 2)
    return rng.weighted<EnquiryStatus>([
      ['new', 75],
      ['contacted', 20],
      ['closed', 5],
    ])
  if (ageDays < 10)
    return rng.weighted<EnquiryStatus>([
      ['new', 25],
      ['contacted', 45],
      ['closed', 30],
    ])
  return rng.weighted<EnquiryStatus>([
    ['new', 8],
    ['contacted', 32],
    ['closed', 60],
  ])
}

function pickListing(pool: Pool, entries: AnyListing[], rng: Rng): AnyListing {
  const open = entries.filter((e) => (pool.capacity.get(e.listing.id) ?? 0) > 0)
  const source = open.length > 0 ? open : entries
  return rng.weighted(
    source.map((e) => [e, Math.max(1, pool.views.get(e.listing.id) ?? 1)] as const),
  )
}

export function buildEnquiries(
  rng: Rng,
  cars: CarListing[],
  parts: PartListing[],
  totals: Map<ID, ListingTotals>,
): Enquiry[] {
  const live: AnyListing[] = [
    ...cars.filter((c) => c.publishedAt).map((listing) => ({ type: 'car' as const, listing })),
    ...parts.filter((p) => p.publishedAt).map((listing) => ({ type: 'part' as const, listing })),
  ]
  const pool: Pool = {
    entries: live,
    capacity: new Map(live.map((e) => [e.listing.id, totals.get(e.listing.id)?.taps ?? 0])),
    views: new Map(live.map((e) => [e.listing.id, totals.get(e.listing.id)?.views ?? 0])),
  }

  const ericCarIndex = CAR_PLAN.findIndex((p) => p.seller === 'eric' && p.tag === 'demo_published')
  const ericCar = cars[ericCarIndex]!
  const prado = cars[CAR_PLAN.findIndex((p) => p.seller === 'kac' && p.tag === 'demo_published')]!
  const kimRav4 = cars[CAR_PLAN.findIndex((p) => p.seller === 'kim' && p.featured)]!
  const gikondoPads = parts.find(
    (p) => p.businessId === BIZ.gikondo && p.oemNumber === '04465-42180',
  )!
  const niboyeFilter = parts.find((p) => p.businessId === BIZ.niboye && p.oemNumber === 'C 25 114')!
  const byId = new Map(live.map((e) => [e.listing.id, e]))
  const entryOf = (listing: CarListing | PartListing): AnyListing => byId.get(listing.id)!

  interface Slot {
    item: AnyListing
    buyer?: ID
    channel?: EnquiryChannel
    /** fixed age in days for the buyer demo */
    ageDays?: number
  }
  const slots: Slot[] = []

  // the buyer demo: exactly 5
  const alineRows: [CarListing | PartListing, EnquiryChannel, number][] = [
    [prado, 'whatsapp', 3.2],
    [kimRav4, 'call', 5.6],
    [ericCar, 'show_contacts', 9.4],
    [gikondoPads, 'whatsapp', 1.3],
    [niboyeFilter, 'call', 6.8],
  ]
  for (const [listing, channel, ageDays] of alineRows) {
    slots.push({ item: entryOf(listing), buyer: USR.aline, channel, ageDays })
    pool.capacity.set(listing.id, Math.max(0, (pool.capacity.get(listing.id) ?? 0) - 1))
  }

  const isEricCar = (e: AnyListing) => e.listing.id === ericCar.id
  const isBusiness = (e: AnyListing, id: ID) => e.listing.businessId === id
  const buckets: { entries: AnyListing[]; count: number }[] = [
    { entries: live.filter(isEricCar), count: 5 },
    { entries: live.filter((e) => isBusiness(e, BIZ.gikondo)), count: 11 },
    { entries: live.filter((e) => isBusiness(e, BIZ.kacyiru) && e.type === 'car'), count: 21 },
    { entries: live.filter((e) => isBusiness(e, BIZ.kimironko)), count: 11 },
  ]
  const reserved = new Set<ID>([
    ...buckets.flatMap((b) => b.entries.map((e) => e.listing.id)),
    ...live.filter((e) => isBusiness(e, BIZ.kacyiru)).map((e) => e.listing.id),
  ])
  const others = live.filter((e) => !reserved.has(e.listing.id))
  const remaining = ENQUIRY_COUNT - slots.length - buckets.reduce((sum, b) => sum + b.count, 0)
  buckets.push({ entries: others, count: remaining })

  const draw = rng.fork('draw')
  for (const bucket of buckets) {
    for (let i = 0; i < bucket.count; i++) {
      const item = pickListing(pool, bucket.entries, draw)
      slots.push({ item })
      pool.capacity.set(item.listing.id, Math.max(0, (pool.capacity.get(item.listing.id) ?? 0) - 1))
    }
  }

  // channels: 77 WhatsApp, 35 call, 28 show contacts overall
  const explicit = slots.filter((s) => s.channel)
  const need: Record<EnquiryChannel, number> = { whatsapp: 77, call: 35, show_contacts: 28 }
  for (const slot of explicit) need[slot.channel!] -= 1
  const channelPool = rng
    .fork('channels')
    .shuffle<EnquiryChannel>([
      ...Array.from({ length: need.whatsapp }, () => 'whatsapp' as const),
      ...Array.from({ length: need.call }, () => 'call' as const),
      ...Array.from({ length: need.show_contacts }, () => 'show_contacts' as const),
    ])
  let channelIndex = 0

  // a second signed-in buyer made 14 of the other enquiries
  const otherBuyerSlots = new Set(
    rng.fork('buyers').sample(
      slots.map((_, i) => i).filter((i) => !slots[i]!.buyer),
      14,
    ),
  )

  const timing = rng.fork('timing')
  const used = new Map<ID, number>()
  const rows = slots.map((slot, index): Omit<Enquiry, 'id'> => {
    const listing = slot.item.listing
    const window = liveWindow(slot.item)
    const createdMs =
      slot.ageDays !== undefined
        ? Math.max(daysAgoMs(slot.ageDays), Date.parse(listing.publishedAt!) + 60 * 60_000)
        : Math.round(window.end - (window.end - window.start) * Math.pow(timing.next(), 1.6))
    const left = (totals.get(listing.id)?.taps ?? 1) - (used.get(listing.id) ?? 0)
    const wanted = timing.weighted<number>([
      [1, 75],
      [2, 20],
      [3, 5],
    ])
    const tapCount = Math.max(1, Math.min(wanted, left))
    used.set(listing.id, (used.get(listing.id) ?? 0) + tapCount)
    const channel = slot.channel ?? channelPool[channelIndex++]!
    const lastTapMs = createdMs + (tapCount - 1) * timing.int(1, 4) * 60_000
    const row: Omit<Enquiry, 'id'> = {
      listingType: slot.item.type,
      listingId: listing.id,
      sellerUserId: listing.sellerUserId,
      channel,
      status: statusFor((NOW_MS - createdMs) / DAY, timing),
      tapCount,
      createdAt: isoAt(createdMs),
      lastTapAt: isoAt(lastTapMs),
    }
    if (listing.businessId) row.businessId = listing.businessId
    if (slot.buyer) row.buyerUserId = slot.buyer
    else if (otherBuyerSlots.has(index)) row.buyerUserId = USR.jeanPierre
    else row.visitorId = `vis-${timing.int(0x100000, 0xffffff).toString(16)}`
    return row
  })

  return rows
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
    .map((row, i) => ({ id: `enq-${String(i + 1).padStart(3, '0')}`, ...row }))
}
