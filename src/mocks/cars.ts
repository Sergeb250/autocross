/**
 * 58 car listings: every plan row in car-plan.ts becomes a full CarListing (specs from the variant,
 * paint, flags, history, private VIN and plate, text). Views, contact taps and media are filled
 * afterwards by createSeed() so they agree with the daily stats and the photo manifest.
 *
 * Ids 'car-ax-1001', refs 'AX-1001', slugs '<make>-<model>-<year>-<ref lowercase>'.
 */
import { slugify } from '@/lib/utils'
import type { Rng } from '@/lib/prng'
import type {
  AccidentHistory,
  CarListing,
  ID,
  ImportStatus,
  Inspection,
  ListingStatus,
  ModerationNote,
  ServiceHistory,
  StatusChange,
  VatInfo,
} from '@/types'
import { buildBusinesses } from './businesses'
import { CAR_PLAN, PRICE_MODELS, type CarPlan, type CarSellerKey } from './car-plan'
import {
  buildDescription,
  languageChoices,
  pickExteriorColour,
  pickInspectionSummary,
  pickInspector,
  pickInteriorColour,
  pickKnownIssue,
  type DescriptionContext,
} from './car-text'
import {
  DAY,
  DEMO_YEAR,
  HOUR,
  NOW_MS,
  addDays,
  change,
  isoAt,
  listingId,
  makeVin,
  makePlate,
  roundAdPrice,
  roundTo,
  rwf,
  usd,
  daysAgoMs,
} from './helpers'
import { BIZ, USR, type BizKey, type UsrKey } from './ids'
import { districtLocationId, sectorLocationId } from './locations'
import { MODEL_SPEC_BY_ID, variantId, type ModelSpec, type VariantSpec } from './vehicles'

interface CarSeller {
  user: UsrKey
  biz?: BizKey
  /** [district, sector] of the seller's own address */
  where: [string, string]
  dealer: boolean
}

export const CAR_SELLERS: Record<CarSellerKey, CarSeller> = {
  kac: { user: 'jeanClaude', biz: 'kacyiru', where: ['Gasabo', 'Kacyiru'], dealer: true },
  kim: { user: 'olivier', biz: 'kimironko', where: ['Gasabo', 'Kimironko'], dealer: true },
  kih: { user: 'sandrine', biz: 'kimihurura', where: ['Gasabo', 'Kimihurura'], dealer: true },
  mus: { user: 'emmanuel', biz: 'musanze', where: ['Musanze', 'Muhoza'], dealer: true },
  rub: { user: 'josiane', biz: 'rubavu', where: ['Rubavu', 'Gisenyi'], dealer: true },
  eric: { user: 'eric', where: ['Gasabo', 'Kimironko'], dealer: false },
  esp: { user: 'esperance', where: ['Gasabo', 'Kinyinya'], dealer: false },
  fab: { user: 'fabrice', where: ['Nyarugenge', 'Nyamirambo'], dealer: false },
  pac: { user: 'pacifique', where: ['Huye', 'Ngoma'], dealer: false },
  yvo: { user: 'yvonne', where: ['Rwamagana', 'Kigabiro'], dealer: false },
}

const STAFF: Record<NonNullable<CarPlan['by']>, UsrKey> = {
  alexis: 'alexis',
  clarisse: 'clarisse',
}

/** doors and seats where the body-type default (5 doors, 5 seats; pickups 4 doors) is wrong */
const DOORS_SEATS: Record<string, readonly [number, number]> = {
  'land-cruiser-prado': [5, 7],
  'land-cruiser-300': [5, 7],
  fortuner: [5, 7],
  rush: [5, 7],
  patrol: [5, 8],
  pajero: [5, 7],
  'santa-fe': [5, 7],
  sedan: [4, 5],
}

function doorsSeats(spec: ModelSpec): readonly [number, number] {
  const byModel = DOORS_SEATS[spec.slug]
  if (byModel) return byModel
  if (spec.bodyType === 'pickup') return [4, 5]
  if (spec.bodyType === 'sedan') return [4, 5]
  return [5, 5]
}

type Weighted = readonly (readonly [string, number])[]

