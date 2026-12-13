import type { CarView, PartView, SellerContact, SellerSummary } from '@/services/types'
import type { CarFacets, Location, PartFacets, PriceHistogram } from '@/types'
import { photos } from './photo-fixtures'

/**
 * Fixed specimen listings for the composite components on /dev/ui. They are local fixtures, not
 * the mock database (components never import src/mocks): ids do not exist in the services, so
 * contact taps and reports on this page answer "not found". Prices follow BRIEF §8.
 */

const at = (iso: string) => new Date(iso).toISOString()

function location(district: string, sector?: string): Location {
  return {
    id: `loc-${district.toLowerCase()}${sector ? `-${sector.toLowerCase()}` : ''}`,
    province: ['Gasabo', 'Kicukiro', 'Nyarugenge'].includes(district) ? 'kigali' : 'northern',
    district,
    districtSlug: district.toLowerCase(),
    ...(sector ? { sector } : {}),
    displayName: sector ? `${sector}, ${district}` : district,
  }
}

export const SELLER_VERIFIED: SellerSummary = {
  kind: 'business',
  id: 'biz-dev-kacyiru',
  slug: 'kacyiru-auto-studio',
  name: 'Kacyiru Auto Studio',
  businessType: 'dealer',
  monogram: 'KA',
  verified: true,
  verification: {
    status: 'verified',
    scope: { kind: 'business_registration', checkedAt: at('2026-11-14T09:00:00+02:00') },
    verifiedAt: at('2026-11-14T09:00:00+02:00'),
  },
  rating: { avg: 4.6, count: 23 },
  locationId: 'loc-gasabo',
  district: 'Gasabo',
  publicChannels: ['call', 'whatsapp'],
  joinedAt: at('2024-03-02T10:00:00+02:00'),
}

export const SELLER_PARTS: SellerSummary = {
  ...SELLER_VERIFIED,
  id: 'biz-dev-gikondo',
  slug: 'gikondo-brake-clutch-centre',
  name: 'Gikondo Brake & Clutch Centre',
  businessType: 'parts_shop',
  monogram: 'GB',
  verification: {
    status: 'verified',
    scope: { kind: 'business_registration_premises', checkedAt: at('2026-10-21T09:00:00+02:00') },
  },
  rating: { avg: 4.2, count: 11 },
  district: 'Kicukiro',
  joinedAt: at('2025-01-18T10:00:00+02:00'),
}

export const SELLER_PENDING: SellerSummary = {
  ...SELLER_VERIFIED,
  id: 'biz-dev-musanze',
  slug: 'musanze-motors',
  name: 'Musanze Motors',
  monogram: 'MM',
  verified: false,
  verification: { status: 'pending' },
  rating: undefined,
  district: 'Musanze',
  joinedAt: at('2026-09-05T10:00:00+02:00'),
}

export const SELLER_PRIVATE: SellerSummary = {
  kind: 'individual',
  id: 'usr-dev-eric',
  slug: 'eric-niyonzima',
  name: 'Eric Niyonzima',
  monogram: 'EN',
  verified: false,
  verification: { status: 'unverified' },
  locationId: 'loc-kicukiro',
  district: 'Kicukiro',
  publicChannels: ['whatsapp'],
  joinedAt: at('2025-06-11T10:00:00+02:00'),
}

