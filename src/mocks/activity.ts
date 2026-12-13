/**
 * Moderation and buyer-side activity: reports, verification cases, promotions, favourites,
 * recently viewed listings and saved searches. Every row refers to listings and businesses that
 * exist in the same seed.
 */
import { toRwfMinor } from '@/lib/money'
import type {
  Business,
  CarListing,
  Favorite,
  ID,
  PartListing,
  Promotion,
  RecentlyViewed,
  Report,
  SavedSearch,
  User,
  VerificationCase,
} from '@/types'
import { CAR_PLAN, type CarPlan } from './car-plan'
import { DAY, NOW_MS, daysAgoIso, daysAgoMs, isoAt, kigaliIso } from './helpers'
import { BIZ, USR } from './ids'
import { findPart, specOfVariant } from './lookup'
import { PART_TAKEDOWN_DAYS_AGO, PART_TAKEDOWN_REASON } from './parts'
import { slugify } from '@/lib/utils'
import { buildSettings } from './settings'

function carWhere(cars: CarListing[], predicate: (plan: CarPlan) => boolean): CarListing {
  const index = CAR_PLAN.findIndex(predicate)
  if (index < 0) throw new Error('Seed lookup failed: car plan')
  return cars[index]!
}

// ---------------------------------------------------------------------------------------------
// reports

export function buildReports(cars: CarListing[], parts: PartListing[]): Report[] {
  const rubPrado = carWhere(
    cars,
    (p) => p.seller === 'rub' && p.model === 'toyota-land-cruiser-prado-j150',
  )
  const espSportage = carWhere(cars, (p) => p.seller === 'esp' && p.model === 'kia-sportage-ql')
  const kimVitz = carWhere(
    cars,
    (p) => p.seller === 'kim' && p.model === 'toyota-vitz-xp130' && p.year === 2014,
  )
  const fabSwift = carWhere(cars, (p) => p.seller === 'fab' && p.model === 'suzuki-swift-a2l')
  const musDmax = carWhere(cars, (p) => p.seller === 'mus' && p.model === 'isuzu-d-max-rg')
  const kihPajero = carWhere(cars, (p) => p.seller === 'kih' && p.model === 'mitsubishi-pajero-v80')
  const pacForester = carWhere(cars, (p) => p.seller === 'pac' && p.model === 'subaru-forester-sk')
  const charger = findPart(parts, 'gatenga', '0 189 999 07M')
  const hella = findPart(parts, 'remera', '1EJ 247 066-011')

  const rows: Report[] = [
    {
      id: 'rep-001',
      listingType: 'car',
      listingId: rubPrado.id,
      reporterUserId: USR.jeanPierre,
      reason: 'scam_or_fraud',
      note: 'The seller asked me to send a deposit by mobile money before I could view the car.',
      status: 'open',
      createdAt: daysAgoIso(0.6),
    },
    {
      id: 'rep-002',
      listingType: 'car',
      listingId: espSportage.id,
      reason: 'already_sold',
      note: 'I called the seller and he said the car was sold last week.',
      status: 'open',
      createdAt: daysAgoIso(1.4),
    },
    {
      id: 'rep-003',
      listingType: 'car',
      listingId: kimVitz.id,
      reporterUserId: USR.jeanPierre,
      reason: 'wrong_price',
      note: 'The price looks much lower than similar Vitz in Kigali. Please check it is correct.',
      status: 'open',
      createdAt: daysAgoIso(2.1),
    },
    {
      id: 'rep-004',
      listingType: 'part',
      listingId: charger.id,
      reason: 'counterfeit_part',
      note: 'The box has no importer label and the print quality looks like a copy.',
      status: 'open',
      createdAt: daysAgoIso(3.2),
    },
    {
      id: 'rep-005',
      listingType: 'car',
      listingId: fabSwift.id,
      reason: 'photos_not_real',
      note: 'These photos look like they were taken from another advert.',
      status: 'reviewing',
      createdAt: daysAgoIso(4.6),
    },
    {
      id: 'rep-006',
      listingType: 'car',
      listingId: musDmax.id,
      reporterUserId: USR.jeanPierre,
      reason: 'wrong_details',
      note: 'The advert says automatic but the seller told me it is a manual gearbox.',
      status: 'reviewing',
      createdAt: daysAgoIso(5.3),
    },
    {
      id: 'rep-007',
      listingType: 'car',
      listingId: kihPajero.id,
      reporterUserId: USR.aline,
      reason: 'wrong_price',
      note: 'The advert shows US dollars but the seller quoted me the same number in RWF.',
      status: 'actioned',
      createdAt: daysAgoIso(17),
      resolution: {
        action: 'seller_warned',
        byUserId: USR.patrick,
        at: daysAgoIso(14.5),
        note: 'Seller reminded to state the currency in the description and to keep the price in one currency.',
      },
    },
    {
      id: 'rep-008',
      listingType: 'part',
      listingId: hella.id,
      reporterUserId: USR.jeanPierre,
      reason: 'counterfeit_part',
      note: 'The Hella number on the housing does not match the number in the advert.',
      status: 'actioned',
      createdAt: daysAgoIso(PART_TAKEDOWN_DAYS_AGO + 2.5),
      resolution: {
        action: 'taken_down',
        byUserId: USR.patrick,
        at: daysAgoIso(PART_TAKEDOWN_DAYS_AGO),
        note: PART_TAKEDOWN_REASON,
      },
    },
    {
      id: 'rep-009',
      listingType: 'car',
      listingId: pacForester.id,
      reason: 'duplicate',
      note: 'This looks like the same car as another Forester advert in Huye.',
      status: 'dismissed',
      createdAt: daysAgoIso(10),
      resolution: {
        action: 'dismissed',
        byUserId: USR.patrick,
        at: daysAgoIso(8.2),
        note: 'Different chassis numbers: these are two separate cars.',
      },
    },
  ]
  return rows
}