/** Where the car came from, by nameplate (importers in Kigali buy from these markets). */
const ORIGINS: Record<string, Weighted> = {
  'land-cruiser-prado': [
    ['AE', 5],
    ['JP', 4],
  ],
  'land-cruiser-300': [['AE', 1]],
  hilux: [
    ['AE', 4],
    ['ZA', 3],
    ['JP', 2],
  ],
  fortuner: [
    ['AE', 4],
    ['ZA', 3],
    ['JP', 3],
  ],
  'range-rover-sport': [
    ['GB', 4],
    ['AE', 4],
    ['BE', 1],
  ],
  gle: [
    ['AE', 3],
    ['BE', 3],
    ['DE', 2],
  ],
  'c-class': [
    ['BE', 4],
    ['DE', 3],
    ['AE', 2],
  ],
  patrol: [['AE', 1]],
  polo: [
    ['ZA', 4],
    ['BE', 3],
    ['DE', 2],
  ],
  't-roc': [
    ['BE', 3],
    ['DE', 3],
  ],
  amarok: [
    ['ZA', 4],
    ['DE', 3],
  ],
  tucson: [
    ['KR', 5],
    ['AE', 3],
  ],
  'santa-fe': [
    ['KR', 5],
    ['AE', 3],
  ],
  sportage: [
    ['KR', 5],
    ['AE', 3],
  ],
  'd-max': [
    ['TH', 4],
    ['ZA', 2],
  ],
  'atto-3': [['CN', 1]],
}

function pickOrigin(rng: Rng, slug: string): string {
  const table = ORIGINS[slug]
  return table
    ? rng.weighted(table)
    : rng.weighted([
        ['JP', 8],
        ['AE', 1],
      ])
}

/** World manufacturer identifier (first three VIN characters) by nameplate and make. */
const WMI_BY_SLUG: Record<string, string> = {
  rav4: 'JTM',
  'land-cruiser-prado': 'JTE',
  'land-cruiser-300': 'JTE',
  hilux: 'MR0',
  fortuner: 'MR0',
  rush: 'MHF',
  corolla: 'JTN',
  vitz: 'JTD',
  harrier: 'JTM',
  prius: 'JTD',
  rx: 'JTJ',
  swift: 'JS3',
  polo: 'WVW',
  't-roc': 'WVG',
  amarok: 'WV1',
  'c-class': 'W1K',
  gle: 'W1N',
  'range-rover-sport': 'SAL',
  'x-trail': 'JN1',
  patrol: 'JN8',
  pajero: 'JMB',
  forester: 'JF1',
  'd-max': 'MPA',
  'atto-3': 'LC0',
}
const WMI_BY_MAKE: Record<string, string> = {
  Hyundai: 'KMH',
  Kia: 'KNA',
}

function wmiOf(spec: ModelSpec): string {
  return WMI_BY_SLUG[spec.slug] ?? WMI_BY_MAKE[spec.make] ?? 'JTD'
}

/** Ref number of the plan row at `index`, e.g. 0 -> "AX-1001". */
export function carRefAt(index: number): string {
  return `AX-${1001 + index}`
}

export function carIdAt(index: number): ID {
  return listingId('car', carRefAt(index))
}

/** Plan index of the first row that satisfies the predicate (throws when none does). */
export function planIndexWhere(predicate: (plan: CarPlan) => boolean): number {
  const index = CAR_PLAN.findIndex(predicate)
  if (index < 0) throw new Error('No plan row matches')
  return index
}

function priceFor(
  plan: CarPlan,
  variant: VariantSpec,
  rng: Rng,
): { rwfAmount: number; usdAmount?: number } {
  const model = PRICE_MODELS[plan.model]
  if (!model) throw new Error(`No price model for ${plan.model}`)
  let rwfAmount: number
  if (plan.price !== undefined) {
    rwfAmount = plan.price
  } else {
    let millions =
      model.baseM *
      (variant.pm ?? 1) *
      Math.pow(1 + model.g, plan.year - model.refYear) *
      rng.float(0.96, 1.04)
    if (plan.fresh) millions *= 1.08
    for (const anchor of model.anchors ?? []) {
      if (anchor.year === plan.year && (!anchor.fuel || anchor.fuel === variant.fuel)) {
        millions = Math.min(anchor.maxM, Math.max(anchor.minM, millions))
      }
    }
    rwfAmount = roundAdPrice(millions * 1_000_000)
  }
  if (plan.usd) {
    const dollars = roundTo(rwfAmount / 1450, rwfAmount / 1450 >= 60_000 ? 1_000 : 500)
    return { rwfAmount, usdAmount: dollars }
  }
  return { rwfAmount }
}

