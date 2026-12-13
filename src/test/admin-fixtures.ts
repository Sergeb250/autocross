/**
 * Small, hand-made demo dataset for unit tests (admin services and lib). Built from the seed's
 * catalogue, people and businesses (src/mocks building blocks), plus a few hand-written listings,
 * reports, verification cases, promotions and daily stats, so tests never depend on the generated
 * car and part seed. Times are relative to DEMO_NOW.
 */
import { DEMO_ACCOUNTS, DEMO_NOW_MS } from '@/config/demo'
import { DAY, freezeClock } from '@/lib/clock'
import { indexCatalogue } from '@/lib/catalogue'
import { kigaliDateKey } from '@/lib/dates'
import type { ListingQueryContext } from '@/lib/listing-query'
import { buildBusinesses, buildMembers } from '@/mocks/businesses'
import { buildLocations } from '@/mocks/locations'
import { buildPartCatalog } from '@/mocks/part-catalog'
import { buildPartCategories } from '@/mocks/part-categories'
import { buildReviews } from '@/mocks/reviews'
import { buildSettings } from '@/mocks/settings'
import { buildUsers } from '@/mocks/users'
import { buildVehicles } from '@/mocks/vehicles'
import { setSeedForTests } from '@/services/db'
import { useAppStore } from '@/store/app-store'
import type {
  CarListing,
  DailyStat,
  Media,
  MediaKind,
  PartListing,
  Promotion,
  Report,
  Role,
  SeedDb,
  VerificationCase,
} from '@/types'

export const NOW = DEMO_NOW_MS
export const iso = (daysAgo: number) => new Date(NOW - daysAgo * DAY).toISOString()
export const isoIn = (days: number) => new Date(NOW + days * DAY).toISOString()

export const IDS = {
  buyer: DEMO_ACCOUNTS.buyer,
  eric: DEMO_ACCOUNTS.individual_seller,
  dealer: DEMO_ACCOUNTS.dealer,
  grace: DEMO_ACCOUNTS.parts_shop,
  moderator: DEMO_ACCOUNTS.moderator,
  admin: DEMO_ACCOUNTS.admin,
  olivier: 'usr-olivier-ndayisaba',
  sandrine: 'usr-sandrine-uwimana',
  theogene: 'usr-theogene-habyarimana',
  fabrice: 'usr-fabrice-kamanzi',
  jeanPierre: 'usr-jean-pierre-ntirenganya',
  kacyiru: 'biz-kacyiru-auto-studio',
  kimironko: 'biz-kimironko-car-centre',
  kimihurura: 'biz-kimihurura-prestige-motors',
  rubavu: 'biz-rubavu-lakeside-autos',
  gikondo: 'biz-gikondo-brake-and-clutch-centre',
  nyamirambo: 'biz-nyamirambo-auto-spares',
  niboye: 'biz-niboye-filter-and-oil-depot',
} as const

const catalogue = buildVehicles()

/** The seed's vehicle catalogue (makes, model generations, variants). */
export function fixtureCatalogue() {
  return catalogue
}

/** First variant of a model generation, e.g. variantOf('toyota-rav4-xa50'). */
export function variantOf(modelId: string, index = 0) {
  const list = catalogue.variants.filter((v) => v.modelId === modelId)
  const variant = list[index] ?? list[0]
  if (!variant) throw new Error(`No variant for ${modelId}`)
  return variant
}

function media(prefix: string, kinds: MediaKind[]): Media[] {
  return kinds.map((kind, i) => ({
    id: `${prefix}-m${i}`,
    url: `/images/${prefix}-${i}-960.webp`,
    kind,
    alt: `${prefix} photo ${i + 1}`,
    sortOrder: i,
    width: 960,
    height: 640,
  }))
}

const CAR_PHOTOS: MediaKind[] = ['exterior', 'exterior', 'interior', 'engine', 'odometer']

