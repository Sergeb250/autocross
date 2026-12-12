import type { TKey } from '@/lib/i18n'
import type { StockState, StockTone } from '@/lib/stock'
import type {
  Business,
  BusinessMemberRole,
  BusinessType,
  CarListing,
  ContactChannel,
  Enquiry,
  FitmentSource,
  Fuel,
  ID,
  ISODateTime,
  ListingType,
  LocalizedText,
  Location,
  Money,
  Notification,
  OpeningHours,
  PartListing,
  Review,
  Role,
  SavedSearch,
  User,
  UserPreferences,
  VehicleModel,
  Verification,
  Weekday,
} from '@/types'

/**
 * Response shapes of the mock API (src/services). This is what screens receive. Public views never
 * carry statusHistory, moderation notes or a business TIN; vinPrivate and plateNumberPrivate are
 * present on a CarView only for the owner, their business team, moderators and admins.
 * See docs/SERVICES.md.
 */

/** Make, model generation and variant of a car, as labels. */
export interface VehicleRef {
  make: { id: ID; name: string; slug: string }
  model: { id: ID; name: string; slug: string; generation: string }
  variant: { id: ID; trim: string; engineCode?: string }
}

/**
 * Public seller card data (cards, detail pages, strips). Phone numbers are NOT included: they are
 * released by enquiries.create, which records the contact tap.
 */
export interface SellerSummary {
  /** business sellers (dealer, parts shop, wholesaler) or private individuals */
  kind: 'business' | 'individual'
  /** business id, or the user id of an individual seller */
  id: ID
  /** /sellers/:slug */
  slug: string
  name: string
  businessType?: BusinessType
  /** two letters for the logo circle */
  monogram: string
  verified: boolean
  /** status and exactly what was checked; render the scope with i18n */
  verification: Verification
  /** omitted means "Not rated" */
  rating?: { avg: number; count: number }
  locationId: ID
  /** "Kicukiro" */
  district?: string
  /** channels the seller made public */
  publicChannels: ContactChannel[]
  joinedAt: ISODateTime
}

/** A car as the public sees it. */
export type PublicCarListing = Omit<
  CarListing,
  'vinPrivate' | 'plateNumberPrivate' | 'statusHistory' | 'moderation'
>

/** Car card and detail data: the public listing plus labels, location and seller. */
export interface CarView extends PublicCarListing {
  /** featuredUntil lies in the future */
  featured: boolean
  vehicle: VehicleRef
  location: Location
  seller: SellerSummary
  /** the seller gave a VIN / plate number (public screens show "Hidden for privacy") */
  vinProvided: boolean
  plateProvided: boolean
  /** only for the owner, members of the listing's business, moderators and admins */
  vinPrivate?: string
  /** only for the owner, members of the listing's business, moderators and admins */
  plateNumberPrivate?: string
}

/** What a FitBadge renders: t('fitment.fitsWithSource', { vehicle: fit.vehicleLabel, source: t(fit.sourceKey) }). */
export interface PartFit {
  /** "RAV4 2019", or "RAV4 2.5 2019" when an engine was chosen */
  vehicleLabel: string
  source: FitmentSource
  /** dictionary key of the source label, e.g. "enums.fitmentSource.seller_provided" */
  sourceKey: TKey
  /** the buyer chose this exact engine (variant) */
  exactVariant: boolean
  yearFrom: number
  yearTo: number
  notes?: string
}

/** Stock label (see lib/stock): t(stock.labelKey, { count: stock.count }). */
export interface PartStock {
  state: StockState
  labelKey: TKey
  count: number
  tone: StockTone
  /** stock data older than the stale-stock threshold ("Confirm availability with seller") */
  stale: boolean
  updatedAt: ISODateTime
}

export type PublicPartListing = Omit<PartListing, 'statusHistory' | 'moderation'>

export interface CategoryRef {
  id: ID
  slug: string
  name: { en: string; rw: string }
}