function mileageFor(plan: CarPlan, rng: Rng): number {
  if (plan.fresh) return rng.int(8, 42)
  const age = Math.max(1, DEMO_YEAR - plan.year)
  const raw = rng.int(12_000 * age, 20_000 * age)
  return Math.min(20_000 * age, Math.max(12_000 * age, roundTo(raw, 500)))
}

function pickServiceHistory(
  rng: Rng,
  premium: boolean,
  dealer: boolean,
  fresh: boolean,
): ServiceHistory {
  if (fresh) return 'none'
  if (premium) {
    return rng.weighted<ServiceHistory>([
      ['full_dealer', 55],
      ['full_independent', 20],
      ['partial', 20],
      ['none', 5],
    ])
  }
  return dealer
    ? rng.weighted<ServiceHistory>([
        ['full_dealer', 20],
        ['full_independent', 25],
        ['partial', 35],
        ['none', 20],
      ])
    : rng.weighted<ServiceHistory>([
        ['full_dealer', 15],
        ['full_independent', 30],
        ['partial', 35],
        ['none', 20],
      ])
}

function marketplacePlans(rng: Rng, target: number): CarPlan[] {
  const plans = [...CAR_PLAN]
  const models = [...MODEL_SPEC_BY_ID.values()].filter(
    (m) => !m.catalogueOnly && PRICE_MODELS[m.id],
  )
  const dealers = ['kac', 'kim', 'kih', 'mus', 'rub'] as const
  let count = plans.filter((p) => !p.status || p.status === 'published').length
  while (count < target) {
    const model = rng.pick(models)
    const year = rng.int(
      Math.max(2010, model.startYear),
      Math.min(DEMO_YEAR, model.endYear ?? DEMO_YEAR),
    )
    plans.push({
      seller: rng.pick(dealers),
      model: model.id,
      v: rng.pick(model.variants).key,
      year,
      fresh: year >= DEMO_YEAR - 1 && rng.bool(0.45),
    })
    count++
  }
  return plans
}

