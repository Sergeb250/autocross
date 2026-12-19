// Demo OEM and part numbers in the manufacturer's format. Replace with licensed catalogue data before launch.
/**
 * 64 spare-part listings built from part-specs.ts: ids 'part-px-<n>', refs 'PX-2201' up.
 * Views and contact taps start at 0; createSeed() fills them from the daily stats so the totals
 * always agree. Kinyarwanda description text comes from a template and needs a native review.
 */
import { slugify } from '@/lib/utils'
import type { Rng } from '@/lib/prng'
import type {
  Authenticity,
  ID,
  ListingStatus,
  LocalizedText,
  ModerationNote,
  PartCondition,
  PartListing,
  PartOrigin,
  StatusChange,
} from '@/types'
import {
  DAY,
  HOUR,
  NOW_MS,
  addDays,
  change,
  daysAgoMs,
  ean13,
  isoAt,
  listingId,
  pad,
  rwf,
} from './helpers'
import { BIZ, USR, type BizKey, type UsrKey } from './ids'
import { sectorLocationId } from './locations'
import { buildPartCatalogIndex } from './part-catalog'
import { subCategoryId, topCategoryId } from './part-categories'
import { PART_SPECS, type PartSellerKey, type PartSpec } from './part-specs'

interface PartSeller {
  biz?: BizKey
  owner: UsrKey
  district: string
  sector: string
  sku: string
  /** Kigali sellers deliver the same day */
  delivers: boolean
}

export const PART_SELLERS: Record<PartSellerKey, PartSeller> = {
  gikondo: {
    biz: 'gikondo',
    owner: 'grace',
    district: 'Kicukiro',
    sector: 'Gikondo',
    sku: 'GBC',
    delivers: true,
  },
  nyamirambo: {
    biz: 'nyamirambo',
    owner: 'theogene',
    district: 'Nyarugenge',
    sector: 'Nyamirambo',
    sku: 'NAS',
    delivers: true,
  },
  niboye: {
    biz: 'niboye',
    owner: 'chantal',
    district: 'Kicukiro',
    sector: 'Niboye',
    sku: 'NFO',
    delivers: true,
  },
  butare: {
    biz: 'butare',
    owner: 'innocent',
    district: 'Huye',
    sector: 'Ngoma',
    sku: 'BTB',
    delivers: false,
  },
  remera: {
    biz: 'remera',
    owner: 'beatrice',
    district: 'Gasabo',
    sector: 'Remera',
    sku: 'RLA',
    delivers: true,
  },
  muhima: {
    biz: 'muhima',
    owner: 'samuel',
    district: 'Nyarugenge',
    sector: 'Muhima',
    sku: 'MAW',
    delivers: true,
  },
  gatenga: {
    biz: 'gatenga',
    owner: 'marieClaire',
    district: 'Kicukiro',
    sector: 'Gatenga',
    sku: 'GTB',
    delivers: true,
  },
  kacyiru: {
    biz: 'kacyiru',
    owner: 'jeanClaude',
    district: 'Gasabo',
    sector: 'Kacyiru',
    sku: 'KAS',
    delivers: true,
  },
  musanze: {
    biz: 'musanze',
    owner: 'emmanuel',
    district: 'Musanze',
    sector: 'Muhoza',
    sku: 'MHM',
    delivers: false,
  },
  eric: { owner: 'eric', district: 'Gasabo', sector: 'Kimironko', sku: 'EN', delivers: true },
}

/** Days since the Hella headlamp listing was taken down after a counterfeit report (see activity). */
export const PART_TAKEDOWN_DAYS_AGO = 12
export const PART_TAKEDOWN_REASON =
  'Taken down after a report: the Hella part number on the photos does not match the part supplied.'

type BrandDefaults = readonly [PartOrigin, Authenticity, string]

const BRAND_DEFAULTS: Record<string, BrandDefaults> = {
  'Toyota Genuine': ['oem', 'genuine', 'JP'],
  Denso: ['oem', 'genuine', 'JP'],
  Aisin: ['oem', 'genuine', 'JP'],
  NGK: ['aftermarket', 'aftermarket', 'JP'],
  KYB: ['aftermarket', 'aftermarket', 'JP'],
  Brembo: ['aftermarket', 'aftermarket', 'IT'],
  Bosch: ['aftermarket', 'aftermarket', 'DE'],
  'MANN-FILTER': ['aftermarket', 'aftermarket', 'DE'],
  Sakura: ['aftermarket', 'aftermarket', 'JP'],
  Hella: ['aftermarket', 'aftermarket', 'DE'],
  Exide: ['aftermarket', 'aftermarket', 'IN'],
  Michelin: ['aftermarket', 'aftermarket', 'TH'],
  Bridgestone: ['aftermarket', 'aftermarket', 'TH'],
  Gates: ['aftermarket', 'aftermarket', 'DE'],
  CTR: ['aftermarket', 'aftermarket', 'KR'],
  TYC: ['aftermarket', 'aftermarket', 'TW'],
  LuK: ['aftermarket', 'aftermarket', 'DE'],
  Valeo: ['aftermarket', 'aftermarket', 'FR'],
  Yuasa: ['aftermarket', 'aftermarket', 'JP'],
}

