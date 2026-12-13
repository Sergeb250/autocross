/**
 * Daily views and contact taps for 60 Kigali days (decision D-020), one row per listing per day
 * since publication, with a weekly rhythm (busier on weekends) and an early-interest bump.
 *
 * A listing's `views` and `contactTaps` are the sums of its daily rows, so the counters and the
 * charts always agree (listing.views >= the 60-day sum holds with equality because no listing is
 * older than 60 days). The dealer demo businesses show 10 to 25% more views in the last 30 days
 * than in the 30 days before, and one listing (the Rush 2019 at Kacyiru) declines.
 */
import type { Rng } from '@/lib/prng'
import type { CarListing, DailyStat, ID, ListingType, PartListing } from '@/types'
import { CAR_PLAN } from './car-plan'
import { DAY, NOW_MS, TODAY_KEY, dayKeyAgo } from './helpers'
import { BIZ } from './ids'

export const STATS_DAYS = 60

interface Subject {
  type: ListingType
  id: ID
  businessId?: ID
  publishedMs: number
  endMs: number
  featured: boolean
  declining: boolean
  base: number
  min: number
  max: number
}

export interface ListingTotals {
  views: number
  taps: number
}

export interface StatsResult {
  stats: DailyStat[]
  totals: Map<ID, ListingTotals>
}

const WEEKLY = [1.25, 0.95, 1.0, 1.05, 1.05, 1.15, 1.35] // Sunday first (getUTCDay)

function dayStartMs(key: string): number {
  return Date.parse(`${key}T00:00:00+02:00`)
}

function weekday(key: string): number {
  return new Date(`${key}T12:00:00Z`).getUTCDay()
}

/** Ends of a listing's public life: now, or the last pause, sale or take-down. */
function endOf(listing: CarListing | PartListing): number {
  if (listing.status === 'published' || listing.status === 'out_of_stock') return NOW_MS
  const last = listing.statusHistory[listing.statusHistory.length - 1]
  return last ? Date.parse(last.at) : NOW_MS
}

function subjectOf(
  type: ListingType,
  listing: CarListing | PartListing,
  rng: Rng,
  declining: boolean,
): Subject | null {
  if (!listing.publishedAt) return null
  const popularity = rng.float(0.55, 1.7)
  const featured = Boolean(listing.featuredUntil)
  const isCar = type === 'car'
  return {
    type,
    id: listing.id,
    businessId: listing.businessId,
    publishedMs: Date.parse(listing.publishedAt),
    endMs: endOf(listing),
    featured,
    declining,
    base: (isCar ? 17 : 8) * popularity * (featured ? 1.7 : 1),
    min: isCar ? 40 : 25,
    max: isCar ? 2400 : 900,
  }
}

interface Series {
  subject: Subject
  keys: string[]
  /** views per day, floats until the final rounding */
  views: number[]
  tapRate: number
}

function buildSeries(subject: Subject, rng: Rng): Series {
  const keys: string[] = []
  const weights: number[] = []
  const windowStart = dayStartMs(dayKeyAgo(STATS_DAYS - 1))
  let liveDays = 0
  for (let offset = STATS_DAYS - 1; offset >= 0; offset--) {
    const key = dayKeyAgo(offset)
    const start = dayStartMs(key)
    const end = start + DAY
    const from = Math.max(start, subject.publishedMs, windowStart)
    const to = Math.min(end, subject.endMs, NOW_MS)
    const fraction = Math.max(0, to - from) / DAY
    keys.push(key)
    if (fraction <= 0) {
      weights.push(0)
      continue
    }
    liveDays += fraction
    const sinceLaunch = Math.max(0, (start - subject.publishedMs) / DAY)
    let weight =
      fraction *
      (WEEKLY[weekday(key)] ?? 1) *
      (1 + 1.2 * Math.exp(-sinceLaunch / 6)) *
      rng.float(0.75, 1.25)
    if (subject.declining) weight *= offset < 30 ? 0.45 : 1.25
    weights.push(weight)
  }
  const target = Math.min(
    subject.max,
    Math.max(subject.min, Math.round(subject.base * Math.max(liveDays, 1.5))),
  )
  const total = weights.reduce((sum, w) => sum + w, 0) || 1
  return {
    subject,
    keys,
    views: weights.map((w) => (w / total) * target),
    tapRate: rng.float(0.024, 0.056),
  }
}

/** Multiplies the views of one calendar slice (days since `fromOffset` ago, exclusive of `toOffset`). */
function scaleSlice(series: Series, newest: number, oldest: number, factor: number): void {
  for (let i = 0; i < series.views.length; i++) {
    const offset = STATS_DAYS - 1 - i
    if (offset >= newest && offset < oldest) series.views[i] = series.views[i]! * factor
  }
}

