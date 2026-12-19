import { DAY, nowMs } from '@/lib/clock'
import { isFeaturedAt } from '@/lib/listing-query'
import {
  ADMIN_SECTIONS,
  canAccessAdminSection,
  effectiveCapabilities,
  isStaff,
  OWNER_SECTIONS,
  ownsListing,
  type AdminSection,
} from '@/lib/permissions'
import type {
  AdminCapability,
  CarListing,
  ID,
  ListingRef,
  ListingType,
  PartListing,
  Role,
} from '@/types'
import { fail } from '../api'
import { dbIndex, getDb, type Db } from '../db'
import type { AnyListingRecord } from '../records'
import { getActor, permissionActor, requireStaff, type Actor, type SignedInActor } from '../session'
import { listingTitle, sellerOf } from '../views'
import type { AdminListingSummary, PersonRef, SellerHistory } from './types'

/**
 * Shared plumbing of the admin services: section and capability guards, raw record access, listing
 * summaries and seller history. Every admin service starts with staffContext(section, capability?),
 * which checks, like a server would, that the caller is a signed-in, active staff member who may
 * open that admin section and, for writes, holds the capability:
 * - sections: the role's defaults (lib/permissions canAccessAdminSection: moderators get review,
 *   plate checks, reports and verification; admins everything but the owner pages), plus the
 *   sections an owner grant opens (SECTION_CAPABILITY). Owner pages never open through a grant.
 * - capabilities: the role's defaults with the owner's grants and revocations
 *   (User.adminPermissions, lib/permissions effectiveCapabilities). Reading the audit log needs
 *   'audit.view'; every write needs the capability named by the service.
 */

/** The capability whose grant opens a section the role does not open by default. */
export const SECTION_CAPABILITY: Partial<Record<AdminSection, readonly AdminCapability[]>> = {
  review: ['listings.moderate'],
  returns: ['listings.moderate'],
  reports: ['reports.resolve'],
  verification: ['verification.decide', 'verification.documents'],
  users: ['users.manage'],
  businesses: ['businesses.manage'],
  catalogue: ['catalogue.edit'],
  promotions: ['promotions.manage'],
  localization: ['localization.edit'],
  settings: ['settings.edit'],
  audit: ['audit.view'],
}

/**
 * The staff role that counts for permissions: the user record's role (a server reads it on every
 * request, so a role change by the owner applies at once), else the session role.
 */
export function staffRoleOf(actor: SignedInActor): Role {
  return isStaff(actor.user.role) ? actor.user.role : actor.role
}

/** Effective capabilities of a signed-in staff member. */
export function capabilitiesOf(actor: SignedInActor): AdminCapability[] {
  return effectiveCapabilities(staffRoleOf(actor), actor.user.adminPermissions)
}

/** Can this staff member open the section (role default or owner grant)? */
export function canOpenSection(actor: SignedInActor, section: AdminSection): boolean {
  const role = staffRoleOf(actor)
  const capabilities = capabilitiesOf(actor)
  // reading the audit log is a capability of its own, so a revocation closes the section
  if (section === 'audit') return canAccessAdminSection(role, 'audit') && capabilities.includes('audit.view')
  if (canAccessAdminSection(role, section)) return true
  if (section === 'dashboard' || OWNER_SECTIONS.includes(section)) return false
  return (SECTION_CAPABILITY[section] ?? []).some((cap) => capabilities.includes(cap))
}

/** Sections the staff member can open, in sidebar order. */
export function sectionsOf(actor: SignedInActor): AdminSection[] {
  return ADMIN_SECTIONS.filter((section) => canOpenSection(actor, section))
}

/** Staff member allowed to open `section`; otherwise unauthorized / forbidden. */
export function requireSection(actor: Actor, section: AdminSection): SignedInActor {
  const staff = requireStaff(actor)
  if (!canOpenSection(staff, section)) {
    throw fail.forbidden('Your role cannot open this admin section.', {
      reason: 'section',
      section,
    })
  }
  return staff
}

/** Forbidden (details.reason 'capability') unless the staff member holds the capability. */
export function requireCapability(actor: SignedInActor, capability: AdminCapability): void {
  if (!capabilitiesOf(actor).includes(capability)) {
    throw fail.forbidden('Your access does not include this action.', {
      reason: 'capability',
      capability,
    })
  }
}

/** The merged database and the checked staff actor for one admin call. */
export async function staffContext(
  section: AdminSection,
  capability?: AdminCapability,
): Promise<{ db: Db; actor: SignedInActor }> {
  const db = await getDb()
  const actor = requireSection(getActor(db), section)
  if (capability) requireCapability(actor, capability)
  return { db, actor }
}

/**
 * The stored listing record WITHOUT the demo view/tap counters that the merged view adds. Write
 * this (changed) record back, never the merged one, or the counters would be counted twice.
 */
export function rawListing(db: Db, ref: ListingRef): AnyListingRecord | null {
  if (ref.listingType === 'car') {
    return (
      db.overlay.records.cars[ref.listingId] ??
      db.seed.cars.find((c) => c.id === ref.listingId) ??
      null
    )
  }
  return (
    db.overlay.records.parts[ref.listingId] ??
    db.seed.parts.find((p) => p.id === ref.listingId) ??
    null
  )
}

