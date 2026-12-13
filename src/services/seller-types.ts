import type {
  ApiErrorCode,
  BusinessMemberRole,
  BusinessType,
  ContactChannel,
  ID,
  ISODate,
  ISODateTime,
  ListingStatus,
  ListingType,
  Media,
  ModerationNote,
  Money,
  Promotion,
  StatusChange,
  Verification,
  VerificationCase,
  VerificationStatus,
} from '@/types'
import type { CarView, EnquiryView, PartView, PublicBusiness, SessionInfo } from './types'

/**
 * Response shapes of the account, selling and seller-dashboard services (auth, me, listings,
 * uploads, dashboard, business, enquiries). Everything here is private to the signed-in user or
 * their business team; none of it is used on public screens.
 */

// ---- auth ------------------------------------------------------------------------------------

/** Session after a login or registration; `created` is true when a new account was made. */
export interface AuthResult extends SessionInfo {
  created: boolean
}

/** What requestOtp returns. The demo accepts DEMO_OTP for every number (shown under the field). */
export interface OtpChallenge {
  /** E.164 */
  phone: string
  /** the code stays valid this long (simulated) */
  expiresInSec: number
  /** "Resend code" is offered after this many seconds */
  resendAfterSec: number
  /** demo mode only: the code to show under the field */
  demoCode: string
}

/** First-run gate acceptance (also stored in the app store). */
export interface TermsAcceptanceResult {
  phone: string
  version: string
  acceptedAt: ISODateTime
}

export interface RecoveryRequest {
  /** support reference, e.g. "REC-4K7Q2M" */
  reference: string
  /** where the recovery message goes (shown as "We sent a link to your phone/e-mail") */
  channel: 'phone' | 'email'
}

export interface DeletionRequest {
  /** support reference, e.g. "DEL-4K7Q2M" */
  reference: string
  requestedAt: ISODateTime
}

// ---- seller listings -------------------------------------------------------------------------

/** Owner-only fields added to the public view in the seller's inventory and editor. */
export interface SellerListingExtras {
  statusHistory: StatusChange[]
  /** latest moderator decision (changes requested, rejected, taken down) */
  moderation?: ModerationNote
  /** statuses the actor may move this listing to right now (row actions) */
  allowedStatuses: ListingStatus[]
  /** published and expiring within the renewal window, or expired */
  renewable: boolean
  /** an autosaved wizard draft that edits this listing, when there is one */
  draftId?: ID
}

/** A car as its owner sees it: CarView (incl. vinPrivate/plateNumberPrivate) plus history. */
export interface SellerCarView extends CarView, SellerListingExtras {}

/** A part as its owner sees it. */
export interface SellerPartView extends PartView, SellerListingExtras {}

export type SellerListingOf<T extends ListingType> = T extends 'car'
  ? SellerCarView
  : SellerPartView

export type SellerListingView =
  { listingType: 'car'; listing: SellerCarView } | { listingType: 'part'; listing: SellerPartView }

/** One row of bulkChangeStatus. */
export type BulkStatusResult =
  | { listingType: ListingType; listingId: ID; ok: true; status: ListingStatus }
  | {
      listingType: ListingType
      listingId: ID
      ok: false
      code: ApiErrorCode
      /** machine-readable reason, e.g. 'invalid_transition', 'not_owner' */
      reason?: string
      message: string
    }

// ---- uploads ---------------------------------------------------------------------------------

/** Inline photo errors: t(`sell.photoErrors.${code}`) or similar. */
export type PhotoErrorCode = 'unsupported_type' | 'too_large' | 'empty'

export type PhotoValidation = { ok: true } | { ok: false; code: PhotoErrorCode }

// ---- dashboard -------------------------------------------------------------------------------

/** A business the seller belongs to (dashboard business switcher). */
export interface SellerBusiness {
  id: ID
  name: string
  slug: string
  type: BusinessType
  monogram: string
  role: BusinessMemberRole
  verification: Verification
  publicChannels: ContactChannel[]
}

/** A KPI over the last 30 days compared with the 30 days before. */
export interface Kpi {
  value: number
  previous: number
  /** value - previous */
  delta: number
  /** (value - previous) / previous, e.g. 0.125 = +12.5%; null when previous is 0 and value is not */
  change: number | null
}