/** A published Toyota RAV4 (XA50) unless overridden. */
export function makeCar(overrides: Partial<CarListing> & { id: string; ref: string }): CarListing {
  const variant = overrides.variantId
    ? catalogue.variants.find((v) => v.id === overrides.variantId)!
    : variantOf('toyota-rav4-xa50')
  const publishedAt = overrides.publishedAt ?? iso(5)
  return {
    slug: `car-${overrides.ref.toLowerCase()}`,
    sellerUserId: IDS.dealer,
    variantId: variant.id,
    title: `Toyota ${variant.trim}`,
    year: 2019,
    mileageKm: 60_000,
    price: { amountMinor: 30_000_000, currency: 'RWF' },
    negotiable: false,
    financeAvailable: false,
    tradeInAccepted: false,
    condition: 'used',
    bodyType: 'suv',
    doors: 5,
    seats: 5,
    exteriorColour: { name: 'Pearl White', hex: '#f4f4f0', family: 'white' },
    interiorColour: { name: 'Black fabric', hex: '#222222', family: 'black' },
    steering: 'right',
    engineCc: variant.engineCc,
    fuel: variant.fuel,
    transmission: variant.transmission,
    drive: variant.drive,
    originCountry: 'JP',
    importStatus: 'imported_used',
    customsCleared: true,
    accidentHistory: 'none_reported',
    serviceHistory: 'partial',
    previousOwners: 1,
    knownIssues: {},
    vinPrivate: 'JTMBFREV10D123456',
    plateNumberPrivate: 'RAD 123 A',
    media: media(overrides.ref, CAR_PHOTOS),
    locationId: 'loc-gasabo-kacyiru',
    viewingLocation: 'Kacyiru showroom',
    status: 'published',
    statusHistory: [
      { from: null, to: 'draft', byUserId: overrides.sellerUserId ?? IDS.dealer, at: iso(40) },
      {
        from: 'draft',
        to: 'submitted',
        byUserId: overrides.sellerUserId ?? IDS.dealer,
        at: iso(39),
      },
      { from: 'submitted', to: 'published', byUserId: IDS.moderator, at: publishedAt },
    ],
    views: 100,
    contactTaps: 10,
    createdAt: iso(40),
    publishedAt,
    updatedAt: publishedAt,
    description: { en: 'Well kept.' },
    ...overrides,
  }
}

/** A submitted car (no publishedAt) unless overridden. */
export function submittedCar(
  overrides: Partial<CarListing> & { id: string; ref: string },
  submittedDaysAgo: number,
): CarListing {
  const seller = overrides.sellerUserId ?? IDS.dealer
  const { publishedAt: _p, ...car } = makeCar({ ...overrides, status: 'submitted' })
  return {
    ...car,
    statusHistory: [
      { from: null, to: 'draft', byUserId: seller, at: iso(submittedDaysAgo + 1) },
      { from: 'draft', to: 'submitted', byUserId: seller, at: iso(submittedDaysAgo) },
    ],
    createdAt: iso(submittedDaysAgo + 1),
    updatedAt: iso(submittedDaysAgo),
  }
}

/** A published Toyota brake pad set (04465-42180) unless overridden. */
export function makePart(
  overrides: Partial<PartListing> & { id: string; ref: string },
): PartListing {
  const publishedAt = overrides.publishedAt ?? iso(5)
  return {
    slug: `part-${overrides.ref.toLowerCase()}`,
    sellerUserId: IDS.grace,
    businessId: IDS.gikondo,
    categoryId: 'cat-brakes',
    subcategoryId: 'cat-brakes-brake-pads',
    name: { en: 'Front brake pad set' },
    brand: 'Toyota Genuine',
    oemNumber: '04465-42180',
    altNumbers: [],
    description: { en: 'Genuine pads.' },
    condition: 'new',
    origin: 'oem',
    authenticity: 'genuine',
    countryOfManufacture: 'JP',
    warrantyMonths: 6,
    returnPolicy: 'exchange_7_days',
    price: { amountMinor: 45_000, currency: 'RWF' },
    minOrderQty: 1,
    quantity: 10,
    sku: overrides.ref,
    stockUpdatedAt: iso(1),
    bulkAvailable: false,
    media: media(overrides.ref, ['cutout', 'part_number']),
    pickupLocationId: 'loc-kicukiro-gikondo',
    delivery: { available: false },
    universalFit: false,
    fitments: [
      {
        variantId: variantOf('toyota-rav4-xa50').id,
        yearFrom: 2019,
        yearTo: 2024,
        source: 'manufacturer_catalogue',
      },
    ],
    status: 'published',
    statusHistory: [
      { from: 'submitted', to: 'published', byUserId: IDS.moderator, at: publishedAt },
    ],
    views: 20,
    contactTaps: 2,
    createdAt: iso(30),
    publishedAt,
    updatedAt: publishedAt,
    ...overrides,
  }
}

