import type { ID, ISODate, ISODateTime, ListingType } from './common'

export type EnquiryChannel = 'call' | 'whatsapp' | 'show_contacts'
export type EnquiryStatus = 'new' | 'contacted' | 'closed'

/** A recorded contact tap. A WhatsApp tap shows contact intent, not a completed sale. */
export interface Enquiry {
  id: ID
  listingType: ListingType
  listingId: ID
  sellerUserId: ID
  businessId?: ID
  /** null/undefined for visitors */
  buyerUserId?: ID
  /** anonymous device id for visitors, used to merge repeats */
  visitorId?: string
  channel: EnquiryChannel
  status: EnquiryStatus
  /** repeat taps on the same channel within 10 minutes are merged into one enquiry */
  tapCount: number
  createdAt: ISODateTime
  lastTapAt: ISODateTime
}

export const REPORT_REASONS = [
  'scam_or_fraud',
  'already_sold',
  'wrong_price',
  'wrong_details',
  'photos_not_real',
  'stolen_vehicle',
  'counterfeit_part',
  'duplicate',
  'offensive',
  'other',
] as const
export type ReportReason = (typeof REPORT_REASONS)[number]
export type ReportStatus = 'open' | 'reviewing' | 'actioned' | 'dismissed'
export type ReportAction = 'dismissed' | 'taken_down' | 'seller_warned'

export interface Report {
  id: ID
  listingType: ListingType
  listingId: ID
  reporterUserId?: ID
  reason: ReportReason
  note: string
  status: ReportStatus
  createdAt: ISODateTime
  resolution?: { action: ReportAction; byUserId: ID; at: ISODateTime; note?: string }
}

export type VerificationCaseStatus = 'pending' | 'approved' | 'rejected' | 'more_info'

export interface VerificationCase {
  id: ID
  subjectType: 'business' | 'user'
  subjectId: ID
  /** Private documents; opened only through a short-lived (simulated 5-minute) signed link. */
  documents: { label: string; fileName: string }[]
  status: VerificationCaseStatus
  reviewerId?: ID
  decisionNote?: string
  createdAt: ISODateTime
  decidedAt?: ISODateTime
}

export type ReviewStatus = 'pending' | 'published' | 'hidden'

export interface Review {
  id: ID
  businessId: ID
  reviewerName: string
  /** 1–5 */
  rating: number
  comment: string
  status: ReviewStatus
  createdAt: ISODateTime
}

export type PromotionStatus = 'requested' | 'active' | 'ended' | 'declined'

export interface Promotion {
  id: ID
  listingType: ListingType
  listingId: ID
  requestedByUserId: ID
  startsAt: ISODateTime
  endsAt: ISODateTime
  status: PromotionStatus
  createdAt: ISODateTime
  decidedByUserId?: ID
  decidedAt?: ISODateTime
}

export interface SavedSearch {
  id: ID
  userId: ID
  category: ListingType
  label: string
  /** URL search params of the results page, e.g. "make=toyota&model=rav4&ymin=2018" */
  query: string
  alertEnabled: boolean
  createdAt: ISODateTime
  /** listings published after this count as new matches */
  lastViewedAt: ISODateTime
}

export const NOTIFICATION_TYPES = [
  'saved_search_match',
  'listing_approved',
  'listing_changes_requested',
  'listing_rejected',
  'listing_expiring',
  'new_enquiry',
  'low_stock',
  'report_received',
  'report_resolved',
  'verification_submitted',
  'verification_decided',
  'promotion_requested',
  'promotion_decided',
] as const
export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

/** Rendered through i18n: notifications.<type> with payload values interpolated. */
export interface Notification {
  id: ID
  userId: ID
  type: NotificationType
  payload: Record<string, string | number>
  /** in-app link, e.g. "/dashboard/enquiries" */
  href?: string
  readAt?: ISODateTime
  createdAt: ISODateTime
}

export const AUDIT_ACTIONS = [
  'listing.submitted',
  'listing.approved',
  'listing.auto_approved',
  'listing.changes_requested',
  'listing.rejected',
  'listing.status_changed',
  'listing.taken_down',
  'listing.edited',
  'report.created',
  'report.dismissed',
  'report.seller_warned',
  'verification.approved',
  'verification.rejected',
  'verification.document_opened',
  'user.suspended',
  'user.role_changed',
  'user.reinstated',
  'business.suspended',
  'business.reinstated',
  'catalogue.created',
  'catalogue.updated',
  'promotion.approved',
  'promotion.declined',
  'localization.updated',
  'settings.updated',
  'review.published',
  'review.hidden',
  'role.viewed_as',
  // owner: staff access, permissions and sensitive settings
  'staff.invited',
  'staff.permissions_changed',
  'settings.sensitive_updated',
  // staff opened a listing's VIN and plate number
  'listing.private_viewed',
] as const
export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export type AuditTargetType =
  | 'car'
  | 'part'
  | 'report'
  | 'verification_case'
  | 'user'
  | 'business'
  | 'vehicle_make'
  | 'vehicle_model'
  | 'vehicle_variant'
  | 'part_category'
  | 'part_catalog_entry'
  | 'promotion'
  | 'translation'
  | 'settings'
  | 'review'

export interface AuditLog {
  id: ID
  actorUserId: ID | 'system'
  action: AuditAction
  targetType: AuditTargetType
  targetId: ID
  reason?: string
  createdAt: ISODateTime
  meta?: Record<string, string | number | boolean>
}

/** One row per listing per Kigali calendar day for the last 60 days (D-020). */
export interface DailyStat {
  listingType: ListingType
  listingId: ID
  date: ISODate
  views: number
  contactTaps: number
}

export interface Favorite {
  userId: ID
  listingType: ListingType
  listingId: ID
  createdAt: ISODateTime
}

export interface RecentlyViewed {
  userId: ID
  listingType: ListingType
  listingId: ID
  viewedAt: ISODateTime
}

export type ModerationMode = 'all_listings' | 'new_sellers_only'

export interface AdminSettings {
  moderationMode: ModerationMode
  listingExpiryDays: number
  staleStockDays: number
  /** demo exchange rate used only to compare and filter RWF and USD prices (owner only) */
  fxRwfPerUsd: number
  termsVersion: string
  /** lifetime of a signed link to a private verification document, in minutes (owner only) */
  documentLinkMinutes: number
  /** days between an account deletion request and the deletion (owner only) */
  deletionGraceDays: number
  /** staff must confirm a one-time code before sensitive actions (owner only) */
  staffTwoStepRequired: boolean
}

/** Settings only the platform owner may change (the rest are admin settings). */
export const SENSITIVE_SETTINGS = [
  'fxRwfPerUsd',
  'documentLinkMinutes',
  'deletionGraceDays',
  'staffTwoStepRequired',
] as const satisfies readonly (keyof AdminSettings)[]
export type SensitiveSetting = (typeof SENSITIVE_SETTINGS)[number]

export type ImageLicense = 'Public domain' | 'CC0' | 'CC BY' | 'CC BY-SA'

export interface ImageCredit {
  id: ID
  /** Wikimedia Commons "File:" title, or the local photos/ file name */
  title: string
  author: string
  /** e.g. "CC BY-SA 4.0" */
  license: string
  licenseUrl?: string
  sourceUrl: string
  /** set for cut-outs: "Derived from the original under the same licence" */
  derivedFrom?: string
  /** what the image shows, e.g. "Toyota RAV4 (XA50), front three-quarter" */
  subject: string
}