export interface SeriesPoint {
  /** Kigali calendar day */
  date: ISODate
  views: number
  contactTaps: number
}

interface AttentionBase {
  listingType: ListingType
  listingId: ID
  ref: string
  slug: string
  /** "Toyota RAV4 2.5 XLE 2019" / part name */
  title: string
  thumbnail?: Media
}

/** "Needs attention" on the seller overview. */
export type NeedsAttentionItem =
  | (AttentionBase & {
      kind: 'changes_requested'
      /** the moderator's reason */
      reason: string
      presetKey?: string
      at: ISODateTime
    })
  | (AttentionBase & { kind: 'expiring'; expiresAt: ISODateTime; daysLeft: number })
  | (AttentionBase & { kind: 'expired'; expiresAt?: ISODateTime })
  | (AttentionBase & { kind: 'low_stock'; quantity: number })
  | (AttentionBase & { kind: 'stale_stock'; stockUpdatedAt: ISODateTime })

export interface SellerKpis {
  /** published listings now vs. 30 days ago */
  activeListings: Kpi
  /** listings waiting for review now vs. 30 days ago */
  pendingReview: Kpi
  views30d: Kpi
  contactTaps30d: Kpi
}

export interface SellerOverview {
  /** the business the overview is for; null = all the seller's listings */
  businessId: ID | null
  kpis: SellerKpis
  /** 30 Kigali days, oldest first */
  series: SeriesPoint[]
  needsAttention: NeedsAttentionItem[]
  /** 5 newest */
  latestEnquiries: SellerEnquiryView[]
}

export interface PerformanceRow {
  listingType: ListingType
  listingId: ID
  ref: string
  slug: string
  title: string
  status: ListingStatus
  price: Money
  thumbnail?: Media
  views30d: number
  contactTaps30d: number
  /** contactTaps30d / views30d (0.042 = 4.2%); null without views */
  tapRate: number | null
  /** lifetime counters */
  views: number
  contactTaps: number
  /** 30 Kigali days, oldest first */
  series: SeriesPoint[]
  featured: boolean
  /** latest requested or active promotion */
  promotion: Promotion | null
  /** published, and no promotion requested or running */
  canRequestPromotion: boolean
}

export interface SellerPerformance {
  businessId: ID | null
  /** most viewed (30 days) first */
  rows: PerformanceRow[]
  /** all rows together, 30 Kigali days, oldest first */
  series: SeriesPoint[]
  totals: { views30d: number; contactTaps30d: number; tapRate: number | null }
}

/** An enquiry as the seller sees it. A WhatsApp tap shows contact intent, not a completed sale. */
export interface SellerEnquiryView extends EnquiryView {
  /** the buyer's display name, or null for visitors ("Visitor") */
  buyerName: string | null
  listingTitle: string
  listingRef: string
}

/** An enquiry in the buyer's history. `listing` is null when it is no longer visible. */
export interface BuyerEnquiryView extends EnquiryView {
  sellerName: string
  listingTitle: string
  listingRef: string
}

// ---- business --------------------------------------------------------------------------------

/** Business profile for its team: the TIN is present for members and staff only. */
export interface BusinessView extends PublicBusiness {
  tin?: string
  /** the actor's role in the business, null when not a member */
  myRole: BusinessMemberRole | null
  /** owner or manager: may edit the profile and the team */
  canManage: boolean
}

export interface TeamMember {
  businessId: ID
  userId: ID
  /** null for an invitation to a phone without an account */
  name: string | null
  /** E.164; the invited phone for invitations */
  phone: string
  role: BusinessMemberRole
  status: 'active' | 'invited'
  joinedAt: ISODateTime
  isYou: boolean
}

export interface VerificationOverview {
  subjectType: 'business' | 'user'
  subjectId: ID
  name: string
  /** 'pending' while a submitted case waits for review, otherwise the subject's status */
  status: VerificationStatus
  /** the public verification (status and exact scope) */
  verification: Verification
  /** latest case, newest first */
  case: VerificationCase | null
  /** documents of the latest case */
  documents: VerificationCase['documents']
  /** the actor may submit documents now (owner/manager or the individual seller, nothing pending) */
  canSubmit: boolean
}