/** Merged listing (with counters) for reads. */
export function mergedListing(db: Db, ref: ListingRef): AnyListingRecord | null {
  const index = dbIndex(db)
  return (
    (ref.listingType === 'car'
      ? index.carById.get(ref.listingId)
      : index.partById.get(ref.listingId)) ?? null
  )
}

export function isCar(listing: AnyListingRecord): listing is CarListing {
  return 'variantId' in listing
}

export function typeOf(listing: AnyListingRecord): ListingType {
  return isCar(listing) ? 'car' : 'part'
}

export function personRef(db: Db, userId: ID): PersonRef {
  return { id: userId, name: dbIndex(db).userById.get(userId)?.name ?? '' }
}

/** Every car and part, each with its type. */
export function allListings(db: Db): { listingType: ListingType; listing: AnyListingRecord }[] {
  return [
    ...db.cars.map((listing) => ({ listingType: 'car' as const, listing })),
    ...db.parts.map((listing) => ({ listingType: 'part' as const, listing })),
  ]
}

export function listingHref(listingType: ListingType, slug: string): string {
  return listingType === 'car' ? `/cars/${slug}` : `/parts/${slug}`
}

export function listingSummary(
  db: Db,
  listing: AnyListingRecord,
  now = nowMs(),
): AdminListingSummary {
  const listingType = typeOf(listing)
  const thumbnail = listing.media.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0]
  return {
    listingType,
    listingId: listing.id,
    ref: listing.ref,
    slug: listing.slug,
    title: listingTitle(listing),
    ...(isCar(listing) ? {} : { partName: (listing as PartListing).name }),
    status: listing.status,
    price: listing.price,
    ...(thumbnail ? { thumbnail } : {}),
    seller: sellerOf(listing, db),
    sellerUserId: listing.sellerUserId,
    ...(listing.businessId ? { businessId: listing.businessId } : {}),
    featured: isFeaturedAt(listing, now),
    ...(listing.featuredUntil ? { featuredUntil: listing.featuredUntil } : {}),
    createdAt: listing.createdAt,
    updatedAt: listing.updatedAt,
    ...(listing.publishedAt ? { publishedAt: listing.publishedAt } : {}),
    href: listingHref(listingType, listing.slug),
  }
}

/** The seller key of a listing: its business id, or the individual seller's user id. */
export function sellerKey(listing: { businessId?: ID; sellerUserId: ID }): ID {
  return listing.businessId ?? listing.sellerUserId
}

/** Published count, earlier decisions and account age of the seller behind a listing. */
export function sellerHistory(db: Db, listing: AnyListingRecord, now = nowMs()): SellerHistory {
  const key = sellerKey(listing)
  let publishedCount = 0
  let everPublishedCount = 0
  let rejectedCount = 0
  let changesRequestedCount = 0
  for (const { listing: other } of allListings(db)) {
    if (sellerKey(other) !== key) continue
    if (other.status === 'published') publishedCount += 1
    if (other.publishedAt || other.statusHistory.some((c) => c.to === 'published'))
      everPublishedCount += 1
    for (const change of other.statusHistory) {
      if (change.to === 'rejected') rejectedCount += 1
      if (change.to === 'changes_requested') changesRequestedCount += 1
    }
  }
  const index = dbIndex(db)
  const business = listing.businessId ? index.businessById.get(listing.businessId) : undefined
  const accountCreatedAt =
    business?.joinedAt ?? index.userById.get(listing.sellerUserId)?.createdAt ?? listing.createdAt
  const created = Date.parse(accountCreatedAt)
  return {
    publishedCount,
    everPublishedCount,
    rejectedCount,
    changesRequestedCount,
    accountCreatedAt,
    accountAgeDays: Number.isNaN(created) ? 0 : Math.max(0, Math.floor((now - created) / DAY)),
    isNewSeller: everPublishedCount === 0,
  }
}

/** The staff member owns the listing or belongs to its business (no self-moderation). */
export function staffOwnsListing(actor: SignedInActor, listing: AnyListingRecord): boolean {
  return ownsListing(permissionActor(actor), listing)
}

/** When the listing last entered review (last change to `submitted`), or its last update. */
export function submittedAtOf(listing: AnyListingRecord): string {
  for (let i = listing.statusHistory.length - 1; i >= 0; i--) {
    const change = listing.statusHistory[i]!
    if (change.to === 'submitted') return change.at
  }
  return listing.updatedAt
}

/** Middle value of a list of numbers (mean of the two middle values for an even count). */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null
  const sorted = values.slice().sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid]! : Math.round((sorted[mid - 1]! + sorted[mid]!) / 2)
}

/** Case-insensitive, accent-free text for admin search boxes. */
export function fold(value: string | undefined | null): string {
  return (value ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** Does any of the fields contain the query (case-insensitive; digits-only match for phone numbers)? */
export function matchesQuery(
  q: string | undefined,
  fields: (string | undefined | null)[],
  phones: (string | undefined | null)[] = [],
): boolean {
  const query = fold(q).trim()
  if (!query) return true
  if (fields.some((field) => fold(field).includes(query))) return true
  const digits = query.replace(/\D/g, '')
  if (digits.length >= 3) {
    return phones.some((phone) => (phone ?? '').replace(/\D/g, '').includes(digits))
  }
  return false
}

export const EXPIRY_DAYS_RANGE = { min: 7, max: 365 } as const
export const STALE_STOCK_DAYS_RANGE = { min: 1, max: 60 } as const