/** Part card and detail data. */
export interface PartView extends PublicPartListing {
  featured: boolean
  category: CategoryRef
  subcategory?: CategoryRef
  /** pickup location */
  location: Location
  seller: SellerSummary
  stock: PartStock
  /** price after discountPct, when a discount is set */
  discountedPrice?: Money
  /**
   * Set only when the request named a complete vehicle (model + year) and a fitment RECORD
   * matches. Universal-fit parts never get a fit; check `universalFit` instead.
   */
  fit?: PartFit
}

/** One row of the fitment table on /parts/:slug. */
export interface PartFitmentRow {
  variantId: ID
  make: { id: ID; name: string; slug: string }
  model: { id: ID; name: string; slug: string; generation: string }
  variant: { id: ID; trim: string; engineCode?: string; engineCc: number | null; fuel: Fuel }
  yearFrom: number
  yearTo: number
  /** "2019–2023" (or "2019") */
  years: string
  /** "RAV4 2.5" */
  vehicleLabel: string
  notes?: string
  source: FitmentSource
  /** t(row.sourceKey), e.g. "Seller-provided" */
  sourceKey: TKey
}

export type ListingView =
  | { listingType: 'car'; listing: CarView }
  | { listingType: 'part'; listing: PartView }

/** Public seller profile for /sellers/:slug. */
export interface SellerProfile extends SellerSummary {
  description: LocalizedText
  /** business street address; individual sellers show their district only */
  address?: string
  location: Location
  /** empty for individual sellers */
  hours: OpeningHours[]
  /** Kigali time (demo clock); always false for individual sellers */
  openNow: boolean
  /** today's hours in Kigali, or null when closed today */
  today: { open: string; close: string } | null
  /** next opening when closed now */
  nextOpen: { day: Weekday; open: string } | null
  activeCars: number
  activeParts: number
  /** published reviews, newest first (businesses only) */
  reviews: Review[]
}

/** Verified sellers strip on Home. */
export interface SellerStripItem extends SellerSummary {
  activeCars: number
  activeParts: number
}

/** Make with its published-car count (Home "Browse by make", selectors). */
export interface MakeOption {
  id: ID
  name: string
  slug: string
  /** published cars */
  count: number
}

/** Model generation with its published-car count. */
export interface ModelOption extends VehicleModel {
  /** "RAV4 (XA50, 2018–)" */
  label: string
  /** published cars of this generation */
  count: number
}

export interface DistrictOption {
  slug: string
  name: string
  province: Location['province']
  /** published cars in the district */
  cars: number
  /** published parts picked up in the district */
  parts: number
}

/** Contact details released by enquiries.create: only the seller's PUBLIC channels. */
export interface SellerContact {
  name: string
  /** E.164; present when calls are public */
  phone?: string
  /** E.164; present when WhatsApp is public */
  whatsapp?: string
  channels: ContactChannel[]
}

export interface EnquiryView extends Enquiry {
  /** null when the listing is no longer visible */
  listing: ListingView | null
}

export interface SavedSearchView extends SavedSearch {
  /** published listings matching the query that were published after lastViewedAt */
  newMatchCount: number
  /** all published listings matching the query */
  totalCount: number
  /** "/cars?make=toyota&model=rav4" */
  href: string
}

export interface NotificationView extends Notification {
  read: boolean
}

export interface NotificationsResult {
  /** newest first */
  items: NotificationView[]
  unreadCount: number
}

export interface FavoriteView {
  listingType: ListingType
  listingId: ID
  createdAt: ISODateTime
  listing: ListingView
}

export interface RecentlyViewedView {
  listingType: ListingType
  listingId: ID
  viewedAt: ISODateTime
  listing: ListingView
}

export interface MyMembership {
  businessId: ID
  businessName: string
  businessSlug: string
  businessType: BusinessType
  role: BusinessMemberRole
}

/** The signed-in user's own record (phone and email included), memberships and preferences. */
export interface CurrentUser {
  user: User
  memberships: MyMembership[]
  preferences: UserPreferences
}

export interface SessionInfo {
  role: Role
  userId: ID | null
  /** null for visitors */
  current: CurrentUser | null
}

/** Admin settings the public UI needs. */
export interface PublicSettings {
  listingExpiryDays: number
  staleStockDays: number
  fxRwfPerUsd: number
  termsVersion: string
}

export type PublicBusiness = Omit<Business, 'tin'>