// ---------------------------------------------------------------------------------------------
// verification cases

export function buildVerificationCases(businesses: Business[], users: User[]): VerificationCase[] {
  const biz = (id: ID): Business => {
    const found = businesses.find((b) => b.id === id)
    if (!found) throw new Error(`Seed lookup failed: ${id}`)
    return found
  }
  const eric = users.find((u) => u.id === USR.eric)!
  const businessDocs = (slug: string, premises: boolean) => [
    { label: 'RDB registration certificate', fileName: `rdb-certificate-${slug}.pdf` },
    { label: 'TIN certificate', fileName: `rra-tin-${slug}.pdf` },
    { label: 'Owner national ID', fileName: `national-id-${slug}.jpg` },
    ...(premises ? [{ label: 'Premises photo', fileName: `premises-${slug}.jpg` }] : []),
  ]
  const kacyiru = biz(BIZ.kacyiru)
  const niboye = biz(BIZ.niboye)
  const remera = biz(BIZ.remera)
  const rubavu = biz(BIZ.rubavu)
  const butare = biz(BIZ.butare)

  return [
    {
      id: 'ver-001',
      subjectType: 'user',
      subjectId: eric.id,
      documents: [
        { label: 'National ID, front', fileName: 'national-id-front-eric-niyonzima.jpg' },
        { label: 'National ID, back', fileName: 'national-id-back-eric-niyonzima.jpg' },
      ],
      status: 'approved',
      reviewerId: USR.patrick,
      decisionNote: 'National ID matches the account name.',
      createdAt: kigaliIso('2026-10-20', '14:10'),
      decidedAt: eric.verification?.verifiedAt,
    },
    {
      id: 'ver-002',
      subjectType: 'business',
      subjectId: kacyiru.id,
      documents: businessDocs(kacyiru.slug, false),
      status: 'approved',
      reviewerId: USR.patrick,
      decisionNote: 'RDB registration checked.',
      createdAt: kigaliIso('2026-11-10', '09:40'),
      decidedAt: kacyiru.verification.verifiedAt,
    },
    {
      id: 'ver-003',
      subjectType: 'business',
      subjectId: niboye.id,
      documents: businessDocs(niboye.slug, false),
      status: 'approved',
      reviewerId: USR.diane,
      decisionNote: 'RDB registration checked.',
      createdAt: kigaliIso('2026-11-17', '11:25'),
      decidedAt: niboye.verification.verifiedAt,
    },
    {
      id: 'ver-004',
      subjectType: 'business',
      subjectId: remera.id,
      documents: businessDocs(remera.slug, false).slice(0, 2),
      status: 'more_info',
      reviewerId: USR.patrick,
      decisionNote:
        'The RDB certificate image is cut off at the bottom. Please upload the full page.',
      createdAt: kigaliIso('2026-12-02', '15:05'),
      decidedAt: kigaliIso('2026-12-04', '10:20'),
    },
    {
      id: 'ver-005',
      subjectType: 'business',
      subjectId: rubavu.id,
      documents: businessDocs(rubavu.slug, true),
      status: 'pending',
      createdAt: kigaliIso('2026-12-03', '16:30'),
    },
    {
      id: 'ver-006',
      subjectType: 'business',
      subjectId: butare.id,
      documents: businessDocs(butare.slug, false),
      status: 'pending',
      createdAt: kigaliIso('2026-12-08', '09:15'),
    },
  ]
}