const BASE_CAR: CarView = {
  id: 'car-dev-rav4',
  ref: 'AX-1042',
  slug: 'toyota-rav4-2019-ax-1042',
  sellerUserId: 'usr-dev-jc',
  businessId: 'biz-dev-kacyiru',
  variantId: 'var-rav4-xa50-25',
  title: 'Toyota RAV4 2.5 XLE',
  year: 2019,
  mileageKm: 48_200,
  price: { amountMinor: 32_500_000, currency: 'RWF' },
  negotiable: true,
  financeAvailable: false,
  tradeInAccepted: true,
  condition: 'used',
  bodyType: 'suv',
  doors: 5,
  seats: 5,
  exteriorColour: { name: 'Super White', hex: '#F4F4F2', family: 'white' },
  interiorColour: { name: 'Black fabric', hex: '#2A2A2A', family: 'black' },
  steering: 'left',
  cylinders: 4,
  engineCc: 2487,
  fuel: 'petrol',
  transmission: 'automatic',
  drive: 'awd',
  hp: 203,
  originCountry: 'US',
  importStatus: 'imported_used',
  customsCleared: true,
  accidentHistory: 'none_reported',
  serviceHistory: 'partial',
  previousOwners: 1,
  knownIssues: {},
  media: photos(
    'toyota-rav4-xa50-01',
    'toyota-rav4-xa50-02',
    'toyota-rav4-xa50-03',
    'toyota-rav4-xa50-04',
  ),
  locationId: 'loc-gasabo-kacyiru',
  viewingLocation: 'Kacyiru Auto Studio showroom, KG 11 Ave',
  status: 'published',
  views: 1284,
  contactTaps: 41,
  createdAt: at('2026-11-20T10:00:00+02:00'),
  publishedAt: at('2026-11-21T10:00:00+02:00'),
  updatedAt: at('2026-12-01T10:00:00+02:00'),
  description: { en: 'One owner, imported from the US in 2022.' },
  featured: false,
  vehicle: {
    make: { id: 'make-toyota', name: 'Toyota', slug: 'toyota' },
    model: { id: 'mdl-rav4-xa50', name: 'RAV4', slug: 'rav4', generation: 'XA50' },
    variant: { id: 'var-rav4-xa50-25', trim: '2.5 XLE' },
  },
  location: location('Gasabo', 'Kacyiru'),
  seller: SELLER_VERIFIED,
  vinProvided: true,
  plateProvided: true,
}

export const CAR_RAV4: CarView = BASE_CAR

export const CAR_PRADO: CarView = {
  ...BASE_CAR,
  id: 'car-dev-prado',
  ref: 'AX-1007',
  slug: 'toyota-land-cruiser-prado-2019-ax-1007',
  title: 'Toyota Land Cruiser Prado 2.8 TX-L',
  mileageKm: 61_500,
  price: { amountMinor: 68_500_000, currency: 'RWF' },
  negotiable: false,
  engineCc: 2755,
  fuel: 'diesel',
  drive: '4x4',
  hp: 174,
  media: photos(
    'toyota-land-cruiser-prado-j150-01',
    'toyota-land-cruiser-prado-j150-02',
    'toyota-land-cruiser-prado-j150-03',
  ),
  views: 2140,
  featured: true,
  vehicle: {
    make: { id: 'make-toyota', name: 'Toyota', slug: 'toyota' },
    model: {
      id: 'mdl-prado-j150',
      name: 'Land Cruiser Prado',
      slug: 'land-cruiser-prado',
      generation: 'J150',
    },
    variant: { id: 'var-prado-28', trim: '2.8 TX-L', engineCode: '1GD-FTV' },
  },
}

export const CAR_RANGE_ROVER_USD: CarView = {
  ...BASE_CAR,
  id: 'car-dev-rrs',
  ref: 'AX-1088',
  slug: 'range-rover-sport-2019-ax-1088',
  title: 'Range Rover Sport 3.0 HSE',
  mileageKm: 54_000,
  price: { amountMinor: 7_890_000, currency: 'USD' },
  negotiable: true,
  engineCc: 2993,
  fuel: 'diesel',
  drive: '4x4',
  media: photos('land-rover-range-rover-sport-l494-01', 'land-rover-range-rover-sport-l494-02'),
  views: 860,
  featured: true,
  vehicle: {
    make: { id: 'make-land-rover', name: 'Land Rover', slug: 'land-rover' },
    model: {
      id: 'mdl-rrs-l494',
      name: 'Range Rover Sport',
      slug: 'range-rover-sport',
      generation: 'L494',
    },
    variant: { id: 'var-rrs-30', trim: '3.0 HSE' },
  },
  location: location('Kicukiro', 'Niboye'),
  seller: SELLER_PENDING,
}

