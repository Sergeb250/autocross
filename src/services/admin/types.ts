import type { PluralCategory } from '@/lib/i18n/types'
import type {
  AccountStatus,
  AuditLog,
  Business,
  BusinessMemberRole,
  BusinessType,
  ID,
  ISODate,
  ISODateTime,
  ListingStatus,
  ListingType,
  Locale,
  Media,
  MediaKind,
  ModerationNote,
  Money,
  PartCatalogEntry,
  PartCategory,
  Promotion,
  Report,
  Review,
  Role,
  StatusChange,
  User,
  VehicleMake,
  VehicleModel,
  VehicleVariant,
  Verification,
  VerificationCase,
} from '@/types'
import type { CarView, PartView, SellerSummary } from '../types'

/**
 * Response shapes of the admin and moderation services (src/services/admin). Staff responses may
 * carry private fields (VIN, plate number, phone numbers, TIN, status history); they are only
 * returned to moderators and admins.
 */

/** A person named in an admin row. `name` is '' when the user no longer exists. */
export interface PersonRef {
  id: ID
  name: string
}

/** A listing as it appears in admin tables (queue, reports, promotions). */
export interface AdminListingSummary {
  listingType: ListingType
  listingId: ID
  /** "AX-1042" / "PX-2210" */
  ref: string
  slug: string
  /** "Toyota RAV4 2.5 GX 2019" for cars, the English part name for parts */
  title: string
  /** part name in both languages (parts only) */
  partName?: { en: string; rw?: string }
  status: ListingStatus
  price: Money
  /** first photo */
  thumbnail?: Media
  seller: SellerSummary
  sellerUserId: ID
  businessId?: ID
  /** featuredUntil lies in the future */
  featured: boolean
  featuredUntil?: ISODateTime
  createdAt: ISODateTime
  updatedAt: ISODateTime
  publishedAt?: ISODateTime
  /** public detail page, e.g. "/cars/toyota-rav4-2019-ax-1042" */
  href: string
}

// ---- dashboard -------------------------------------------------------------------------------

export interface AdminTrendPoint {
  /** Kigali calendar day */
  date: ISODate
  /** listings first published that day */
  published: number
  /** Call / WhatsApp / Show contacts taps that day (daily stats) */
  contactTaps: number
  views: number
}

export interface AdminDashboard {
  /** submitted cars and parts waiting for a decision */
  pendingReview: number
  /** reports that are open or being reviewed */
  openReports: number
  /** verification cases waiting for a decision (status pending) */
  pendingVerification: number
  /** listings first published in the last 7 days */
  publishedLast7Days: number
  /** sellers (businesses and individual sellers) with at least one published listing */
  activeSellers: number
  /** featured-placement requests waiting for a decision */
  pendingPromotions: number
  /** business reviews waiting for moderation */
  pendingReviews: number
  /** the last 30 Kigali days, oldest first */
  trend: AdminTrendPoint[]
}

// ---- review queue ----------------------------------------------------------------------------

/** Return / reject presets. The UI phrases them through i18n (the service returns keys only). */
export const MODERATION_PRESET_KEYS = [
  'plate_mismatch',
  'photos_unclear',
  'price_implausible',
  'missing_details',
  'wrong_category',
  'duplicate',
] as const
export type ModerationPresetKey = (typeof MODERATION_PRESET_KEYS)[number]

export type ModerationDecision = 'approve' | 'return' | 'reject'

export interface ModerationPreset {
  key: ModerationPresetKey
  /** the decisions the preset is offered for */
  decisions: Exclude<ModerationDecision, 'approve'>[]
}

/** What a moderator should know about the seller behind a submission. */
export interface SellerHistory {
  /** listings of this seller (business, or individual seller) that are live now */
  publishedCount: number
  /** listings of this seller that were ever approved */
  everPublishedCount: number
  /** earlier submissions that were rejected */
  rejectedCount: number
  /** earlier submissions that were returned for changes */
  changesRequestedCount: number
  /** business joined date, or the individual seller's account creation */
  accountCreatedAt: ISODateTime
  /** whole days since accountCreatedAt (demo clock) */
  accountAgeDays: number
  /** no listing of this seller was ever approved */
  isNewSeller: boolean
}

