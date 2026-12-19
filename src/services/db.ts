import { indexCatalogue, type CatalogueIndex } from '@/lib/catalogue'
import { nowMs } from '@/lib/clock'
import type { ListingQueryContext } from '@/lib/listing-query'
import { useAppStore } from '@/store/app-store'
import {
  LIST_TABLES,
  RECORD_TABLES,
  parseStatsKey,
  statsKey,
  type DataOverlay,
  type ListTableName,
  type ListTables,
  type OverlayWriter,
  type RecordTableName,
  type RecordTables,
  type StatsDelta,
} from '@/store/overlay'
import type {
  AdminSettings,
  Business,
  BusinessMember,
  CarListing,
  DailyStat,
  GarageState,
  ID,
  ListingDraft,
  Location,
  PartCategory,
  PartListing,
  SeedDb,
  User,
  UserPreferences,
} from '@/types'

/**
 * The mock database: the seed (src/mocks, imported lazily once) merged with the persisted overlay
 * (src/store). Reads go through getDb(); writes go through write(), which lands in the overlay.
 *
 * Merge rules (see store/overlay.ts):
 * - record tables: an overlay record with a seed id replaces the seed record; other ids are added;
 * - list tables (favorites, savedSearches, recentlyViewed, members): an owner's overlay list
 *   replaces that owner's seed rows;
 * - views and contact taps added in the demo are added to each listing's counters and to the
 *   daily stats; notification read times and the settings patch are applied.
 * The merged view is memoised per (seed, overlay) pair, so repeated reads are cheap.
 */

export interface Db extends SeedDb {
  /** sell-wizard drafts (overlay only) */
  drafts: ListingDraft[]
  /** user id → account preferences (overlay only) */
  preferences: Record<ID, UserPreferences>
  /** device-level /parts garage */
  garage: GarageState
  /** the raw layers, for services that need them */
  seed: SeedDb
  overlay: DataOverlay
}

let seedPromise: Promise<SeedDb> | null = null
let testSeed: SeedDb | null = null
let cache: { seed: SeedDb; overlay: DataOverlay; db: Db } | null = null

async function loadSeed(): Promise<SeedDb> {
  if (testSeed) return testSeed
  seedPromise ??= import('@/mocks').then((module) => module.createMarketplaceSeed())
  return seedPromise
}

/**
 * TESTS ONLY: use this seed instead of src/mocks (pass null to go back). Clears the memoised view.
 */
export function setSeedForTests(seed: SeedDb | null): void {
  testSeed = seed
  cache = null
}

/** Loads the seed ahead of the first read (e.g. while the first-run gate is open). */
export function preloadSeed(): Promise<void> {
  return loadSeed().then(() => undefined)
}

function mergeRecords<K extends RecordTableName>(
  seedRows: readonly RecordTables[K][],
  overlayRows: Record<ID, RecordTables[K]>,
): RecordTables[K][] {
  const ids = Object.keys(overlayRows)
  if (ids.length === 0) return seedRows.slice()
  const seen = new Set<ID>()
  const out: RecordTables[K][] = []
  for (const row of seedRows) {
    const replacement = overlayRows[row.id]
    out.push(replacement ?? row)
    seen.add(row.id)
  }
  for (const id of ids) {
    if (!seen.has(id)) out.push(overlayRows[id]!)
  }
  return out
}

function mergeList<K extends ListTableName>(
  seedRows: readonly ListTables[K][],
  owned: Record<string, ListTables[K][]>,
  ownerOf: (row: ListTables[K]) => string,
): ListTables[K][] {
  const owners = new Set(Object.keys(owned))
  if (owners.size === 0) return seedRows.slice()
  const out = seedRows.filter((row) => !owners.has(ownerOf(row)))
  for (const owner of owners) out.push(...owned[owner]!)
  return out
}

/** Per-listing totals of the views and taps added in the demo. */
function statsTotals(stats: Record<string, StatsDelta>): Map<string, StatsDelta> {
  const totals = new Map<string, StatsDelta>()
  for (const [key, delta] of Object.entries(stats)) {
    const parsed = parseStatsKey(key)
    if (!parsed) continue
    const id = `${parsed.listingType}:${parsed.listingId}`
    const before = totals.get(id) ?? { views: 0, contactTaps: 0 }
    totals.set(id, {
      views: before.views + delta.views,
      contactTaps: before.contactTaps + delta.contactTaps,
    })
  }
  return totals
}

function withCounters<T extends CarListing | PartListing>(
  rows: T[],
  type: 'car' | 'part',
  totals: Map<string, StatsDelta>,
): T[] {
  if (totals.size === 0) return rows
  return rows.map((row) => {
    const delta = totals.get(`${type}:${row.id}`)
    if (!delta) return row
    return {
      ...row,
      views: row.views + delta.views,
      contactTaps: row.contactTaps + delta.contactTaps,
    }
  })
}

function mergeDailyStats(
  seedRows: readonly DailyStat[],
  stats: Record<string, StatsDelta>,
): DailyStat[] {
  const keys = Object.keys(stats)
  if (keys.length === 0) return seedRows.slice()
  const byKey = new Map<string, DailyStat>()
  for (const row of seedRows) byKey.set(statsKey(row, row.date), { ...row })
  for (const key of keys) {
    const parsed = parseStatsKey(key)
    if (!parsed) continue
    const delta = stats[key]!
    const row = byKey.get(key)
    if (row) {
      row.views += delta.views
      row.contactTaps += delta.contactTaps
    } else {
      byKey.set(key, { ...parsed, views: delta.views, contactTaps: delta.contactTaps })
    }
  }
  return Array.from(byKey.values())
}