/** a private seller, no photo (ImageWell), WhatsApp only, not rated */
export const CAR_SWIFT_NO_PHOTO: CarView = {
  ...BASE_CAR,
  id: 'car-dev-swift',
  ref: 'AX-1063',
  slug: 'suzuki-swift-2017-ax-1063',
  title: 'Suzuki Swift 1.2 GL',
  year: 2017,
  mileageKm: 112_400,
  price: { amountMinor: 11_800_000, currency: 'RWF' },
  negotiable: false,
  bodyType: 'hatchback',
  engineCc: 1197,
  transmission: 'manual',
  drive: '4x2',
  media: [],
  views: 312,
  businessId: undefined,
  vehicle: {
    make: { id: 'make-suzuki', name: 'Suzuki', slug: 'suzuki' },
    model: { id: 'mdl-swift-a2l', name: 'Swift', slug: 'swift', generation: 'A2L' },
    variant: { id: 'var-swift-12', trim: '1.2 GL' },
  },
  location: location('Kicukiro', 'Kanombe'),
  seller: SELLER_PRIVATE,
}

const STOCK_UPDATED = at('2026-12-10T09:00:00+02:00')

const BASE_PART: PartView = {
  id: 'part-dev-pads',
  ref: 'PX-2210',
  slug: 'toyota-genuine-front-brake-pads-px-2210',
  sellerUserId: 'usr-dev-grace',
  businessId: 'biz-dev-gikondo',
  categoryId: 'cat-brakes',
  name: { en: 'Front brake pad set' },
  brand: 'Toyota Genuine',
  // demo value in the manufacturer's format
  oemNumber: '04465-42180',
  altNumbers: [],
  description: { en: 'Front axle pads for RAV4 XA50.' },
  condition: 'new',
  origin: 'oem',
  authenticity: 'genuine',
  countryOfManufacture: 'JP',
  warrantyMonths: 6,
  returnPolicy: 'exchange_7_days',
  price: { amountMinor: 85_000, currency: 'RWF' },
  minOrderQty: 1,
  quantity: 14,
  sku: 'GB-0446542180',
  stockUpdatedAt: STOCK_UPDATED,
  bulkAvailable: false,
  media: photos('part-brakes-01', 'part-brakes-02'),
  pickupLocationId: 'loc-kicukiro-gikondo',
  delivery: { available: true, fee: { amountMinor: 2_000, currency: 'RWF' }, etaHours: 4 },
  universalFit: false,
  fitments: [],
  status: 'published',
  views: 420,
  contactTaps: 18,
  createdAt: at('2026-11-02T10:00:00+02:00'),
  publishedAt: at('2026-11-02T12:00:00+02:00'),
  updatedAt: STOCK_UPDATED,
  featured: false,
  category: { id: 'cat-brakes', slug: 'brakes', name: { en: 'Brakes', rw: 'Feri' } },
  location: location('Kicukiro', 'Gikondo'),
  seller: SELLER_PARTS,
  stock: {
    state: 'in_stock',
    labelKey: 'stock.inStock',
    count: 14,
    tone: 'success',
    stale: false,
    updatedAt: STOCK_UPDATED,
  },
  fit: {
    vehicleLabel: 'RAV4 2019',
    source: 'manufacturer_catalogue',
    sourceKey: 'enums.fitmentSource.manufacturer_catalogue',
    exactVariant: false,
    yearFrom: 2018,
    yearTo: 2024,
    notes: 'Front axle only',
  },
}

export const PART_PADS: PartView = BASE_PART

export const PART_FILTER_DISCOUNT: PartView = {
  ...BASE_PART,
  id: 'part-dev-filter',
  ref: 'PX-2231',
  slug: 'mann-oil-filter-px-2231',
  name: { en: 'Oil filter cartridge' },
  brand: 'MANN-FILTER',
  oemNumber: 'HU 7020 z',
  origin: 'aftermarket',
  authenticity: 'aftermarket',
  price: { amountMinor: 14_000, currency: 'RWF' },
  discountPct: 15,
  discountedPrice: { amountMinor: 11_900, currency: 'RWF' },
  quantity: 2,
  media: photos('part-filters-01', 'part-filters-02'),
  stock: {
    ...BASE_PART.stock,
    state: 'low_stock',
    labelKey: 'stock.lowStock',
    count: 2,
    tone: 'warning',
  },
  fit: {
    vehicleLabel: 'RAV4 2019',
    source: 'seller_provided',
    sourceKey: 'enums.fitmentSource.seller_provided',
    exactVariant: false,
    yearFrom: 2019,
    yearTo: 2022,
  },
}