export interface ReviewQueueItem extends AdminListingSummary {
  /** when the listing entered review (last change to `submitted`) */
  submittedAt: ISODateTime
  /** submitted again after changes were requested */
  resubmission: boolean
  /** the user who submitted it */
  submittedBy: PersonRef
  sellerHistory: SellerHistory
  /** the signed-in staff member owns this listing (or belongs to its business): no decision */
  ownListing: boolean
}

export type ChecklistKey =
  | 'photos_match'
  | 'price_plausible'
  /** cars */
  | 'plate_present'
  /** parts: OEM number present and shown in a part-number photo */
  | 'part_number_present'
  | 'contact_valid'

/** A computed suggestion; the moderator still checks every item. */
export type ChecklistState = 'ok' | 'warning' | 'problem' | 'unknown'

/** Machine-readable hints, phrased by the UI through i18n. */
export type ChecklistHint =
  | { code: 'photo_count'; count: number; min: number; max: number }
  | { code: 'missing_photo_kinds'; kinds: MediaKind[] }
  | {
      code: 'price_vs_median'
      /** the listing price in RWF (compared through the demo exchange rate) */
      price: Money
      /** median of the comparable published listings, in RWF */
      median: Money
      /** price / median, two decimals */
      ratio: number
      /** number of comparable listings */
      sample: number
      /** generation: same model generation; model: every generation of the nameplate; part_number: same OEM number */
      basis: 'generation' | 'model' | 'part_number'
    }
  | { code: 'no_comparables' }
  | { code: 'plate_missing' }
  | { code: 'plate_format'; plate: string }
  /** the plate is present and well-formed: compare it with the photos */
  | { code: 'compare_plate_with_photos'; plate: string }
  | { code: 'vin_missing' }
  | { code: 'vin_format'; vin: string }
  | {
      code: 'duplicate_listing'
      listingType: ListingType
      listingId: ID
      ref: string
      field: 'plate' | 'vin'
    }
  | { code: 'oem_missing' }
  | { code: 'part_number_photo_missing' }
  | { code: 'no_public_channel' }
  | { code: 'phone_invalid'; phone: string }
  | { code: 'whatsapp_invalid'; phone: string }
  | { code: 'seller_suspended' }

export interface ChecklistItem {
  key: ChecklistKey
  state: ChecklistState
  hints: ChecklistHint[]
}

/** A status change with the actor's name (null for the system). */
export interface StatusHistoryEntry extends StatusChange {
  by: PersonRef | null
}

/** Car view for staff: VIN, plate number, status history and moderator note included. */
export type StaffCarView = CarView & { statusHistory: StatusChange[]; moderation?: ModerationNote }
/** Part view for staff: status history and moderator note included. */
export type StaffPartView = PartView & {
  statusHistory: StatusChange[]
  moderation?: ModerationNote
}

/** Contact details of the seller as staff see them (all numbers, public or not). */
export interface StaffSellerContact {
  name: string
  phone: string
  whatsapp?: string
  /** channels the seller made public */
  channels: ('call' | 'whatsapp')[]
}

interface ReviewDetailBase {
  summary: AdminListingSummary
  submittedAt: ISODateTime
  submittedBy: PersonRef
  sellerHistory: SellerHistory
  contact: StaffSellerContact
  checklist: ChecklistItem[]
  /** oldest first */
  history: StatusHistoryEntry[]
  /** false when the listing is not submitted or belongs to the signed-in staff member */
  canDecide: boolean
  blockedReason?: 'self_approval' | 'not_submitted'
}

export type ReviewDetail = ReviewDetailBase &
  ({ listingType: 'car'; listing: StaffCarView } | { listingType: 'part'; listing: StaffPartView })

// ---- reports ---------------------------------------------------------------------------------