// ---------------------------------------------------------------------------------------------
// promotions

export function buildPromotions(cars: CarListing[], parts: PartListing[]): Promotion[] {
  const rows: Promotion[] = []
  let n = 0
  const nextId = () => `promo-${String(++n).padStart(3, '0')}`

  // 6 active promotions: the featured cars, 30 days ending when "featured until" ends
  for (const car of cars.filter((c) => c.featuredUntil)) {
    const endsMs = Date.parse(car.featuredUntil!)
    const startMs = Math.max(endsMs - 30 * DAY, Date.parse(car.publishedAt!) + 1.5 * DAY)
    rows.push({
      id: nextId(),
      listingType: 'car',
      listingId: car.id,
      requestedByUserId: car.sellerUserId,
      startsAt: isoAt(startMs),
      endsAt: isoAt(endsMs),
      status: 'active',
      createdAt: isoAt(startMs - 0.8 * DAY),
      decidedByUserId: USR.diane,
      decidedAt: isoAt(startMs - 0.3 * DAY),
    })
  }

  // 2 requests waiting for an admin: a Kacyiru car and a Gikondo part
  const kacHilux = carWhere(cars, (p) => p.seller === 'kac' && p.model === 'toyota-hilux-an120')
  const gikondoPads = findPart(parts, 'gikondo', 'P 83 110')
  rows.push(
    {
      id: nextId(),
      listingType: 'car',
      listingId: kacHilux.id,
      requestedByUserId: USR.jeanClaude,
      startsAt: daysAgoIso(-2),
      endsAt: daysAgoIso(-16),
      status: 'requested',
      createdAt: daysAgoIso(1.1),
    },
    {
      id: nextId(),
      listingType: 'part',
      listingId: gikondoPads.id,
      requestedByUserId: USR.grace,
      startsAt: daysAgoIso(-3),
      endsAt: daysAgoIso(-10),
      status: 'requested',
      createdAt: daysAgoIso(0.4),
    },
  )
  return rows
}

// ---------------------------------------------------------------------------------------------
// the buyer demo: favourites, recently viewed, saved searches

