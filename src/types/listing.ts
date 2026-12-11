import type { ID, ISODateTime, ListingType, LocalizedText, Money } from './common'
import type { BodyType, Drive, Fuel, Transmission } from './vehicle'

/**
 * draft → submitted → published | changes_requested | rejected;
 * later paused, sold, out_of_stock, expired, archived.
 */
export const LISTING_STATUSES = [
  'draft',
  'submitted',
  'changes_requested',
  'published',
  'rejected',
  'paused',
  'sold',
  'out_of_stock',
  'expired',
  'archived',
] as const
export type ListingStatus = (typeof LISTING_STATUSES)[number]

/** Every status change records who, when and why. Mirrored in the audit log. */
export interface StatusChange {
  from: ListingStatus | null
  to: ListingStatus
  byUserId: ID | 'system'
  at: ISODateTime
  reason?: string
}

export type MediaKind =
  | 'exterior'
  | 'interior'
  | 'engine'
  | 'odometer'
  | 'cutout'
  | 'spin'
  | 'part_number'
  | 'packaging'

export interface Media {
  id: ID
  /**
   * Seed photos: "/images/<asset>-960.webp".
   * Seller uploads: "idb:<key>" (Blob in IndexedDB, resolved to an object URL by the UI).
   */
  url: string
  kind: MediaKind
  alt: string
  sortOrder: number
  width: number
  height: number
  creditId?: ID
  /** "…-480.webp 480w, …-960.webp 960w, …-1440.webp 1440w" for seed photos */
  srcSet?: string
  /** tiny blurred placeholder (data URI) */
  blurDataUrl?: string
}

export const COLOUR_FAMILIES = [
  'white',
  'black',
  'silver',
  'grey',
  'blue',
  'red',
  'green',
  'brown',
  'beige',
  'gold',
  'orange',
  'yellow',
] as const
export type ColourFamily = (typeof COLOUR_FAMILIES)[number]

export interface Colour {
  /** Manufacturer paint or trim name, never translated, e.g. "Pearl White", "Black leather" */
  name: string
  hex: string
  family: ColourFamily
}

export type Condition = 'new' | 'used'
export type ImportStatus = 'locally_used' | 'imported_used' | 'new_import'
export type AccidentHistory = 'none_reported' | 'minor_repaired' | 'major_repaired' | 'unknown'
export type ServiceHistory = 'full_dealer' | 'full_independent' | 'partial' | 'none'
export type VatInfo = 'included' | 'excluded' | 'not_applicable'
export type Steering = 'left' | 'right'

export interface Inspection {
  /** inspecting garage or body, e.g. "Rwanda Inspection Centre (Remera)" */
  by: string
  at: ISODateTime
  summary: LocalizedText
}

export interface ModerationNote {
  /** latest moderator decision reason (changes requested, rejected, taken down) */
  reason: string
  /** preset key when a preset was chosen, e.g. "plate_mismatch" */
  presetKey?: string
  byUserId: ID
  at: ISODateTime
}

export interface CarListing {
  id: ID
  /** Public reference, "AX-1042" */
  ref: string
  slug: string
  sellerUserId: ID
  businessId?: ID
  variantId: ID
  /** e.g. "Toyota RAV4 2.5 GX" */
  title: string
  year: number
  mileageKm: number
  price: Money
  negotiable: boolean
  financeAvailable: boolean
  tradeInAccepted: boolean
  vatInfo?: VatInfo
  condition: Condition
  bodyType: BodyType
  doors: number
  seats: number
  exteriorColour: Colour
  interiorColour: Colour
  steering: Steering
  cylinders?: number
  /** null for battery-electric */
  engineCc: number | null
  batteryKwh?: number
  fuel: Fuel
  transmission: Transmission
  drive: Drive
  hp?: number
  /** ISO 3166-1 alpha-2 of the market the car came from, e.g. "JP", "AE", "BE" */
  originCountry: string
  importStatus: ImportStatus
  customsCleared: boolean
  accidentHistory: AccidentHistory
  serviceHistory: ServiceHistory
  previousOwners: number
  inspection?: Inspection
  /** Seller-provided; empty when none declared. */
  knownIssues: LocalizedText
  /** PRIVATE: only the owner and moderators receive it. Public responses omit it. */
  vinPrivate?: string
  /** PRIVATE: only the owner and moderators receive it. Public responses omit it. */
  plateNumberPrivate?: string
  media: Media[]
  /** Only when a real video exists. */
  videoUrl?: string
  locationId: ID
  /** e.g. "Kacyiru Auto Studio showroom, KG 11 Ave" */
  viewingLocation: string
  status: ListingStatus
  statusHistory: StatusChange[]
  moderation?: ModerationNote
  featuredUntil?: ISODateTime
  views: number
  contactTaps: number
  createdAt: ISODateTime
  publishedAt?: ISODateTime
  updatedAt: ISODateTime
  expiresAt?: ISODateTime
  /** Seller's history in their own words; at least one language. */
  description: LocalizedText
}

