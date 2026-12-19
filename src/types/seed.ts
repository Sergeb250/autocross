import type {
  AdminSettings,
  AuditLog,
  DailyStat,
  Enquiry,
  Favorite,
  ImageCredit,
  Notification,
  Promotion,
  RecentlyViewed,
  Report,
  Review,
  SavedSearch,
  VerificationCase,
} from './activity'
import type { CarListing, PartCatalogEntry, PartCategory, PartListing } from './listing'
import type { Location } from './location'
import type { Business, BusinessMember, User } from './user'
import type { VehicleMake, VehicleModel, VehicleVariant } from './vehicle'

/**
 * The whole deterministic demo dataset (seeded PRNG, DEMO_NOW).
 * Built by src/mocks; read ONLY by src/services, which merges it with the persisted overlay.
 */
export interface SeedDb {
  locations: Location[]
  makes: VehicleMake[]
  models: VehicleModel[]
  variants: VehicleVariant[]
  users: User[]
  businesses: Business[]
  members: BusinessMember[]
  partCategories: PartCategory[]
  partCatalog: PartCatalogEntry[]
  cars: CarListing[]
  parts: PartListing[]
  enquiries: Enquiry[]
  reports: Report[]
  verificationCases: VerificationCase[]
  reviews: Review[]
  promotions: Promotion[]
  savedSearches: SavedSearch[]
  notifications: Notification[]
  auditLogs: AuditLog[]
  dailyStats: DailyStat[]
  favorites: Favorite[]
  recentlyViewed: RecentlyViewed[]
  settings: AdminSettings
  imageCredits: ImageCredit[]
}

/** Demo accounts used by "View as". Ids are stable across the seed. */
export interface DemoAccounts {
  buyer: string
  individual_seller: string
  dealer: string
  parts_shop: string
  moderator: string
  admin: string
  owner: string
}