function sumSlice(list: Series[], newest: number, oldest: number): number {
  let sum = 0
  for (const series of list) {
    for (let i = 0; i < series.views.length; i++) {
      const offset = STATS_DAYS - 1 - i
      if (offset >= newest && offset < oldest) sum += series.views[i]!
    }
  }
  return sum
}

/** Views of one series inside a calendar slice. */
function seriesSlice(series: Series, newest: number, oldest: number): number {
  let sum = 0
  for (let i = 0; i < series.views.length; i++) {
    const offset = STATS_DAYS - 1 - i
    if (offset >= newest && offset < oldest) sum += series.views[i]!
  }
  return sum
}

/**
 * Makes last-30-day views `target` times the previous 30 days for a set of listings. Older
 * listings get the extra launch interest in the earlier window; new listings are trimmed but
 * never below their minimum total, so every listing keeps at least 40 views.
 */
function calibrate(list: Series[], target: number): void {
  let boosted = 1
  for (let round = 0; round < 12; round++) {
    const recent = sumSlice(list, 0, 30)
    const previous = sumSlice(list, 30, 60)
    if (recent === 0 || previous === 0) return
    const ratio = recent / previous
    if (Math.abs(ratio - target) < 0.015) return
    if (ratio > target && boosted < 3.5) {
      const factor = Math.min(1.6, ratio / target, 3.5 / boosted)
      boosted *= factor
      for (const series of list) scaleSlice(series, 30, 60, factor)
    } else {
      const factor = target / ratio
      for (const series of list) {
        const recentPart = seriesSlice(series, 0, 30)
        const total = recentPart + seriesSlice(series, 30, 60)
        const floor = series.subject.min
        const wanted = recentPart * factor
        const safe = factor < 1 ? Math.max(wanted, recentPart - Math.max(0, total - floor)) : wanted
        if (recentPart > 0) scaleSlice(series, 0, 30, safe / recentPart)
      }
    }
  }
}

export function buildDailyStats(rng: Rng, cars: CarListing[], parts: PartListing[]): StatsResult {
  const decliningIds = new Set<ID>()
  CAR_PLAN.forEach((plan, index) => {
    if (plan.tag === 'declining') decliningIds.add(cars[index]!.id)
  })

  const series: Series[] = []
  for (const car of cars) {
    const subject = subjectOf('car', car, rng.fork(`s-${car.id}`), decliningIds.has(car.id))
    if (subject) series.push(buildSeries(subject, rng.fork(`d-${car.id}`)))
  }
  for (const part of parts) {
    const subject = subjectOf('part', part, rng.fork(`s-${part.id}`), false)
    if (subject) series.push(buildSeries(subject, rng.fork(`d-${part.id}`)))
  }

  // the dealer demo business: the last 30 days beat the 30 before
  calibrate(
    series.filter((s) => s.subject.businessId === BIZ.kacyiru),
    1.17,
  )

  const stats: DailyStat[] = []
  const totals = new Map<ID, ListingTotals>()
  for (const item of series) {
    let viewsCarry = 0
    let tapCarry = 0.5
    let viewsTotal = 0
    let tapsTotal = 0
    item.keys.forEach((key, i) => {
      const floatViews = item.views[i]! + viewsCarry
      const views = Math.round(floatViews)
      viewsCarry = floatViews - views
      if (item.views[i]! <= 0 && views === 0) return
      const floatTaps = views * item.tapRate + tapCarry
      const taps = Math.floor(floatTaps)
      tapCarry = floatTaps - taps
      viewsTotal += views
      tapsTotal += taps
      stats.push({
        listingType: item.subject.type,
        listingId: item.subject.id,
        date: key,
        views,
        contactTaps: taps,
      })
    })
    totals.set(item.subject.id, { views: viewsTotal, taps: tapsTotal })
  }
  return { stats, totals }
}

/** Counters of a listing from the stats totals (never-published listings keep 0). */
export function applyTotals<T extends CarListing | PartListing>(
  listings: T[],
  totals: Map<ID, ListingTotals>,
): T[] {
  return listings.map((listing) => {
    const total = totals.get(listing.id)
    return total ? { ...listing, views: total.views, contactTaps: total.taps } : listing
  })
}

/** Exposed for tests: the last day of the stats window. */
export const STATS_TODAY = TODAY_KEY
export const STATS_FIRST_DAY = dayKeyAgo(STATS_DAYS - 1)