export function buildFavorites(cars: CarListing[], parts: PartListing[]): Favorite[] {
  const prado = carWhere(cars, (p) => p.seller === 'kac' && p.tag === 'demo_published')
  const kimRav4 = carWhere(cars, (p) => p.seller === 'kim' && p.featured === true)
  const kimCorolla = carWhere(cars, (p) => p.seller === 'kim' && p.model === 'toyota-corolla-e170')
  const kihTroc = carWhere(cars, (p) => p.seller === 'kih' && p.model === 'volkswagen-t-roc-a1')
  const musHilux = carWhere(cars, (p) => p.seller === 'mus' && p.featured === true)
  const pads = findPart(parts, 'gikondo', '04465-42180')
  const airFilter = findPart(parts, 'niboye', 'C 25 114')

  const after = (publishedAt: string | undefined, daysAgo: number): string =>
    isoAt(
      Math.max(
        daysAgoMs(daysAgo),
        Date.parse(publishedAt ?? daysAgoIso(daysAgo)) + 2 * 60 * 60_000,
      ),
    )
  const rows: Favorite[] = [
    {
      userId: USR.aline,
      listingType: 'car',
      listingId: prado.id,
      createdAt: after(prado.publishedAt, 6.5),
    },
    {
      userId: USR.aline,
      listingType: 'car',
      listingId: kimRav4.id,
      createdAt: after(kimRav4.publishedAt, 4.2),
    },
    {
      userId: USR.aline,
      listingType: 'car',
      listingId: kimCorolla.id,
      createdAt: after(kimCorolla.publishedAt, 9.8),
    },
    {
      userId: USR.aline,
      listingType: 'car',
      listingId: kihTroc.id,
      createdAt: after(kihTroc.publishedAt, 2.4),
    },
    {
      userId: USR.aline,
      listingType: 'car',
      listingId: musHilux.id,
      createdAt: after(musHilux.publishedAt, 1.2),
    },
    {
      userId: USR.aline,
      listingType: 'part',
      listingId: pads.id,
      createdAt: after(pads.publishedAt, 3.1),
    },
    {
      userId: USR.aline,
      listingType: 'part',
      listingId: airFilter.id,
      createdAt: after(airFilter.publishedAt, 5.6),
    },
    // a second buyer, so the favourites screens have more than one owner
    {
      userId: USR.jeanPierre,
      listingType: 'car',
      listingId: kimCorolla.id,
      createdAt: after(kimCorolla.publishedAt, 3.3),
    },
    {
      userId: USR.jeanPierre,
      listingType: 'car',
      listingId: prado.id,
      createdAt: after(prado.publishedAt, 2.9),
    },
    {
      userId: USR.jeanPierre,
      listingType: 'part',
      listingId: airFilter.id,
      createdAt: after(airFilter.publishedAt, 1.7),
    },
  ]
  return rows
}

export function buildRecentlyViewed(cars: CarListing[], parts: PartListing[]): RecentlyViewed[] {
  const prado = carWhere(cars, (p) => p.seller === 'kac' && p.tag === 'demo_published')
  const kimRav4 = carWhere(cars, (p) => p.seller === 'kim' && p.featured === true)
  const harrier = carWhere(cars, (p) => p.seller === 'kac' && p.model === 'toyota-harrier-xu60')
  const esp = carWhere(cars, (p) => p.seller === 'esp' && p.model === 'hyundai-tucson-nx4')
  const pads = findPart(parts, 'gikondo', '04465-42180')
  const oil = findPart(parts, 'nyamirambo', '90915-YZZE1')
  const at = (hoursAgo: number) => isoAt(NOW_MS - Math.round(hoursAgo * 3_600_000))
  return [
    { userId: USR.aline, listingType: 'car', listingId: prado.id, viewedAt: at(0.4) },
    { userId: USR.aline, listingType: 'part', listingId: pads.id, viewedAt: at(2.1) },
    { userId: USR.aline, listingType: 'car', listingId: kimRav4.id, viewedAt: at(5.5) },
    { userId: USR.aline, listingType: 'car', listingId: harrier.id, viewedAt: at(22) },
    { userId: USR.aline, listingType: 'part', listingId: oil.id, viewedAt: at(27) },
    { userId: USR.aline, listingType: 'car', listingId: esp.id, viewedAt: at(50) },
  ]
}

// ---- saved searches ----

type Matcher = (car: CarListing) => boolean