export const PART_BATTERY_STALE: PartView = {
  ...BASE_PART,
  id: 'part-dev-battery',
  ref: 'PX-2244',
  slug: 'exide-battery-px-2244',
  name: { en: '12 V battery 70 Ah' },
  brand: 'Exide',
  oemNumber: 'EB705',
  condition: 'used',
  origin: 'aftermarket',
  price: { amountMinor: 95_000, currency: 'RWF' },
  media: photos('part-batteries-01'),
  universalFit: true,
  fit: undefined,
  stock: {
    ...BASE_PART.stock,
    state: 'confirm',
    labelKey: 'stock.confirmAvailability',
    tone: 'warning',
    stale: true,
    updatedAt: at('2026-11-24T09:00:00+02:00'),
  },
}

export const PART_OUT_OF_STOCK: PartView = {
  ...BASE_PART,
  id: 'part-dev-pads-2',
  ref: 'PX-2251',
  name: { en: 'Rear brake shoe set' },
  oemNumber: '04495-42050',
  condition: 'refurbished',
  media: [],
  fit: undefined,
  stock: {
    ...BASE_PART.stock,
    state: 'out_of_stock',
    labelKey: 'stock.outOfStock',
    count: 0,
    tone: 'danger',
  },
}

/** contact details as enquiries.create releases them (public channels only) */
export const CONTACT_REVEALED: SellerContact = {
  name: SELLER_VERIFIED.name,
  phone: '+250788123456',
  whatsapp: '+250788123456',
  channels: ['call', 'whatsapp'],
}

/** price histogram for the specimen sliders (RWF, 20 bins between 6M and 126M) */
export const HISTOGRAM: PriceHistogram = {
  currency: 'RWF',
  min: 6_000_000,
  max: 126_000_000,
  bins: [2, 5, 9, 12, 8, 7, 6, 5, 3, 4, 2, 3, 1, 2, 1, 0, 1, 1, 0, 1].map((count, i) => ({
    from: 6_000_000 + i * 6_000_000,
    to: 12_000_000 + i * 6_000_000,
    count,
  })),
}

export const CAR_FACETS: CarFacets = {
  total: 128,
  make: [
    { value: 'toyota', label: 'Toyota', count: 64 },
    { value: 'hyundai', label: 'Hyundai', count: 12 },
    { value: 'suzuki', label: 'Suzuki', count: 9 },
    { value: 'mitsubishi', label: 'Mitsubishi', count: 7 },
    { value: 'nissan', label: 'Nissan', count: 7 },
    { value: 'land-rover', label: 'Land Rover', count: 4 },
  ],
  model: [
    { value: 'rav4', label: 'RAV4', count: 14, makeSlug: 'toyota' },
    { value: 'land-cruiser-prado', label: 'Land Cruiser Prado', count: 9, makeSlug: 'toyota' },
    { value: 'hilux', label: 'Hilux', count: 11, makeSlug: 'toyota' },
    { value: 'vitz', label: 'Vitz', count: 8, makeSlug: 'toyota' },
  ],
  generation: [
    { value: 'mdl-rav4-xa40', label: 'XA40 (2013–2018)', count: 6 },
    { value: 'mdl-rav4-xa50', label: 'XA50 (2018–)', count: 8 },
  ],
  variant: [],
  condition: [
    { value: 'used', count: 117 },
    { value: 'new', count: 11 },
  ],
  body: [
    { value: 'suv', count: 71 },
    { value: 'hatchback', count: 19 },
    { value: 'sedan', count: 16 },
    { value: 'pickup', count: 18 },
    { value: 'van', count: 4 },
  ],
  fuel: [
    { value: 'petrol', count: 74 },
    { value: 'diesel', count: 43 },
    { value: 'hybrid', count: 9 },
    { value: 'electric', count: 2 },
  ],
  transmission: [
    { value: 'automatic', count: 96 },
    { value: 'manual', count: 28 },
    { value: 'cvt', count: 4 },
  ],
  drive: [
    { value: '4x2', count: 61 },
    { value: '4x4', count: 49 },
    { value: 'awd', count: 18 },
  ],
  colour: [
    { value: 'white', count: 44 },
    { value: 'black', count: 21 },
    { value: 'silver', count: 25 },
    { value: 'grey', count: 14 },
    { value: 'red', count: 8 },
    { value: 'blue', count: 9 },
  ],
  district: [
    { value: 'gasabo', label: 'Gasabo', count: 48 },
    { value: 'kicukiro', label: 'Kicukiro', count: 29 },
    { value: 'nyarugenge', label: 'Nyarugenge', count: 14 },
    { value: 'musanze', label: 'Musanze', count: 12 },
    { value: 'rubavu', label: 'Rubavu', count: 9 },
    { value: 'huye', label: 'Huye', count: 6 },
  ],
  sellerType: [
    { value: 'dealer', count: 97 },
    { value: 'individual', count: 31 },
  ],
  year: { min: 2010, max: 2026 },
  mileage: { min: 12, max: 248_000 },
  engine: { min: 998, max: 5663 },
  verified: 101,
  negotiable: 57,
  featured: 6,
}