/** Builds the merged view of the seed and the overlay (pure). */
export function mergeDb(seed: SeedDb, overlay: DataOverlay): Db {
  const r = overlay.records
  const l = overlay.lists
  const totals = statsTotals(overlay.stats)
  const readAt = overlay.notificationReadAt
  const settings: AdminSettings = { ...seed.settings, ...overlay.settings }
  return {
    seed,
    overlay,
    locations: seed.locations,
    makes: mergeRecords<'makes'>(seed.makes, r.makes),
    models: mergeRecords<'models'>(seed.models, r.models),
    variants: mergeRecords<'variants'>(seed.variants, r.variants),
    users: mergeRecords<'users'>(seed.users, r.users),
    businesses: mergeRecords<'businesses'>(seed.businesses, r.businesses),
    members: mergeList<'members'>(seed.members, l.members, (m) => m.businessId),
    partCategories: mergeRecords<'partCategories'>(seed.partCategories, r.partCategories),
    partCatalog: mergeRecords<'partCatalog'>(seed.partCatalog, r.partCatalog),
    cars: withCounters(mergeRecords<'cars'>(seed.cars, r.cars), 'car', totals),
    parts: withCounters(mergeRecords<'parts'>(seed.parts, r.parts), 'part', totals),
    enquiries: mergeRecords<'enquiries'>(seed.enquiries, r.enquiries),
    reports: mergeRecords<'reports'>(seed.reports, r.reports),
    verificationCases: mergeRecords<'verificationCases'>(
      seed.verificationCases,
      r.verificationCases,
    ),
    reviews: mergeRecords<'reviews'>(seed.reviews, r.reviews),
    promotions: mergeRecords<'promotions'>(seed.promotions, r.promotions),
    savedSearches: mergeList<'savedSearches'>(seed.savedSearches, l.savedSearches, (s) => s.userId),
    notifications: mergeRecords<'notifications'>(seed.notifications, r.notifications).map((n) =>
      !n.readAt && readAt[n.id] ? { ...n, readAt: readAt[n.id] } : n,
    ),
    auditLogs:
      overlay.auditLogs.length > 0 ? [...seed.auditLogs, ...overlay.auditLogs] : seed.auditLogs,
    dailyStats: mergeDailyStats(seed.dailyStats, overlay.stats),
    favorites: mergeList<'favorites'>(seed.favorites, l.favorites, (f) => f.userId),
    recentlyViewed: mergeList<'recentlyViewed'>(
      seed.recentlyViewed,
      l.recentlyViewed,
      (v) => v.userId,
    ),
    settings,
    imageCredits: seed.imageCredits,
    drafts: Object.values(r.drafts),
    preferences: overlay.preferences,
    garage: overlay.garage,
  }
}

/** The merged database as it stands now. */
export async function getDb(): Promise<Db> {
  const seed = await loadSeed()
  const overlay = useAppStore.getState().data
  if (cache && cache.seed === seed && cache.overlay === overlay) return cache.db
  const db = mergeDb(seed, overlay)
  cache = { seed, overlay, db }
  return db
}

/** Writes to the overlay in one store update (one localStorage write). */
export function write(recipe: (writer: OverlayWriter) => void): void {
  useAppStore.getState().writeData(recipe)
}

// ---------------------------------------------------------------------------------------------
// lookups (memoised per merged view)

export interface DbIndex {
  catalogue: CatalogueIndex
  locationById: Map<ID, Location>
  userById: Map<ID, User>
  businessById: Map<ID, Business>
  businessBySlug: Map<string, Business>
  categoryById: Map<ID, PartCategory>
  carById: Map<ID, CarListing>
  carBySlug: Map<string, CarListing>
  partById: Map<ID, PartListing>
  partBySlug: Map<string, PartListing>
  /** user id → memberships (active and invited) */
  membersByUser: Map<ID, BusinessMember[]>
}

const indexCache = new WeakMap<Db, DbIndex>()

function byKey<T, K>(rows: readonly T[], key: (row: T) => K): Map<K, T> {
  return new Map(rows.map((row) => [key(row), row]))
}

export function dbIndex(db: Db): DbIndex {
  const cached = indexCache.get(db)
  if (cached) return cached
  const membersByUser = new Map<ID, BusinessMember[]>()
  for (const member of db.members) {
    const list = membersByUser.get(member.userId)
    if (list) list.push(member)
    else membersByUser.set(member.userId, [member])
  }
  const index: DbIndex = {
    catalogue: indexCatalogue({ makes: db.makes, models: db.models, variants: db.variants }),
    locationById: byKey(db.locations, (l) => l.id),
    userById: byKey(db.users, (u) => u.id),
    businessById: byKey(db.businesses, (b) => b.id),
    businessBySlug: byKey(db.businesses, (b) => b.slug),
    categoryById: byKey(db.partCategories, (c) => c.id),
    carById: byKey(db.cars, (c) => c.id),
    carBySlug: byKey(db.cars, (c) => c.slug),
    partById: byKey(db.parts, (p) => p.id),
    partBySlug: byKey(db.parts, (p) => p.slug),
    membersByUser,
  }
  indexCache.set(db, index)
  return index
}

/** Context for lib/listing-query, with the demo clock read now. */
export function queryContext(db: Db): ListingQueryContext {
  const index = dbIndex(db)
  return {
    catalogue: index.catalogue,
    locationById: index.locationById,
    businessById: index.businessById,
    userById: index.userById,
    categoryById: index.categoryById,
    fxRwfPerUsd: db.settings.fxRwfPerUsd,
    staleStockDays: db.settings.staleStockDays,
    now: nowMs(),
  }
}

/** Every record table and list table name (for docs and tests). */
export const OVERLAY_TABLES = { records: RECORD_TABLES, lists: LIST_TABLES }
