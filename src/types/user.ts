import type {
  ContactChannel,
  ID,
  ISODateTime,
  Locale,
  LocalizedText,
  OpeningHours,
  Role,
} from './common'

export type AccountStatus = 'active' | 'suspended'
export type SignInMethod = 'phone_otp' | 'email_password'
export type RecoveryMethod = 'phone' | 'email'

export type VerificationStatus = 'verified' | 'pending' | 'unverified' | 'rejected'

/**
 * What exactly was checked. Rendered through i18n, e.g.
 * "Business registration checked with RDB on 14 Nov 2026. Vehicles and parts are not inspected by AUTOCROSS."
 * Verification never implies that a vehicle or part was inspected.
 */
export type VerificationScopeKind =
  | 'business_registration' // RDB registration certificate checked
  | 'business_registration_premises' // RDB registration + premises visit
  | 'identity' // national ID checked (individual sellers)

export interface Verification {
  status: VerificationStatus
  scope?: {
    kind: VerificationScopeKind
    checkedAt: ISODateTime
  }
  verifiedAt?: ISODateTime
}

export interface User {
  id: ID
  name: string
  /** E.164, e.g. "+250788123456" */
  phone: string
  email?: string
  role: Role
  preferredLanguage: Locale
  locationId: ID
  createdAt: ISODateTime
  status: AccountStatus
  signInMethod: SignInMethod
  recoveryMethod: RecoveryMethod
  /** Individual sellers can be identity-verified. */
  verification?: Verification
  /** Public channels for individual sellers. */
  publicChannels?: ContactChannel[]
  whatsapp?: string
}

export type BusinessType = 'dealer' | 'parts_shop' | 'wholesaler'

export interface Business {
  id: ID
  slug: string
  ownerUserId: ID
  name: string
  type: BusinessType
  /** Two letters shown in the logo circle, e.g. "KA" */
  monogram: string
  description: LocalizedText
  /** E.164 */
  phone: string
  /** E.164 */
  whatsapp: string
  /** Sellers choose which channels are public. */
  publicChannels: ContactChannel[]
  /** Street-level address, e.g. "KG 11 Ave, near Kacyiru roundabout" */
  address: string
  locationId: ID
  /** Days missing from the list are closed. */
  hours: OpeningHours[]
  /** Rwanda Revenue Authority TIN, 9 digits. Private to owner and staff. */
  tin?: string
  verification: Verification
  /** Omitted means "Not rated". */
  rating?: { avg: number; count: number }
  joinedAt: ISODateTime
  status: AccountStatus
}

export type BusinessMemberRole = 'owner' | 'manager' | 'staff'

export interface BusinessMember {
  businessId: ID
  userId: ID
  role: BusinessMemberRole
  status: 'active' | 'invited'
  /** set for invitations to people without an account yet */
  invitedPhone?: string
  joinedAt: ISODateTime
}