export function carMatcher(query: string): Matcher {
  const params = new URLSearchParams(query)
  const list = (key: string) => params.get(key)?.split(',').filter(Boolean) ?? []
  const make = params.get('make')
  const model = params.get('model')
  const yearMin = Number(params.get('ymin') ?? '') || undefined
  const yearMax = Number(params.get('ymax') ?? '') || undefined
  const priceMax = Number(params.get('pmax') ?? '') || undefined
  const fuel = list('fuel')
  const fx = buildSettings().fxRwfPerUsd
  return (car) => {
    const spec = specOfVariant(car.variantId)
    if (make && slugify(spec.make) !== make) return false
    if (model && spec.slug !== model) return false
    if (yearMin && car.year < yearMin) return false
    if (yearMax && car.year > yearMax) return false
    if (priceMax && toRwfMinor(car.price, fx) > priceMax) return false
    if (fuel.length > 0 && !fuel.includes(car.fuel)) return false
    return car.status === 'published'
  }
}

/** lastViewedAt that leaves exactly `wanted` listings published after it (or all of them when fewer). */
function lastViewedFor(publishedAts: string[], wanted: number): { at: string; count: number } {
  const sorted = [...publishedAts].sort().reverse()
  const count = Math.min(wanted, sorted.length)
  if (count === 0) return { at: daysAgoIso(1), count: 0 }
  const newest = Date.parse(sorted[count - 1]!)
  const next = sorted[count] ? Date.parse(sorted[count]!) : newest - DAY
  return { at: isoAt(Math.round((newest + next) / 2)), count }
}

export interface SavedSearchSeed {
  searches: SavedSearch[]
  /** new matches per search id, for the notification */
  newMatches: Record<ID, number>
  /** publishedAt of the newest new match per search id */
  newestMatchAt: Record<ID, string>
}

export function buildSavedSearches(cars: CarListing[], parts: PartListing[]): SavedSearchSeed {
  const carQueries: { id: ID; label: string; query: string; alert: boolean; wanted: number }[] = [
    {
      id: 'ss-001',
      label: 'Toyota RAV4 2018+ under 35M',
      query: 'make=toyota&model=rav4&pmax=35000000&ymin=2018',
      alert: true,
      wanted: 2,
    },
    {
      id: 'ss-002',
      label: 'Toyota Hilux diesel under 60M',
      query: 'make=toyota&model=hilux&pmax=60000000&fuel=diesel',
      alert: false,
      wanted: 3,
    },
  ]
  const searches: SavedSearch[] = []
  const newMatches: Record<ID, number> = {}
  const newestMatchAt: Record<ID, string> = {}
  for (const spec of carQueries) {
    const matcher = carMatcher(spec.query)
    const matching = cars.filter(matcher).map((c) => c.publishedAt!)
    const { at, count } = lastViewedFor(matching, spec.wanted)
    newMatches[spec.id] = count
    newestMatchAt[spec.id] = [...matching].sort().reverse()[0] ?? at
    searches.push({
      id: spec.id,
      userId: USR.aline,
      category: 'car',
      label: spec.label,
      query: spec.query,
      alertEnabled: spec.alert,
      createdAt: isoAt(Date.parse(at) - 6 * DAY),
      lastViewedAt: at,
    })
  }

  // parts: brake pads that fit the RAV4 XA50 from 2019, from the fitment rows
  const partQuery = 'cat=brakes&sub=brake-pads&vmake=make-toyota&vmodel=toyota-rav4-xa50&vyear=2019'
  const fitting = parts.filter(
    (p) =>
      p.status === 'published' &&
      p.categoryId === 'cat-brakes' &&
      p.subcategoryId === 'cat-brakes-brake-pads' &&
      p.fitments.some(
        (f) =>
          f.variantId.startsWith('var-toyota-rav4-xa50-') && f.yearFrom <= 2019 && f.yearTo >= 2019,
      ),
  )
  const { at, count } = lastViewedFor(
    fitting.map((p) => p.publishedAt!),
    1,
  )
  newMatches['ss-003'] = count
  newestMatchAt['ss-003'] =
    fitting
      .map((p) => p.publishedAt!)
      .sort()
      .reverse()[0] ?? at
  searches.push({
    id: 'ss-003',
    userId: USR.aline,
    category: 'part',
    label: 'Brake pads for RAV4 2019',
    query: partQuery,
    alertEnabled: false,
    createdAt: isoAt(Date.parse(at) - 8 * DAY),
    lastViewedAt: at,
  })
  return { searches, newMatches, newestMatchAt }
}