export function buildCars(rng: Rng, target = 0): CarListing[] {
  const plans = marketplacePlans(rng.fork('market'), target)
  const businesses = new Map(buildBusinesses().map((b) => [b.id, b]))
  // Eric writes in both languages; the rest follow the 60 / 24 / 16 split
  const fixedLanguages: Record<number, 'both'> = {}
  plans.forEach((plan, i) => {
    if (plan.seller === 'eric') fixedLanguages[i] = 'both'
  })
  const languages = languageChoices(rng.fork('languages'), plans.length, fixedLanguages)
  const usedPlates = new Set<string>()
  const usedVins = new Set<string>()

  return plans.map((plan, index): CarListing => {
    const r = rng.fork(`car-${index}`)
    const seller = CAR_SELLERS[plan.seller]
    const sellerUserId = plan.by ? USR[STAFF[plan.by]] : USR[seller.user]
    const businessId = seller.biz ? BIZ[seller.biz] : undefined
    const business = businessId ? businesses.get(businessId) : undefined

    const spec = MODEL_SPEC_BY_ID.get(plan.model)
    if (!spec) throw new Error(`Unknown model ${plan.model}`)
    const variant = spec.variants.find((v) => v.key === plan.v)
    if (!variant) throw new Error(`Unknown variant ${plan.model}/${plan.v}`)

    const ref = carRefAt(index)
    const id = listingId('car', ref)
    const status: ListingStatus = plan.status ?? 'published'
    const everPublished = status === 'published' || status === 'paused' || status === 'sold'
    const fresh = plan.fresh === true
    const premium =
      spec.make === 'Mercedes-Benz' || spec.make === 'Land Rover' || spec.make === 'Lexus'
    const upperTrim = (variant.pm ?? 1) >= 1.08

    // ---- identity and specs
    const [doors, seats] = doorsSeats(spec)
    const where = plan.where ?? seller.where
    const locationId = where[1]
      ? sectorLocationId(where[0], where[1])
      : districtLocationId(where[0])
    const km = mileageFor(plan, r)
    const origin = fresh
      ? spec.slug === 'hilux'
        ? 'ZA'
        : spec.slug === 'atto-3'
          ? 'CN'
          : 'AE'
      : pickOrigin(r, spec.slug)
    const importStatus: ImportStatus = fresh
      ? 'new_import'
      : r.bool(seller.dealer ? 0.62 : 0.3)
        ? 'imported_used'
        : 'locally_used'
    const customsCleared = plan.customsPending ? false : true
    const service: ServiceHistory =
      plan.featured && !fresh
        ? r.weighted<ServiceHistory>([
            ['full_dealer', 70],
            ['full_independent', 30],
          ])
        : pickServiceHistory(r, premium, seller.dealer, fresh)
    const accident: AccidentHistory = fresh
      ? 'none_reported'
      : r.weighted<AccidentHistory>([
          ['none_reported', 72],
          ['minor_repaired', 20],
          ['unknown', 7],
          ['major_repaired', 1],
        ])
    const owners = fresh ? 0 : importStatus === 'imported_used' ? r.int(1, 2) : r.int(1, 3)
    const negotiable = fresh ? r.bool(0.35) : r.bool(0.78)

    // ---- price
    const { rwfAmount, usdAmount } = priceFor(plan, variant, r)
    const price = usdAmount !== undefined ? usd(usdAmount) : rwf(rwfAmount)

    // ---- dates and status history
    let publishedMs: number | undefined
    let createdMs: number
    let submittedMs = 0
    if (everPublished) {
      publishedMs = daysAgoMs(plan.daysAgo ?? Math.round(r.float(1, 50) * 10) / 10)
      submittedMs = publishedMs - Math.round(r.float(3, 20) * HOUR)
      createdMs = submittedMs - Math.round(r.float(0.3, 2) * DAY)
    } else if (status === 'changes_requested') {
      createdMs = daysAgoMs(5.6)
      submittedMs = daysAgoMs(5.4)
    } else if (status === 'draft') {
      createdMs = daysAgoMs(1.5)
    } else {
      createdMs = daysAgoMs(r.float(0.4, 2.8))
      submittedMs = createdMs + Math.round(r.float(10, 50) * 60_000)
    }

    const history: StatusChange[] = [change(null, 'draft', sellerUserId, createdMs)]
    let moderation: ModerationNote | undefined
    if (status !== 'draft') history.push(change('draft', 'submitted', sellerUserId, submittedMs))
    if (everPublished && publishedMs !== undefined) {
      // moderators never approve their own listing: Patrick approves, or Diane when Patrick is the seller
      const approver =
        sellerUserId === USR.patrick ? USR.diane : r.bool(0.7) ? USR.patrick : USR.diane
      history.push(change('submitted', 'published', approver, publishedMs))
      if (status === 'paused') {
        history.push(
          change(
            'published',
            'paused',
            sellerUserId,
            daysAgoMs(r.float(6, 12)),
            'Paused by the seller',
          ),
        )
      } else if (status === 'sold') {
        history.push(
          change('published', 'sold', sellerUserId, daysAgoMs(9), 'Sold to a buyer in Kigali'),
        )
      }
    } else if (status === 'changes_requested') {
      if (plan.tag === 'plate_mismatch') {
        const at = daysAgoMs(2.2)
        const reason = 'Plate number in the photos does not match the plate number field'
        history.push(change('submitted', 'changes_requested', USR.patrick, at, reason))
        moderation = { reason, presetKey: 'plate_mismatch', byUserId: USR.patrick, at: isoAt(at) }
      } else {
        const at = daysAgoMs(1.6)
        const reason = 'Add a clear photo of the odometer'
        history.push(change('submitted', 'changes_requested', USR.diane, at, reason))
        moderation = { reason, byUserId: USR.diane, at: isoAt(at) }
      }
    }
    const lastAt = Date.parse(history[history.length - 1]!.at)
    let updatedMs = lastAt
    if (status === 'published' && publishedMs !== undefined && r.bool(0.4)) {
      updatedMs = publishedMs + Math.round(r.float(0.1, 1) * (NOW_MS - publishedMs))
    }

    // ---- text
    const place = where[1] ?? where[0]
    const context: DescriptionContext = {
      year: plan.year,
      make: spec.make,
      model: spec.name,
      trim: variant.trim,
      km,
      dealer: seller.dealer,
      place,
      service,
      customsCleared,
      fresh,
      negotiable,
      slug: spec.slug,
      bodyType: spec.bodyType,
    }
    const language = languages[index]!
    const description = buildDescription(context, language, r.fork('text'))

    const viewingLocation = business
      ? plan.where
        ? `${business.name} yard, ${where[1]}, ${where[0]}`
        : `${business.name} showroom, ${business.address.split(',')[0]}`
      : r.pick([
          `Viewing in ${where[1] ?? where[0]}, ${where[0]}, by appointment`,
          `At the seller's home in ${where[1] ?? where[0]}, ${where[0]}, by appointment`,
        ])

    // ---- inspection, issues, identifiers
    const inspected = !fresh && r.bool(seller.dealer ? 0.45 : 0.35)
    let inspection: Inspection | undefined
    if (inspected) {
      const anchor = publishedMs ?? createdMs
      inspection = {
        by: pickInspector(r),
        at: isoAt(anchor - Math.round(r.float(1, 12) * DAY)),
        summary: pickInspectionSummary(r),
      }
    }
    const knownIssues = !fresh && r.bool(0.22) ? pickKnownIssue(r) : {}

    let vin = makeVin(r, wmiOf(spec), plan.year)
    while (usedVins.has(vin)) vin = makeVin(r, wmiOf(spec), plan.year)
    usedVins.add(vin)
    let plate: string | undefined
    if (!fresh) {
      plate = makePlate(r)
      while (usedPlates.has(plate)) plate = makePlate(r)
      usedPlates.add(plate)
    }

    // ---- paint and flags
    const vat: VatInfo | undefined = seller.dealer
      ? r.weighted<VatInfo | undefined>([
          ['included', 50],
          ['excluded', 15],
          [undefined, 35],
        ])
      : r.weighted<VatInfo | undefined>([
          ['not_applicable', 65],
          [undefined, 35],
        ])

    const car: CarListing = {
      id,
      ref,
      slug: slugify(`${spec.make} ${spec.slug} ${plan.year} ${ref}`),
      sellerUserId,
      variantId: variantId(plan.model, variant.key),
      title: `${spec.make} ${spec.name} ${variant.trim}`,
      year: plan.year,
      mileageKm: km,
      price,
      negotiable,
      financeAvailable: seller.dealer ? r.bool(0.45) : r.bool(0.05),
      tradeInAccepted: seller.dealer ? r.bool(0.5) : r.bool(0.1),
      condition: fresh ? 'new' : 'used',
      bodyType: spec.bodyType,
      doors,
      seats,
      exteriorColour: pickExteriorColour(r, spec.make),
      interiorColour: pickInteriorColour(r, spec.make, upperTrim),
      steering: 'left',
      engineCc: variant.cc,
      fuel: variant.fuel,
      transmission: variant.transmission,
      drive: variant.drive,
      originCountry: origin,
      importStatus,
      customsCleared,
      accidentHistory: accident,
      serviceHistory: service,
      previousOwners: owners,
      knownIssues,
      vinPrivate: vin,
      media: [],
      locationId,
      viewingLocation,
      status,
      statusHistory: history,
      views: 0,
      contactTaps: 0,
      createdAt: isoAt(createdMs),
      updatedAt: isoAt(updatedMs),
      description,
    }
    if (businessId) car.businessId = businessId
    if (vat) car.vatInfo = vat
    if (variant.cylinders !== undefined) car.cylinders = variant.cylinders
    if (variant.batteryKwh !== undefined) car.batteryKwh = variant.batteryKwh
    if (variant.hp !== undefined) car.hp = variant.hp
    if (plate) car.plateNumberPrivate = plate
    if (inspection) car.inspection = inspection
    if (moderation) car.moderation = moderation
    if (publishedMs !== undefined) {
      car.publishedAt = isoAt(publishedMs)
      car.expiresAt = addDays(car.publishedAt, 60)
    }
    if (plan.featured) {
      car.featuredUntil = isoAt(NOW_MS + Math.round(r.float(9, 27) * DAY))
    }
    return car
  })
}
