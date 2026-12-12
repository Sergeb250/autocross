import type { ID, ISODateTime, ListingType } from './common'

/** Which notifications a signed-in user wants (account settings). In-app notifications are always on. */
export interface NotificationPreferences {
  /** new matches for saved searches with alerts on */
  savedSearchAlerts: boolean
  /** approvals, changes requested, rejections and expiry of the user's listings */
  listingUpdates: boolean
  /** new enquiries on the user's listings (sellers) */
  enquiries: boolean
  /** product news and selling tips */
  tips: boolean
  /** delivery channels besides in-app */
  sms: boolean
  email: boolean
}

/** Per-user account preferences kept in the demo overlay. */
export interface UserPreferences {
  notifications: NotificationPreferences
  /** sellers whose listings and messages the user does not want to see (business or user ids) */
  blockedSellerIds: ID[]
  /** set when the user asked for their account to be deleted */
  deletionRequestedAt?: ISODateTime
  /** support reference given for the deletion request, e.g. "DEL-4K7Q2M" */
  deletionReference?: string
}

/** A vehicle saved to the /parts garage ("Your vehicle"). */
export interface GarageVehicle {
  id: ID
  makeId: ID
  /** VehicleModel id (generation) */
  modelId: ID
  year: number
  /** VehicleVariant id (engine), when chosen */
  variantId?: ID
  addedAt: ISODateTime
}

export interface GarageState {
  vehicles: GarageVehicle[]
  /** the vehicle /parts filters by, or null */
  activeId: ID | null
}

/**
 * Autosaved sell-wizard state ("Draft saved 12:04"). `values` holds the wizard's form values as
 * JSON; its shape belongs to the sell wizard. Resumed from the seller dashboard.
 */
export interface ListingDraft {
  id: ID
  listingType: ListingType
  ownerUserId: ID
  /** set when the draft edits an existing listing */
  listingId?: ID
  /** wizard step index */
  step: number
  values: Record<string, unknown>
  createdAt: ISODateTime
  updatedAt: ISODateTime
}