export const PART_FACETS: PartFacets = {
  total: 42,
  category: [
    {
      id: 'cat-brakes',
      slug: 'brakes',
      name: { en: 'Brakes', rw: 'Feri' },
      count: 12,
      children: [
        {
          id: 'cat-brake-pads',
          slug: 'brake-pads',
          name: { en: 'Brake pads', rw: 'Plakete za feri' },
          count: 7,
          children: [],
        },
        {
          id: 'cat-brake-discs',
          slug: 'brake-discs',
          name: { en: 'Brake discs', rw: 'Disiki za feri' },
          count: 5,
          children: [],
        },
      ],
    },
    {
      id: 'cat-filters',
      slug: 'filters',
      name: { en: 'Filters', rw: 'Amayungurura' },
      count: 10,
      children: [],
    },
    {
      id: 'cat-batteries',
      slug: 'batteries',
      name: { en: 'Batteries', rw: 'Bateri' },
      count: 6,
      children: [],
    },
    {
      id: 'cat-suspension',
      slug: 'suspension-steering',
      name: { en: 'Suspension & steering', rw: 'Amortisseurs n’imiyoboro' },
      count: 8,
      children: [],
    },
  ],
  brand: [
    { value: 'Toyota Genuine', label: 'Toyota Genuine', count: 9 },
    { value: 'Denso', label: 'Denso', count: 5 },
    { value: 'Bosch', label: 'Bosch', count: 6 },
    { value: 'MANN-FILTER', label: 'MANN-FILTER', count: 4 },
    { value: 'Exide', label: 'Exide', count: 3 },
  ],
  condition: [
    { value: 'new', count: 30 },
    { value: 'used', count: 7 },
    { value: 'refurbished', count: 5 },
  ],
  origin: [
    { value: 'oem', count: 18 },
    { value: 'aftermarket', count: 24 },
  ],
  availability: [
    { value: 'in_stock', count: 36 },
    { value: 'to_order', count: 6 },
  ],
  sellerType: [
    { value: 'parts_shop', count: 31 },
    { value: 'wholesaler', count: 9 },
    { value: 'dealer', count: 2 },
  ],
  district: [
    { value: 'kicukiro', label: 'Kicukiro', count: 17 },
    { value: 'nyarugenge', label: 'Nyarugenge', count: 15 },
    { value: 'huye', label: 'Huye', count: 10 },
  ],
  verified: 33,
  universal: 10,
}

export const PART_HISTOGRAM: PriceHistogram = {
  currency: 'RWF',
  min: 3_000,
  max: 603_000,
  bins: [9, 7, 6, 5, 4, 3, 2, 2, 1, 1, 0, 1].map((count, i) => ({
    from: 3_000 + i * 50_000,
    to: 53_000 + i * 50_000,
    count,
  })),
}

/** 30 daily view counts for the KPI sparkline */
export const VIEWS_TREND = [
  31, 28, 35, 40, 38, 36, 44, 47, 41, 39, 52, 49, 55, 58, 51, 60, 62, 57, 66, 70, 64, 61, 72, 75,
  69, 78, 81, 77, 84, 88,
]