function dailyStats(listingIds: string[]): DailyStat[] {
  const rows: DailyStat[] = []
  for (let offset = 0; offset < 30; offset++) {
    for (const listingId of listingIds) {
      rows.push({
        listingType: 'car',
        listingId,
        date: kigaliDateKey(NOW - offset * DAY),
        views: 10,
        contactTaps: 2,
      })
    }
  }
  return rows
}

/** The whole fixture database. */
export function buildAdminSeed(): SeedDb {
  const cars: CarListing[] = [
    makeCar({ id: 'car-ax-2001', ref: 'AX-2001', businessId: IDS.kacyiru, publishedAt: iso(3) }),
    makeCar({
      id: 'car-ax-2002',
      ref: 'AX-2002',
      sellerUserId: IDS.eric,
      price: { amountMinor: 32_000_000, currency: 'RWF' },
      publishedAt: iso(10),
      plateNumberPrivate: 'RAB 222 B',
      vinPrivate: 'JTMBFREV10D222222',
    }),
    makeCar({
      id: 'car-ax-2003',
      ref: 'AX-2003',
      sellerUserId: IDS.olivier,
      businessId: IDS.kimironko,
      price: { amountMinor: 34_000_000, currency: 'RWF' },
      publishedAt: iso(20),
      plateNumberPrivate: 'RAC 333 C',
      vinPrivate: 'JTMBFREV10D333333',
    }),
    makeCar({
      id: 'car-ax-2007',
      ref: 'AX-2007',
      sellerUserId: IDS.sandrine,
      businessId: IDS.kimihurura,
      variantId: variantOf('toyota-land-cruiser-prado-j150').id,
      title: 'Toyota Land Cruiser Prado',
      price: { amountMinor: 75_000_000, currency: 'RWF' },
      publishedAt: iso(15),
      plateNumberPrivate: 'RAE 777 E',
      vinPrivate: 'JTEBR3FJ70K777777',
    }),
    // review queue (oldest submission first: AX-2005, AX-2004, AX-2006)
    submittedCar(
      {
        id: 'car-ax-2004',
        ref: 'AX-2004',
        sellerUserId: IDS.eric,
        price: { amountMinor: 31_000_000, currency: 'RWF' },
        plateNumberPrivate: 'RAD 444 D',
        vinPrivate: 'JTMBFREV10D444444',
      },
      2,
    ),
    submittedCar(
      {
        id: 'car-ax-2005',
        ref: 'AX-2005',
        businessId: IDS.kacyiru,
        price: { amountMinor: 9_000_000, currency: 'RWF' },
        plateNumberPrivate: undefined,
        vinPrivate: 'JTMBFREV10D555555',
        media: media('AX-2005', ['exterior', 'exterior']),
      },
      5,
    ),
    submittedCar(
      {
        id: 'car-ax-2006',
        ref: 'AX-2006',
        sellerUserId: IDS.moderator,
        plateNumberPrivate: 'RAF 666 F',
        vinPrivate: 'JTMBFREV10D666666',
      },
      1,
    ),
  ]
  const parts: PartListing[] = [
    makePart({ id: 'part-px-3001', ref: 'PX-3001' }),
    makePart({
      id: 'part-px-3003',
      ref: 'PX-3003',
      sellerUserId: 'usr-chantal-mukamurenzi',
      businessId: IDS.niboye,
      price: { amountMinor: 50_000, currency: 'RWF' },
    }),
    {
      ...makePart({
        id: 'part-px-3002',
        ref: 'PX-3002',
        sellerUserId: IDS.theogene,
        businessId: IDS.nyamirambo,
        price: { amountMinor: 46_000, currency: 'RWF' },
        status: 'submitted',
      }),
      publishedAt: undefined,
      statusHistory: [{ from: 'draft', to: 'submitted', byUserId: IDS.theogene, at: iso(3) }],
      updatedAt: iso(3),
    },
  ]
  const reports: Report[] = [
    {
      id: 'rep-1',
      listingType: 'car',
      listingId: 'car-ax-2001',
      reporterUserId: IDS.buyer,
      reason: 'wrong_price',
      note: '',
      status: 'open',
      createdAt: iso(1),
    },
    {
      id: 'rep-2',
      listingType: 'car',
      listingId: 'car-ax-2001',
      reporterUserId: IDS.jeanPierre,
      reason: 'scam_or_fraud',
      note: 'Asked for a deposit',
      status: 'open',
      createdAt: iso(0.5),
    },
    {
      id: 'rep-3',
      listingType: 'part',
      listingId: 'part-px-3001',
      reporterUserId: IDS.buyer,
      reason: 'counterfeit_part',
      note: '',
      status: 'open',
      createdAt: iso(2),
    },
    {
      id: 'rep-4',
      listingType: 'car',
      listingId: 'car-ax-2006',
      reporterUserId: IDS.buyer,
      reason: 'wrong_details',
      note: '',
      status: 'open',
      createdAt: iso(0.2),
    },
    {
      id: 'rep-5',
      listingType: 'car',
      listingId: 'car-ax-2002',
      reporterUserId: IDS.jeanPierre,
      reason: 'already_sold',
      note: '',
      status: 'dismissed',
      createdAt: iso(9),
      resolution: { action: 'dismissed', byUserId: IDS.moderator, at: iso(8) },
    },
  ]
  const verificationCases: VerificationCase[] = [
    {
      id: 'ver-1',
      subjectType: 'business',
      subjectId: IDS.rubavu,
      documents: [
        { label: 'RDB certificate', fileName: 'rdb-certificate.pdf' },
        { label: 'Owner ID', fileName: 'owner-id.jpg' },
      ],
      status: 'pending',
      createdAt: iso(4),
    },
    {
      id: 'ver-2',
      subjectType: 'user',
      subjectId: IDS.fabrice,
      documents: [{ label: 'National ID', fileName: 'national-id.jpg' }],
      status: 'pending',
      createdAt: iso(2),
    },
    {
      id: 'ver-3',
      subjectType: 'user',
      subjectId: IDS.moderator,
      documents: [{ label: 'National ID', fileName: 'id.jpg' }],
      status: 'pending',
      createdAt: iso(1),
    },
  ]
  const promotions: Promotion[] = [
    {
      id: 'promo-1',
      listingType: 'car',
      listingId: 'car-ax-2007',
      requestedByUserId: IDS.sandrine,
      startsAt: isoIn(1),
      endsAt: isoIn(15),
      status: 'requested',
      createdAt: iso(1),
    },
    {
      id: 'promo-2',
      listingType: 'car',
      listingId: 'car-ax-2001',
      requestedByUserId: IDS.dealer,
      startsAt: iso(10),
      endsAt: iso(1),
      status: 'active',
      createdAt: iso(12),
      decidedByUserId: IDS.admin,
      decidedAt: iso(11),
    },
  ]
  return {
    locations: buildLocations(),
    ...catalogue,
    users: buildUsers(),
    businesses: buildBusinesses(),
    members: buildMembers(),
    partCategories: buildPartCategories(),
    partCatalog: buildPartCatalog(),
    cars,
    parts,
    enquiries: [],
    reports,
    verificationCases,
    reviews: buildReviews(),
    promotions,
    savedSearches: [],
    notifications: [],
    auditLogs: [],
    dailyStats: dailyStats(['car-ax-2001', 'car-ax-2002']),
    favorites: [],
    recentlyViewed: [],
    settings: buildSettings(),
    imageCredits: [],
  }
}

