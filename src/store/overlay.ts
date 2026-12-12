import type {
  AdminSettings,
  AuditLog,
  Business,
  BusinessMember,
  CarListing,
  Enquiry,
  Favorite,
  GarageState,
  ID,
  ISODate,
  ISODateTime,
  ListingDraft,
  ListingRef,
  ListingType,
  Notification,
  PartCatalogEntry,
  PartCategory,
  PartListing,
  Promotion,
  RecentlyViewed,
  Report,
  Review,
  SavedSearch,
  User,
  UserPreferences,
  VehicleMake,
  VehicleModel,
  VehicleVariant,
  VerificationCase,
} from '@/types'

/**
 * The data overlay: every change made in the demo, persisted to localStorage with the app store.
 * The services read the seed merged with this overlay and write only here (BRIEF §5).
 *
 * - `records`: whole records keyed by id. A record with a seed id replaces the seed record
 *   (edits, status changes, moderation and verification decisions); any other id is new
 *   (new listings, registered users, enquiries, reports, notifications, drafts, …).
 * - `lists`: per-owner lists. Once an owner's list changes, the whole list lives here and replaces
 *   that owner's seed rows (so removals need no tombstones).
 * - the rest: append-only audit entries, notification read times, an admin settings patch,
 *   account preferences, view and contact-tap counters, and the /parts garage.
 */

/** Tables of whole records keyed by id. */
export interface RecordTables {
  cars: CarListing
  parts: PartListing
  users: User
  businesses: Business
  enquiries: Enquiry
  reports: Report
  verificationCases: VerificationCase
  reviews: Review
  promotions: Promotion
  notifications: Notification
  drafts: ListingDraft
  makes: VehicleMake
  models: VehicleModel
  variants: VehicleVariant
  partCategories: PartCategory
  partCatalog: PartCatalogEntry
}
export type RecordTableName = keyof RecordTables

export const RECORD_TABLES: readonly RecordTableName[] = [
  'cars',
  'parts',
  'users',
  'businesses',
  'enquiries',
  'reports',
  'verificationCases',
  'reviews',
  'promotions',
  'notifications',
  'drafts',
  'makes',
  'models',
  'variants',
  'partCategories',
  'partCatalog',
]

/** Per-owner lists that replace the owner's seed rows once changed. */
export interface ListTables {
  /** owner: user id */
  favorites: Favorite
  /** owner: user id */
  savedSearches: SavedSearch
  /** owner: user id, or the visitor id for visitors */
  recentlyViewed: RecentlyViewed
  /** owner: business id (team invites, role changes, removals) */
  members: BusinessMember
}
export type ListTableName = keyof ListTables

export const LIST_TABLES: readonly ListTableName[] = [
  'favorites',
  'savedSearches',
  'recentlyViewed',
  'members',
]

/** Views and contact taps added in the demo, per listing and Kigali day. */
export interface StatsDelta {
  views: number
  contactTaps: number
}

export interface DataOverlay {
  records: { [K in RecordTableName]: Record<ID, RecordTables[K]> }
  lists: { [K in ListTableName]: Record<string, ListTables[K][]> }
  /** append-only, oldest first */
  auditLogs: AuditLog[]
  /** notification id → read time (seed and new notifications) */
  notificationReadAt: Record<ID, ISODateTime>
  /** admin Settings changes over the seed settings */
  settings: Partial<AdminSettings>
  /** user id → account preferences */
  preferences: Record<ID, UserPreferences>
  /** statsKey() → counters added on top of the seed daily stats */
  stats: Record<string, StatsDelta>
  /** device-level garage for /parts ("Your vehicle"), kept across role switches */
  garage: GarageState
}