const BARCODE_PREFIX: Record<string, string> = {
  JP: '4901',
  DE: '4007',
  IT: '8023',
  FR: '3276',
  IN: '8901',
  TH: '8850',
}

function kinyarwandaDescription(brand: string, oem: string): string {
  // TODO(native-review)
  return `Igikoresho cya ${brand}, nimero ${oem}, kiri mu bubiko. Duhamagare cyangwa mutwandikire kuri WhatsApp kugira ngo tubabwire niba gihuye n'imodoka yanyu.`
}

function conditionOrigin(
  condition: PartCondition,
  brand: string,
  base: BrandDefaults,
  dealer: boolean,
): { origin: PartOrigin; auth: Authenticity } {
  if (condition === 'used') {
    return {
      origin: brand === 'Toyota Genuine' ? 'oem' : base[0],
      auth: dealer ? base[1] : 'unverified',
    }
  }
  return { origin: base[0], auth: base[1] }
}

// Offer existing catalogue products at other businesses, keeping declared fitments intact.
function marketplaceSpecs(rng: Rng, target: number): PartSpec[] {
  const plans = [...PART_SPECS]
  const shops = (Object.keys(PART_SELLERS) as PartSellerKey[]).filter((k) => PART_SELLERS[k].biz)
  const available = PART_SPECS.filter((p) => !p.status && p.seller !== 'eric')
  let remaining = target - PART_SPECS.filter((p) => !p.status && p.qty > 0).length
  for (let offset = 1; offset < shops.length && remaining > 0; offset++) {
    for (const item of rng.shuffle(available)) {
      const seller = shops[(shops.indexOf(item.seller) + offset) % shops.length]!
      const spec = {
        ...item,
        seller,
        qty: rng.int(Math.max(4, item.moq ?? 1), 120),
        price: Math.ceil((item.price * rng.int(96, 120)) / 10000) * 100,
      }
      delete spec.by
      delete spec.stale
      plans.push(spec)
      if (--remaining <= 0) break
    }
  }
  if (remaining > 0) throw new Error('Insufficient part offers for the requested marketplace size')
  return plans
}
export function buildParts(rng: Rng, target = 0): PartListing[] {
  const catalog = buildPartCatalogIndex()
  const patrick = USR.patrick
  const diane = USR.diane

  return marketplaceSpecs(rng.fork('market'), target).map((spec, index): PartListing => {
    const r = rng.fork(`part-${index}`)
    const seller = PART_SELLERS[spec.seller]
    const ownerId = USR[seller.owner]
    const sellerUserId = spec.by ? USR[spec.by] : ownerId
    const businessId: ID | undefined = seller.biz ? BIZ[seller.biz] : undefined

    // identity from the reference catalogue or the row itself
    const entry = spec.cat ? catalog.get(spec.cat) : undefined
    if (spec.cat && !entry) throw new Error(`Unknown catalogue key ${spec.cat}`)
    const brand = entry?.brand ?? spec.brand ?? ''
    const oem = entry?.oemNumber ?? spec.oem ?? ''
    const nameEn = entry?.name.en ?? spec.en ?? ''
    const nameRw = entry?.name.rw
    const categoryId = entry?.categoryId ?? topCategoryId(spec.top!)
    const subcategoryId = entry?.subcategoryId ?? subCategoryId(spec.top!, spec.sub!)
    const condition: PartCondition = spec.cond ?? 'new'

    const base = BRAND_DEFAULTS[brand] ?? (['aftermarket', 'unverified', 'CN'] as const)
    const derived = conditionOrigin(condition, brand, base, seller.biz === 'kacyiru')
    const origin = spec.origin ?? derived.origin
    const authenticity = spec.auth ?? derived.auth
    const country = spec.country ?? base[2]

    const ref = `PX-${2201 + index}`
    const id = listingId('part', ref)
    const status: ListingStatus = spec.status ?? (spec.qty === 0 ? 'out_of_stock' : 'published')
    const everPublished =
      status === 'published' || status === 'out_of_stock' || status === 'archived'

    // ---- dates
    const staleDays = spec.stale
    let publishedDays = spec.daysAgo ?? Math.round(r.float(1, 48) * 10) / 10
    if (staleDays !== undefined && everPublished) {
      publishedDays = Math.max(publishedDays, staleDays + Math.round(r.float(1, 9) * 10) / 10)
    }
    if (status === 'archived') publishedDays = Math.max(publishedDays, 30)
    let createdMs: number
    let publishedMs: number | undefined
    let submittedMs: number
    if (everPublished) {
      publishedMs = daysAgoMs(publishedDays)
      submittedMs = publishedMs - Math.round(r.float(2, 20) * HOUR)
      createdMs = submittedMs - Math.round(r.float(0.2, 2) * DAY)
    } else if (status === 'changes_requested') {
      createdMs = daysAgoMs(4.2)
      submittedMs = daysAgoMs(4.1)
    } else {
      createdMs = daysAgoMs(r.float(0.4, 1.6))
      submittedMs = createdMs + Math.round(r.float(10, 50) * 60_000)
    }

    // ---- stock freshness
    let stockMs: number
    if (staleDays !== undefined) stockMs = NOW_MS - Math.round((staleDays + r.float(0, 0.8)) * DAY)
    else stockMs = NOW_MS - Math.round(r.float(0.1, 5.8) * DAY)
    stockMs = Math.max(stockMs, createdMs)

    // ---- status history
    const history: StatusChange[] = [
      change(null, 'draft', sellerUserId, createdMs),
      change('draft', 'submitted', sellerUserId, submittedMs),
    ]
    let moderation: ModerationNote | undefined
    if (everPublished && publishedMs !== undefined) {
      history.push(change('submitted', 'published', r.bool(0.7) ? patrick : diane, publishedMs))
      if (status === 'out_of_stock') {
        history.push(
          change('published', 'out_of_stock', sellerUserId, stockMs, 'Quantity set to 0'),
        )
      }
      if (status === 'archived') {
        const at = daysAgoMs(PART_TAKEDOWN_DAYS_AGO)
        history.push(change('published', 'archived', patrick, at, PART_TAKEDOWN_REASON))
        moderation = { reason: PART_TAKEDOWN_REASON, byUserId: patrick, at: isoAt(at) }
      }
    } else if (status === 'changes_requested') {
      const at = daysAgoMs(3.1)
      const reason =
        'Add a clear photo of the battery label that shows the code and production date.'
      history.push(change('submitted', 'changes_requested', patrick, at, reason))
      moderation = { reason, byUserId: patrick, at: isoAt(at) }
    }
    const updatedMs = history[history.length - 1]
      ? Date.parse(history[history.length - 1]!.at)
      : createdMs

    // ---- delivery and pickup
    const delivery: PartListing['delivery'] = seller.delivers
      ? {
          available: true,
          fee: rwf(r.pick([1_500, 2_000, 2_500, 3_000, 3_500, 5_000])),
          etaHours: r.pick([2, 3, 4, 6]),
        }
      : { available: false }

    // ---- text
    const description: LocalizedText = { en: spec.desc }
    if (spec.rw) description.rw = kinyarwandaDescription(brand, oem)
    const name: PartListing['name'] = nameRw ? { en: nameEn, rw: nameRw } : { en: nameEn }

    // ---- stock, wholesale, discount, barcode
    const wholesaler = spec.wholesale !== undefined
    const discountEligible =
      condition === 'new' && status === 'published' && !wholesaler && index % 9 === 4
    const discountPct = discountEligible ? r.pick([5, 8, 10, 12]) : undefined
    const sku = `${seller.sku}-${spec.top ? spec.top.slice(0, 3).toUpperCase() : categoryId.slice(4, 7).toUpperCase()}-${pad(100 + index * 7, 3)}`
    const wantsBarcode = condition === 'new' && index % 4 === 1
    const barcodePrefix = BARCODE_PREFIX[country]

    const part: PartListing = {
      id,
      ref,
      slug: slugify(`${brand} ${nameEn} ${oem} ${ref}`),
      sellerUserId,
      catalogPartId: entry ? entry.id : undefined,
      categoryId,
      subcategoryId,
      name,
      brand,
      oemNumber: oem,
      altNumbers: spec.alt ?? [],
      description,
      condition,
      origin,
      authenticity,
      countryOfManufacture: country,
      warrantyMonths: spec.warranty,
      returnPolicy: spec.ret,
      price: rwf(spec.price),
      minOrderQty: spec.moq ?? 1,
      quantity: spec.qty,
      sku,
      stockUpdatedAt: isoAt(stockMs),
      bulkAvailable: wholesaler || Boolean(spec.bulk),
      media: [],
      pickupLocationId: sectorLocationId(seller.district, seller.sector),
      delivery,
      universalFit: spec.fit === 'universal',
      fitments: spec.fit === 'universal' ? [] : spec.fit.map((row) => ({ ...row })),
      status,
      statusHistory: history,
      views: 0,
      contactTaps: 0,
      createdAt: isoAt(createdMs),
      updatedAt: isoAt(updatedMs),
    }
    if (!entry) delete part.catalogPartId
    if (businessId) part.businessId = businessId
    if (spec.wear) part.wearNotes = { en: spec.wear }
    if (wholesaler) part.wholesalePrice = rwf(spec.wholesale!)
    if (discountPct) part.discountPct = discountPct
    if (wantsBarcode && barcodePrefix) {
      const serial = Array.from({ length: 8 }, () => r.int(0, 9)).join('')
      part.barcode = ean13(`${barcodePrefix}${serial}`)
    }
    if (moderation) part.moderation = moderation
    if (publishedMs !== undefined) {
      part.publishedAt = isoAt(publishedMs)
      part.expiresAt = addDays(part.publishedAt, 60)
    }
    return part
  })
}