/** Installs a fresh fixture seed, clears the overlay, freezes the clock at DEMO_NOW. */
export function installAdminFixture(): SeedDb {
  const seed = buildAdminSeed()
  freezeClock(NOW)
  useAppStore.getState().resetDemo()
  setSeedForTests(seed)
  return seed
}

/** Signs in as a demo account ('visitor' signs out). */
export function signInAs(role: Role): void {
  if (role === 'visitor') {
    useAppStore.getState().setSession({ role: 'visitor', userId: null })
    return
  }
  useAppStore.getState().setSession({ role, userId: DEMO_ACCOUNTS[role] })
}

/** A ListingQueryContext over the fixture seed (lib/listing-query tests). */
export function fixtureContext(seed: SeedDb = buildAdminSeed(), now = NOW): ListingQueryContext {
  return {
    catalogue: indexCatalogue(seed),
    locationById: new Map(seed.locations.map((l) => [l.id, l])),
    businessById: new Map(seed.businesses.map((b) => [b.id, b])),
    userById: new Map(seed.users.map((u) => [u.id, u])),
    categoryById: new Map(seed.partCategories.map((c) => [c.id, c])),
    fxRwfPerUsd: seed.settings.fxRwfPerUsd,
    staleStockDays: seed.settings.staleStockDays,
    now,
  }
}