export function emptyOverlay(): DataOverlay {
  const records = {} as DataOverlay['records']
  for (const table of RECORD_TABLES) (records as Record<string, unknown>)[table] = {}
  const lists = {} as DataOverlay['lists']
  for (const table of LIST_TABLES) (lists as Record<string, unknown>)[table] = {}
  return {
    records,
    lists,
    auditLogs: [],
    notificationReadAt: {},
    settings: {},
    preferences: {},
    stats: {},
    garage: { vehicles: [], activeId: null },
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Accepts anything read from storage and returns a complete overlay: known tables are kept when
 * they have the right shape, missing or malformed parts fall back to empty defaults.
 */
export function normalizeOverlay(input: unknown): DataOverlay {
  const base = emptyOverlay()
  if (!isPlainObject(input)) return base
  const records = isPlainObject(input.records) ? input.records : {}
  for (const table of RECORD_TABLES) {
    const value = records[table]
    if (isPlainObject(value)) (base.records as Record<string, unknown>)[table] = value
  }
  const lists = isPlainObject(input.lists) ? input.lists : {}
  for (const table of LIST_TABLES) {
    const value = lists[table]
    if (isPlainObject(value)) (base.lists as Record<string, unknown>)[table] = value
  }
  if (Array.isArray(input.auditLogs)) base.auditLogs = input.auditLogs as AuditLog[]
  if (isPlainObject(input.notificationReadAt)) {
    base.notificationReadAt = input.notificationReadAt as Record<ID, ISODateTime>
  }
  if (isPlainObject(input.settings)) base.settings = input.settings as Partial<AdminSettings>
  if (isPlainObject(input.preferences)) {
    base.preferences = input.preferences as Record<ID, UserPreferences>
  }
  if (isPlainObject(input.stats)) base.stats = input.stats as Record<string, StatsDelta>
  if (isPlainObject(input.garage) && Array.isArray(input.garage.vehicles)) {
    base.garage = {
      vehicles: input.garage.vehicles as GarageState['vehicles'],
      activeId: typeof input.garage.activeId === 'string' ? input.garage.activeId : null,
    }
  }
  return base
}

/** "car:car-rav4-0001:2026-12-11" */
export function statsKey(ref: ListingRef, date: ISODate): string {
  return `${ref.listingType}:${ref.listingId}:${date}`
}

export function parseStatsKey(
  key: string,
): { listingType: ListingType; listingId: ID; date: ISODate } | null {
  const first = key.indexOf(':')
  const last = key.lastIndexOf(':')
  if (first <= 0 || last <= first) return null
  const listingType = key.slice(0, first)
  if (listingType !== 'car' && listingType !== 'part') return null
  return { listingType, listingId: key.slice(first + 1, last), date: key.slice(last + 1) }
}

/**
 * Write API handed to `writeOverlay` recipes. Every call inside one recipe lands in a single
 * store update (one localStorage write).
 */
export interface OverlayWriter {
  /** the overlay as it stands inside this batch (earlier writes included) */
  readonly overlay: DataOverlay
  /** Inserts or replaces whole records by id. */
  upsert<K extends RecordTableName>(table: K, ...records: RecordTables[K][]): void
  /**
   * Removes records from the overlay by id. For a seed id this restores the seed record; seed
   * records cannot be deleted (archive them through a status change instead).
   */
  discard<K extends RecordTableName>(table: K, ...ids: ID[]): void
  /** Replaces an owner's whole list (see ListTables for what the owner key is). */
  setList<K extends ListTableName>(table: K, owner: string, items: ListTables[K][]): void
  appendAudit(...entries: AuditLog[]): void
  markNotificationsRead(ids: readonly ID[], at: ISODateTime): void
  patchSettings(patch: Partial<AdminSettings>): void
  setPreferences(userId: ID, preferences: UserPreferences): void
  /** Adds views and/or contact taps to a listing's counters for one Kigali day. */
  bumpStats(ref: ListingRef, date: ISODate, delta: Partial<StatsDelta>): void
  setGarage(garage: GarageState): void
}

/** Applies a recipe copy-on-write and returns the new overlay (the input is never mutated). */
export function applyOverlayWrites(
  base: DataOverlay,
  recipe: (writer: OverlayWriter) => void,
): DataOverlay {
  let next = base
  const copied = new Set<string>()
  const draft = (): DataOverlay => {
    if (next === base) next = { ...base }
    return next
  }
  const recordTable = <K extends RecordTableName>(table: K): Record<ID, RecordTables[K]> => {
    const current = draft()
    if (!copied.has('records')) {
      current.records = { ...current.records }
      copied.add('records')
    }
    if (!copied.has(`records.${table}`)) {
      current.records[table] = { ...current.records[table] }
      copied.add(`records.${table}`)
    }
    return current.records[table]
  }
  const listTable = <K extends ListTableName>(table: K): Record<string, ListTables[K][]> => {
    const current = draft()
    if (!copied.has('lists')) {
      current.lists = { ...current.lists }
      copied.add('lists')
    }
    if (!copied.has(`lists.${table}`)) {
      current.lists[table] = { ...current.lists[table] }
      copied.add(`lists.${table}`)
    }
    return current.lists[table]
  }
  const field = <K extends 'notificationReadAt' | 'preferences' | 'stats'>(
    name: K,
  ): DataOverlay[K] => {
    const current = draft()
    if (!copied.has(name)) {
      current[name] = { ...current[name] }
      copied.add(name)
    }
    return current[name]
  }

  const writer: OverlayWriter = {
    get overlay() {
      return next
    },
    upsert(table, ...records) {
      if (records.length === 0) return
      const target = recordTable(table)
      for (const record of records) target[record.id] = record
    },
    discard(table, ...ids) {
      if (ids.length === 0) return
      const target = recordTable(table)
      for (const id of ids) delete target[id]
    },
    setList(table, owner, items) {
      listTable(table)[owner] = items.slice()
    },
    appendAudit(...entries) {
      if (entries.length === 0) return
      const current = draft()
      current.auditLogs = [...current.auditLogs, ...entries]
    },
    markNotificationsRead(ids, at) {
      if (ids.length === 0) return
      const target = field('notificationReadAt')
      for (const id of ids) target[id] ??= at
    },
    patchSettings(patch) {
      const current = draft()
      current.settings = { ...current.settings, ...patch }
    },
    setPreferences(userId, preferences) {
      field('preferences')[userId] = preferences
    },
    bumpStats(ref, date, delta) {
      const target = field('stats')
      const key = statsKey(ref, date)
      const before = target[key] ?? { views: 0, contactTaps: 0 }
      target[key] = {
        views: before.views + (delta.views ?? 0),
        contactTaps: before.contactTaps + (delta.contactTaps ?? 0),
      }
    },
    setGarage(garage) {
      const current = draft()
      current.garage = { vehicles: garage.vehicles.slice(), activeId: garage.activeId }
    },
  }

  recipe(writer)
  return next
}