export type PartCondition = 'new' | 'used' | 'refurbished' | 'reconditioned'
export type PartOrigin = 'oem' | 'aftermarket'
export type Authenticity = 'genuine' | 'aftermarket' | 'unverified'
export type ReturnPolicy = 'none' | 'exchange_7_days' | 'return_7_days_unused' | 'return_14_days_unused'

export const FITMENT_SOURCES = [
  'manufacturer_catalogue',
  'verified_supplier',
  'seller_provided',
  'unverified_import',
] as const
export type FitmentSource = (typeof FITMENT_SOURCES)[number]

export interface Fitment {
  variantId: ID
  yearFrom: number
  yearTo: number
  /** limitations, e.g. "Front axle only", "Not for models with sport suspension" */
  notes?: string
  source: FitmentSource
}

export interface PartCategory {
  id: ID
  /** null for top-level categories */
  parentId: ID | null
  slug: string
  name: { en: string; rw: string }
  /** lucide icon name for category tiles, e.g. "disc-3" */
  icon?: string
}

/** Reference catalogue entry (admin-managed): brand + OEM number. */
export interface PartCatalogEntry {
  id: ID
  categoryId: ID
  subcategoryId?: ID
  name: { en: string; rw?: string }
  brand: string
  oemNumber: string
}

export interface PartListing {
  id: ID
  /** Public reference, "PX-2210" */
  ref: string
  slug: string
  sellerUserId: ID
  /** parts shops and wholesalers; individual sellers may list used parts without a business (D-019) */
  businessId?: ID
  catalogPartId?: ID
  categoryId: ID
  subcategoryId?: ID
  name: { en: string; rw?: string }
  brand: string
  /** Demo value in the manufacturer's format; replace with licensed catalogue data. Never translated. */
  oemNumber: string
  altNumbers: string[]
  barcode?: string
  description: LocalizedText
  condition: PartCondition
  origin: PartOrigin
  authenticity: Authenticity
  /** ISO 3166-1 alpha-2 */
  countryOfManufacture: string
  warrantyMonths: number
  returnPolicy: ReturnPolicy
  wearNotes?: LocalizedText
  price: Money
  wholesalePrice?: Money
  minOrderQty: number
  quantity: number
  sku: string
  /** Older than the stale-stock threshold → "Confirm availability with seller". */
  stockUpdatedAt: ISODateTime
  discountPct?: number
  bulkAvailable: boolean
  media: Media[]
  pickupLocationId: ID
  delivery: { available: boolean; fee?: Money; etaHours?: number }
  universalFit: boolean
  fitments: Fitment[]
  status: ListingStatus
  statusHistory: StatusChange[]
  moderation?: ModerationNote
  featuredUntil?: ISODateTime
  views: number
  contactTaps: number
  createdAt: ISODateTime
  publishedAt?: ISODateTime
  updatedAt: ISODateTime
  expiresAt?: ISODateTime
}

export type AnyListing =
  | { listingType: 'car'; listing: CarListing }
  | { listingType: 'part'; listing: PartListing }

export interface ListingRef {
  listingType: ListingType
  listingId: ID
}