export interface AdminReportRow extends Report {
  /** null when the listing no longer exists */
  listing: AdminListingSummary | null
  /** null for reports without a reporter */
  reporter: PersonRef | null
  /** open or reviewing reports on the same listing, this one included */
  openReportsOnListing: number
  resolvedBy?: PersonRef
}

// ---- verification ----------------------------------------------------------------------------

export interface VerificationSubject {
  kind: 'business' | 'user'
  id: ID
  name: string
  businessType?: BusinessType
  /** the business owner, or the user being verified */
  owner: PersonRef
  phone: string
  locationId: ID
  district?: string
  verification: Verification
  /** business joined date or user account creation */
  joinedAt: ISODateTime
  status: AccountStatus
  /** published listings */
  activeListings: number
  /** business TIN (staff only) */
  tin?: string
}

export interface AdminVerificationRow extends VerificationCase {
  subject: VerificationSubject
  reviewer?: PersonRef
}

/** A simulated short-lived signed link to a private verification document. */
export interface SignedDocumentLink {
  /** "/signed/<caseId>/<fileName>?expires=<epoch seconds>" */
  url: string
  /** 5 minutes after it was issued */
  expiresAt: ISODateTime
  label: string
  fileName: string
}

export type VerificationDecision = 'approve' | 'reject' | 'more_info'

// ---- users and businesses --------------------------------------------------------------------

export interface AdminUserRow extends User {
  memberships: {
    businessId: ID
    businessName: string
    role: BusinessMemberRole
    status: 'active' | 'invited'
  }[]
  /** listings the user created (as seller) */
  listings: { published: number; total: number }
  /** the signed-in staff member */
  isSelf: boolean
  /** suspend / reinstate is allowed for the signed-in staff member */
  canSuspend: boolean
}

export interface AdminBusinessRow extends Business {
  owner: PersonRef
  listings: { cars: number; parts: number; published: number; pending: number }
  /** active members */
  members: number
  /** suspend / reinstate is allowed for the signed-in staff member */
  canSuspend: boolean
}

// ---- catalogue -------------------------------------------------------------------------------

export interface AdminMakeRow extends VehicleMake {
  models: number
  publishedCars: number
}

export interface AdminModelRow extends VehicleModel {
  /** "RAV4 (XA50, 2018–)" */
  label: string
  variants: number
  publishedCars: number
}

export interface AdminVariantRow extends VehicleVariant {
  publishedCars: number
}

export interface AdminPartCategoryRow extends PartCategory {
  /** 0 for top-level categories, 1 for subcategories */
  depth: 0 | 1
  children: number
  /** published parts in the category (or subcategory) */
  publishedParts: number
}

export interface AdminPartCatalogRow extends PartCatalogEntry {
  /** part listings linked to the entry or carrying the same brand and OEM number */
  listings: number
}

// ---- promotions ------------------------------------------------------------------------------

export interface AdminPromotionRow extends Promotion {
  listing: AdminListingSummary | null
  requestedBy: PersonRef
  decidedBy?: PersonRef
}

// ---- localization ----------------------------------------------------------------------------

export interface TranslationRow {
  /** override key: the dotted path, plus "#<category>" for a plural form ("common.results#other") */
  key: string
  /** dotted dictionary path */
  path: string
  /** plural form, for plural entries */
  plural?: PluralCategory
  /** first path segment for namespaced keys ("shell", "admin", …), "core" otherwise */
  namespace: string
  en: string
  rw: string
  /** admin edits per locale (absent when none) */
  override: Partial<Record<Locale, string>>
  /** the Kinyarwanda text carries a TODO(native-review) marker (src/lib/i18n/needs-review.ts) */
  needsReview: boolean
}

// ---- audit log -------------------------------------------------------------------------------

export type AuditActor = { kind: 'system' } | { kind: 'user'; id: ID; name: string; role?: Role }

export interface AdminAuditRow extends AuditLog {
  actor: AuditActor
  /** human label of the target: listing title and ref, user or business name, translation key, … */
  targetLabel: string
}

// ---- reviews ---------------------------------------------------------------------------------

export interface AdminReviewRow extends Review {
  business: { id: ID; name: string; slug: string }
}
