import { z } from 'zod'
import { generationCoversYear, resolveVariant, type ResolvedVehicle } from '@/lib/catalogue'
import { DAY, nowIso, nowMs } from '@/lib/clock'
import { canEditListing } from '@/lib/permissions'
import { canTransition, nextStatuses } from '@/lib/status'
import { slugify } from '@/lib/utils'
import type {
  ApiResponse,
  CarListing,
  Fitment,
  ID,
  ListingDraft,
  ListingRef,
  ListingStatus,
  ListingType,
  LocalizedText,
  Media,
  PartListing,
} from '@/types'
import { call, fail, isApiError, ok, parseInput, randomId } from './api'
import { dbIndex, getDb, write, type Db } from './db'
import { auditEntry, changeListingStatus, listingRecord, type AnyListingRecord } from './records'
import {
  carFieldsSchema,
  carPatchSchema,
  draftSaveSchema,
  idSchema,
  LISTING_PHOTO_LIMITS,
  listingRefSchema,
  listingTypeSchema,
  myListingsSchema,
  partFieldsSchema,
  partPatchSchema,
  sellerStatusTargetSchema,
  stockUpdateSchema,
  type CarFieldsInput,
  type CarPatchInput,
  type PartFieldsInput,
  type PartPatchInput,
} from './schemas'
import type {
  BulkStatusResult,
  SellerCarView,
  SellerListingOf,
  SellerPartView,
} from './seller-types'
import {
  getActor,
  permissionActor,
  requireSeller,
  statusActor,
  type SignedInActor,
} from './session'
import { canSeeListing, toCarView, toPartView } from './views'

/**
 * The seller side of listings (BRIEF §9 /sell and /dashboard inventory): the seller's own
 * listings, sell-wizard drafts, create / update, submit for review, owner status changes,
 * renewal, stock and bulk actions.
 *
 * Rules:
 * - Sellers manage their own listings and their businesses' listings (an ACTIVE membership).
 *   A listing someone else owns is forbidden { reason: 'not_owner' } (not_found when it is not
 *   publicly visible).
 * - New listings start as 'draft'; submit() moves them to 'submitted'. In moderation mode
 *   "new sellers only", a submission is approved at once (as 'system') when the seller — the
 *   business for business listings — already has an approved listing (published, paused, sold,
 *   out of stock or expired).
 * - Every status change goes through records.changeListingStatus (history, audit, notifications).
 * - Editing keeps the status (a published listing stays published) and writes 'listing.edited'
 *   to the audit log for anything past the draft stage. Sold, archived and rejected listings
 *   cannot be edited.
 */

/** Published listings expiring within this many days can be renewed. */
export const RENEW_WINDOW_DAYS = 7
/** Size cap for draft values (JSON characters). */
export const DRAFT_MAX_CHARS = 200_000

const NOT_EDITABLE: readonly ListingStatus[] = ['sold', 'archived', 'rejected']
const SUBMITTABLE: readonly ListingStatus[] = ['draft', 'changes_requested', 'expired']
/** Statuses that show the seller passed review before (trusted in "new sellers only" mode). */
const APPROVED: readonly ListingStatus[] = [
  'published',
  'paused',
  'sold',
  'out_of_stock',
  'expired',
]

type RefOf<T extends ListingType> = { listingType: T; listingId: ID }

// ---- views -----------------------------------------------------------------------------------

function draftsByListing(db: Db, userId: ID): Map<ID, ID> {
  const out = new Map<ID, ID>()
  const mine = db.drafts
    .filter((d) => d.ownerUserId === userId && d.listingId)
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
  for (const draft of mine) out.set(draft.listingId!, draft.id)
  return out
}

function isRenewable(listing: AnyListingRecord, now: number): boolean {
  if (listing.status === 'expired') return true
  if (listing.status !== 'published' || !listing.expiresAt) return false
  return Date.parse(listing.expiresAt) - now <= RENEW_WINDOW_DAYS * DAY
}

function allowedStatuses(
  listing: AnyListingRecord,
  listingType: ListingType,
  actor: SignedInActor,
): ListingStatus[] {
  const sActor = statusActor(actor)
  return nextStatuses(listing.status).filter(
    (to) =>
      to !== 'expired' &&
      !(to === 'out_of_stock' && listingType === 'car') &&
      canTransition(listing, to, sActor).ok,
  )
}

/** The owner's view of a listing: public view + private fields, history and row actions. */
export function sellerListingView<T extends ListingType>(
  db: Db,
  actor: SignedInActor,
  listingType: T,
  record: AnyListingRecord,
  drafts: Map<ID, ID> = draftsByListing(db, actor.userId),
): SellerListingOf<T> {
  const now = nowMs()
  const base =
    listingType === 'car'
      ? toCarView(record as CarListing, db, actor, now)
      : toPartView(record as PartListing, db, now)
  const draftId = drafts.get(record.id)
  const view = {
    ...base,
    statusHistory: record.statusHistory.slice(),
    ...(record.moderation ? { moderation: record.moderation } : {}),
    allowedStatuses: allowedStatuses(record, listingType, actor),
    renewable: isRenewable(record, now),
    ...(draftId ? { draftId } : {}),
  }
  return view as SellerListingOf<T>
}

/** A listing the actor may manage, or not_found / forbidden. */
function ownedRecord(db: Db, actor: SignedInActor, ref: ListingRef): AnyListingRecord {
  const record = listingRecord(db, ref)
  if (!record || !canSeeListing(record, actor)) throw fail.notFound('Listing')
  if (!canEditListing(permissionActor(actor), record)) {
    throw fail.forbidden('You can only manage your own listings.', { reason: 'not_owner' })
  }
  return record
}

// ---- my listings -----------------------------------------------------------------------------

export interface MyListingsInput<T extends ListingType = ListingType> {
  listingType: T
  /** one status or several; all statuses when omitted */
  status?: ListingStatus | ListingStatus[]
  /** only this business's listings (the actor must be a member) */
  businessId?: ID
}

/**
 * GET /api/v1/me/listings?type=&status=&businessId= — the seller's own and their businesses'
 * listings in any status, most recently updated first, with VIN/plate, status history, the
 * moderator's note and the allowed row actions.
 */
export function myListings<T extends ListingType>(
  input: MyListingsInput<T>,
): Promise<ApiResponse<SellerListingOf<T>[]>> {
  return call('listings.mine', async () => {
    const value = parseInput(myListingsSchema, input)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    if (value.businessId && !actor.memberships.some((m) => m.businessId === value.businessId)) {
      throw fail.forbidden('You are not a member of this business.', { reason: 'not_member' })
    }
    const statuses = value.status
      ? new Set(Array.isArray(value.status) ? value.status : [value.status])
      : null
    const pActor = permissionActor(actor)
    const rows: AnyListingRecord[] = value.listingType === 'car' ? db.cars : db.parts
    const drafts = draftsByListing(db, actor.userId)
    const out = rows
      .filter((l) => canEditListing(pActor, l))
      .filter((l) => !value.businessId || l.businessId === value.businessId)
      .filter((l) => !statuses || statuses.has(l.status))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((l) => sellerListingView(db, actor, value.listingType as T, l, drafts))
    return ok(out)
  })
}

/** GET /api/v1/me/listings/:type/:id — one of the seller's listings (editor, edit mode). */
export function getMyListing<T extends ListingType>(
  ref: RefOf<T>,
): Promise<ApiResponse<SellerListingOf<T>>> {
  return call('listings.getMine', async () => {
    const value = parseInput(listingRefSchema, ref)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const record = ownedRecord(db, actor, value)
    return ok(sellerListingView(db, actor, ref.listingType, record))
  })
}

// ---- drafts ----------------------------------------------------------------------------------

function myDraft(db: Db, actor: SignedInActor, id: ID): ListingDraft {
  const draft = db.drafts.find((d) => d.id === id)
  if (!draft || draft.ownerUserId !== actor.userId) throw fail.notFound('Draft')
  return draft
}

/** GET /api/v1/me/drafts?type= — the seller's autosaved wizard drafts, newest first. */
export function listDrafts(
  options: { listingType?: ListingType } = {},
): Promise<ApiResponse<ListingDraft[]>> {
  return call('listings.drafts', async () => {
    const value = parseInput(z.object({ listingType: listingTypeSchema.optional() }), options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    return ok(
      db.drafts
        .filter((d) => d.ownerUserId === actor.userId)
        .filter((d) => !value.listingType || d.listingType === value.listingType)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    )
  })
}

/** GET /api/v1/me/drafts/:id — resume a draft (own drafts only, else not_found). */
export function getDraft(id: ID): Promise<ApiResponse<ListingDraft>> {
  return call('listings.getDraft', async () => {
    const draftId = parseInput(idSchema, id)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    return ok(myDraft(db, actor, draftId))
  })
}

export interface SaveDraftInput {
  /** omit for a new draft */
  id?: ID
  listingType: ListingType
  /** edit mode: the listing being edited (one draft per listing is kept) */
  listingId?: ID
  /** wizard step index */
  step: number
  /** the wizard's form values (JSON) */
  values: Record<string, unknown>
}

/**
 * PUT /api/v1/me/drafts/:id (POST /api/v1/me/drafts without an id) — autosave. Returns the draft
 * with `updatedAt` for "Draft saved 12:04". In edit mode the existing draft of that listing is
 * reused. Validation { reason: 'too_large' } past DRAFT_MAX_CHARS.
 */
export function saveDraft(input: SaveDraftInput): Promise<ApiResponse<ListingDraft>> {
  return call('listings.saveDraft', async () => {
    const value = parseInput(draftSaveSchema, input)
    if (JSON.stringify(value.values).length > DRAFT_MAX_CHARS) {
      throw fail.validation('This draft is too large to save.', { reason: 'too_large' })
    }
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    if (value.listingId) {
      ownedRecord(db, actor, { listingType: value.listingType, listingId: value.listingId })
    }
    let existing: ListingDraft | undefined
    if (value.id) existing = myDraft(db, actor, value.id)
    else if (value.listingId) {
      existing = db.drafts.find(
        (d) => d.ownerUserId === actor.userId && d.listingId === value.listingId,
      )
    }
    const at = nowIso()
    const draft: ListingDraft = {
      id: existing?.id ?? `drf-${randomId()}`,
      listingType: value.listingType,
      ownerUserId: actor.userId,
      ...(value.listingId ? { listingId: value.listingId } : {}),
      step: value.step,
      values: value.values,
      createdAt: existing?.createdAt ?? at,
      updatedAt: at,
    }
    write((w) => w.upsert('drafts', draft))
    return ok(draft)
  })
}

/** DELETE /api/v1/me/drafts/:id */
export function deleteDraft(id: ID): Promise<ApiResponse<{ removed: true }>> {
  return call('listings.deleteDraft', async () => {
    const draftId = parseInput(idSchema, id)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    myDraft(db, actor, draftId)
    write((w) => w.discard('drafts', draftId))
    return ok({ removed: true as const })
  })
}

// ---- shared create / update helpers ----------------------------------------------------------

/** '' / null → undefined */
function opt<T>(value: T | '' | null | undefined): T | undefined {
  return value === '' || value === null || value === undefined ? undefined : value
}

function localized(value: { en?: string; rw?: string } | undefined | null): LocalizedText {
  const out: LocalizedText = {}
  if (value?.en) out.en = value.en
  if (value?.rw) out.rw = value.rw
  return out
}

function hasText(value: LocalizedText | undefined): boolean {
  return Boolean(value?.en?.trim() || value?.rw?.trim())
}

/** Sorted by sortOrder (then given order), renumbered 0…n-1; alt defaults to the title. */
function normalizeMedia(
  items: readonly (Omit<Media, 'alt' | 'sortOrder'> & { alt?: string; sortOrder?: number })[],
  title: string,
): Media[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) => (a.item.sortOrder ?? a.index) - (b.item.sortOrder ?? b.index) || a.index - b.index,
    )
    .map(({ item }, sortOrder): Media => {
      const media: Media = {
        id: item.id,
        url: item.url,
        kind: item.kind,
        alt: item.alt || title,
        sortOrder,
        width: item.width,
        height: item.height,
      }
      if (item.creditId) media.creditId = item.creditId
      if (item.srcSet) media.srcSet = item.srcSet
      if (item.blurDataUrl) media.blurDataUrl = item.blurDataUrl
      return media
    })
}

/** The business a new listing goes under: the requested one (must be a member) or the main one. */
function resolveBusinessId(
  db: Db,
  actor: SignedInActor,
  requested: ID | undefined,
): ID | undefined {
  let businessId: ID | undefined
  if (requested) {
    if (!actor.memberships.some((m) => m.businessId === requested)) {
      throw fail.forbidden('You are not a member of this business.', { reason: 'not_member' })
    }
    businessId = requested
  } else if (actor.role !== 'individual_seller') {
    const main = actor.memberships.find((m) => m.role === 'owner') ?? actor.memberships[0]
    businessId = main?.businessId
  }
  if (businessId && dbIndex(db).businessById.get(businessId)?.status === 'suspended') {
    throw fail.forbidden('This business is suspended.', { reason: 'business_suspended' })
  }
  return businessId
}

function invalid(reason: string, path: string, message: string): never {
  throw fail.validation(message, { reason, issues: [{ path, message, code: 'custom' }] })
}

function checkLocation(db: Db, id: ID, path: string): void {
  if (!dbIndex(db).locationById.has(id)) invalid('unknown_location', path, 'Choose a location.')
}

/** Latest model year accepted (demo year + 1). */
function maxModelYear(): number {
  return new Date(nowMs()).getUTCFullYear() + 1
}

function resolveCarVehicle(db: Db, variantId: ID, year: number): ResolvedVehicle {
  const vehicle = resolveVariant(dbIndex(db).catalogue, variantId)
  if (!vehicle) invalid('unknown_variant', 'variantId', 'Choose a make, model and trim.')
  if (!generationCoversYear(vehicle.model, year) || year > maxModelYear()) {
    invalid('year_out_of_range', 'year', 'This model was not made in that year.')
  }
  return vehicle
}

function nextRef(db: Db, listingType: ListingType): string {
  const prefix = listingType === 'car' ? 'AX' : 'PX'
  let max = listingType === 'car' ? 1000 : 2000
  const rows: AnyListingRecord[] = listingType === 'car' ? db.cars : db.parts
  for (const row of rows) {
    const match = /^[A-Z]{2}-(\d+)$/.exec(row.ref)
    if (match && row.ref.startsWith(prefix)) max = Math.max(max, Number(match[1]))
  }
  return `${prefix}-${max + 1}`
}

function uniqueId(db: Db, listingType: ListingType, ref: string): ID {
  const index = dbIndex(db)
  const base = `${listingType}-${ref.toLowerCase()}`
  const taken = (id: ID) => (listingType === 'car' ? index.carById.has(id) : index.partById.has(id))
  return taken(base) ? `${base}-${randomId(4)}` : base
}

function uniqueSlug(db: Db, listingType: ListingType, text: string): string {
  const index = dbIndex(db)
  const base = slugify(text) || listingType
  const taken = (slug: string) =>
    listingType === 'car' ? index.carBySlug.has(slug) : index.partBySlug.has(slug)
  let slug = base
  for (let n = 2; taken(slug); n++) slug = `${base}-${n}`
  return slug
}

function carTitle(vehicle: ResolvedVehicle): string {
  return `${vehicle.make.name} ${vehicle.model.name} ${vehicle.variant.trim}`.trim()
}

/** The draft to delete with a create/update, if it is the actor's. */
function ownDraftId(db: Db, actor: SignedInActor, draftId: ID | undefined): ID | undefined {
  if (!draftId) return undefined
  const draft = db.drafts.find((d) => d.id === draftId)
  return draft && draft.ownerUserId === actor.userId ? draft.id : undefined
}

export interface SaveListingOptions {
  /** the wizard draft this save completes; it is deleted in the same write */
  draftId?: ID
}

const optionsSchema = z.object({ draftId: idSchema.optional() })

// ---- cars ------------------------------------------------------------------------------------

/** Applies the spec fields (variant defaults where the seller left them out). */
function carSpecs(
  value: CarPatchInput,
  vehicle: ResolvedVehicle,
  fallback: CarListing | null,
): Pick<
  CarListing,
  'bodyType' | 'engineCc' | 'fuel' | 'transmission' | 'drive' | 'hp' | 'cylinders' | 'batteryKwh'
> {
  const v = vehicle.variant
  // a changed variant resets specs the seller did not give again
  const base = fallback && fallback.variantId === v.id ? fallback : null
  const pick = <K extends 'hp' | 'cylinders' | 'batteryKwh'>(
    key: K,
    variantValue: number | undefined,
  ): number | undefined => {
    const given = value[key]
    if (given === null) return undefined
    if (given !== undefined) return given
    return base ? base[key] : variantValue
  }
  const out: ReturnType<typeof carSpecs> = {
    bodyType: value.bodyType ?? base?.bodyType ?? vehicle.model.bodyType,
    engineCc: value.engineCc !== undefined ? value.engineCc : base ? base.engineCc : v.engineCc,
    fuel: value.fuel ?? base?.fuel ?? v.fuel,
    transmission: value.transmission ?? base?.transmission ?? v.transmission,
    drive: value.drive ?? base?.drive ?? v.drive,
  }
  const hp = pick('hp', v.hp)
  const cylinders = pick('cylinders', v.cylinders)
  const batteryKwh = pick('batteryKwh', v.batteryKwh)
  if (hp !== undefined) out.hp = hp
  if (cylinders !== undefined) out.cylinders = cylinders
  if (batteryKwh !== undefined) out.batteryKwh = batteryKwh
  return out
}

/** Sets an optional field: undefined keeps, ''/null clears. */
function setOptional<T extends object, K extends keyof T>(
  target: T,
  key: K,
  value: T[K] | '' | null | undefined,
): void {
  if (value === undefined) return
  if (value === '' || value === null) delete target[key]
  else target[key] = value
}

/**
 * POST /api/v1/cars — creates a car listing as 'draft' from the sell wizard's values. Derives
 * title ("Toyota RAV4 2.5 GX"), slug, ref (next free AX- number) and the specs the seller left
 * out from the variant. Validation reasons: unknown_variant, year_out_of_range,
 * unknown_location. Photos are checked at submission (4–20).
 */
export function createCar(
  input: CarFieldsInput,
  options: SaveListingOptions = {},
): Promise<ApiResponse<SellerCarView>> {
  return call('listings.createCar', async () => {
    const value = parseInput(carFieldsSchema, input)
    const { draftId } = parseInput(optionsSchema, options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const businessId = resolveBusinessId(db, actor, value.businessId)
    const vehicle = resolveCarVehicle(db, value.variantId, value.year)
    checkLocation(db, value.locationId, 'locationId')
    const at = nowIso()
    const ref = nextRef(db, 'car')
    const title = carTitle(vehicle)
    const car: CarListing = {
      id: uniqueId(db, 'car', ref),
      ref,
      slug: uniqueSlug(db, 'car', `${title} ${value.year} ${ref}`),
      sellerUserId: actor.userId,
      ...(businessId ? { businessId } : {}),
      variantId: vehicle.variant.id,
      title,
      year: value.year,
      mileageKm: value.mileageKm,
      price: value.price,
      negotiable: value.negotiable ?? false,
      financeAvailable: value.financeAvailable ?? false,
      tradeInAccepted: value.tradeInAccepted ?? false,
      condition: value.condition,
      doors: value.doors,
      seats: value.seats,
      exteriorColour: value.exteriorColour,
      interiorColour: value.interiorColour,
      steering: value.steering ?? 'left',
      ...carSpecs(value, vehicle, null),
      originCountry: value.originCountry,
      importStatus: value.importStatus,
      customsCleared: value.customsCleared,
      accidentHistory: value.accidentHistory,
      serviceHistory: value.serviceHistory,
      previousOwners: value.previousOwners,
      knownIssues: localized(value.knownIssues),
      media: normalizeMedia(value.media ?? [], `${title} ${value.year}`),
      locationId: value.locationId,
      viewingLocation: value.viewingLocation,
      status: 'draft',
      statusHistory: [{ from: null, to: 'draft', byUserId: actor.userId, at }],
      views: 0,
      contactTaps: 0,
      createdAt: at,
      updatedAt: at,
      description: localized(value.description),
    }
    setOptional(car, 'vatInfo', value.vatInfo)
    setOptional(car, 'vinPrivate', value.vinPrivate)
    setOptional(car, 'plateNumberPrivate', value.plateNumberPrivate)
    setOptional(car, 'videoUrl', value.videoUrl)
    if (value.inspection) {
      car.inspection = { ...value.inspection, summary: localized(value.inspection.summary) }
    }
    const draft = ownDraftId(db, actor, draftId)
    write((w) => {
      w.upsert('cars', car)
      if (draft) w.discard('drafts', draft)
    })
    return ok(sellerListingView(await getDb(), actor, 'car', car))
  })
}

function assertEditable(record: AnyListingRecord): void {
  if (NOT_EDITABLE.includes(record.status)) {
    throw fail.conflict('This listing can no longer be edited.', {
      reason: 'not_editable',
      status: record.status,
    })
  }
}

/**
 * PATCH /api/v1/cars/:id — edits a car (own or the business's). Only the given fields change
 * (''/null clears optional ones). The status stays as it is: a published car stays published.
 * A new variant re-derives the title and the specs not given. Audit 'listing.edited' past draft.
 */
export function updateCar(
  id: ID,
  patch: CarPatchInput,
  options: SaveListingOptions = {},
): Promise<ApiResponse<SellerCarView>> {
  return call('listings.updateCar', async () => {
    const carId = parseInput(idSchema, id)
    const value = parseInput(carPatchSchema, patch)
    const { draftId } = parseInput(optionsSchema, options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const record = ownedRecord(db, actor, { listingType: 'car', listingId: carId }) as CarListing
    assertEditable(record)
    const next: CarListing = { ...record }
    if (value.businessId !== undefined && value.businessId !== record.businessId) {
      next.businessId = resolveBusinessId(db, actor, value.businessId)
    }
    const variantId = value.variantId ?? record.variantId
    const year = value.year ?? record.year
    const vehicle = resolveCarVehicle(db, variantId, year)
    if (value.variantId && value.variantId !== record.variantId) {
      next.variantId = vehicle.variant.id
      next.title = carTitle(vehicle)
    }
    next.year = year
    Object.assign(next, carSpecs(value, vehicle, record))
    if (value.hp === null) delete next.hp
    if (value.cylinders === null) delete next.cylinders
    if (value.batteryKwh === null) delete next.batteryKwh
    const simple = [
      'mileageKm',
      'price',
      'negotiable',
      'financeAvailable',
      'tradeInAccepted',
      'condition',
      'doors',
      'seats',
      'exteriorColour',
      'interiorColour',
      'steering',
      'originCountry',
      'importStatus',
      'customsCleared',
      'accidentHistory',
      'serviceHistory',
      'previousOwners',
      'viewingLocation',
    ] as const
    for (const key of simple) {
      if (value[key] !== undefined) (next as unknown as Record<string, unknown>)[key] = value[key]
    }
    if (value.locationId !== undefined) {
      checkLocation(db, value.locationId, 'locationId')
      next.locationId = value.locationId
    }
    if (value.description !== undefined) next.description = localized(value.description)
    if (value.knownIssues !== undefined) next.knownIssues = localized(value.knownIssues)
    setOptional(next, 'vatInfo', value.vatInfo)
    setOptional(next, 'vinPrivate', value.vinPrivate)
    setOptional(next, 'plateNumberPrivate', value.plateNumberPrivate)
    setOptional(next, 'videoUrl', value.videoUrl)
    if (value.inspection === null) delete next.inspection
    else if (value.inspection) {
      next.inspection = { ...value.inspection, summary: localized(value.inspection.summary) }
    }
    if (value.media !== undefined) next.media = normalizeMedia(value.media, `${next.title} ${year}`)
    next.updatedAt = nowIso()
    const draft = ownDraftId(db, actor, draftId)
    write((w) => {
      w.upsert('cars', next)
      if (record.status !== 'draft') {
        w.appendAudit(
          auditEntry({
            actorUserId: actor.userId,
            action: 'listing.edited',
            targetType: 'car',
            targetId: record.id,
            meta: { status: record.status, fields: Object.keys(value).length },
          }),
        )
      }
      if (draft) w.discard('drafts', draft)
    })
    return ok(sellerListingView(await getDb(), actor, 'car', next))
  })
}

// ---- parts -----------------------------------------------------------------------------------

function checkCategory(db: Db, categoryId: ID, subcategoryId: ID | undefined): void {
  const index = dbIndex(db)
  const category = index.categoryById.get(categoryId)
  if (!category || category.parentId !== null) {
    invalid('unknown_category', 'categoryId', 'Choose a category.')
  }
  if (subcategoryId && index.categoryById.get(subcategoryId)?.parentId !== categoryId) {
    invalid('unknown_subcategory', 'subcategoryId', 'Choose a subcategory of this category.')
  }
}

function checkFitments(
  db: Db,
  fitments: readonly {
    variantId: ID
    yearFrom: number
    yearTo: number
    notes?: string
    source?: Fitment['source']
  }[],
  context: { businessId?: ID; catalogPartId?: ID },
): Fitment[] {
  const index = dbIndex(db)
  const verified =
    context.businessId !== undefined &&
    index.businessById.get(context.businessId)?.verification.status === 'verified'
  return fitments.map((f, i): Fitment => {
    if (!index.catalogue.variantById.has(f.variantId)) {
      invalid('unknown_variant', `fitments.${i}.variantId`, 'Choose a vehicle.')
    }
    const source = f.source ?? 'seller_provided'
    if (source === 'verified_supplier' && !verified) {
      invalid(
        'fitment_source',
        `fitments.${i}.source`,
        'Only verified businesses can use this source.',
      )
    }
    if (source === 'manufacturer_catalogue' && !context.catalogPartId) {
      invalid('fitment_source', `fitments.${i}.source`, 'Link a catalogue part to use this source.')
    }
    return {
      variantId: f.variantId,
      yearFrom: f.yearFrom,
      yearTo: f.yearTo,
      source,
      ...(f.notes ? { notes: f.notes } : {}),
    }
  })
}

function checkPartMoney(value: PartPatchInput, priceCurrency: string): void {
  if (value.wholesalePrice && value.wholesalePrice.currency !== priceCurrency) {
    invalid('currency_mismatch', 'wholesalePrice.currency', 'Use the same currency as the price.')
  }
}

function deliveryOf(value: PartFieldsInput['delivery']): PartListing['delivery'] {
  if (!value) return { available: false }
  return {
    available: value.available,
    ...(value.available && value.fee ? { fee: value.fee } : {}),
    ...(value.available && value.etaHours ? { etaHours: value.etaHours } : {}),
  }
}

/**
 * POST /api/v1/parts — creates a part listing as 'draft'. Derives slug, ref (next free PX-
 * number) and SKU (the ref when none is given); stockUpdatedAt = now. Fitment sources default to
 * seller_provided; 'verified_supplier' needs a verified business and 'manufacturer_catalogue' a
 * linked catalogue part. Validation reasons: unknown_category, unknown_subcategory,
 * unknown_variant, fitment_source, currency_mismatch, unknown_location.
 */
export function createPart(
  input: PartFieldsInput,
  options: SaveListingOptions = {},
): Promise<ApiResponse<SellerPartView>> {
  return call('listings.createPart', async () => {
    const value = parseInput(partFieldsSchema, input)
    const { draftId } = parseInput(optionsSchema, options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const businessId = resolveBusinessId(db, actor, value.businessId)
    const subcategoryId = opt(value.subcategoryId)
    const catalogPartId = opt(value.catalogPartId)
    checkCategory(db, value.categoryId, subcategoryId)
    if (catalogPartId && !db.partCatalog.some((c) => c.id === catalogPartId)) {
      invalid('unknown_catalog_part', 'catalogPartId', 'Unknown catalogue part.')
    }
    checkLocation(db, value.pickupLocationId, 'pickupLocationId')
    checkPartMoney(value, value.price.currency)
    const fitments = checkFitments(db, value.fitments ?? [], {
      ...(businessId ? { businessId } : {}),
      ...(catalogPartId ? { catalogPartId } : {}),
    })
    const at = nowIso()
    const ref = nextRef(db, 'part')
    const name = { en: value.name.en, ...(value.name.rw ? { rw: value.name.rw } : {}) }
    const part: PartListing = {
      id: uniqueId(db, 'part', ref),
      ref,
      slug: uniqueSlug(db, 'part', `${value.brand} ${name.en} ${value.oemNumber} ${ref}`),
      sellerUserId: actor.userId,
      ...(businessId ? { businessId } : {}),
      ...(catalogPartId ? { catalogPartId } : {}),
      categoryId: value.categoryId,
      ...(subcategoryId ? { subcategoryId } : {}),
      name,
      brand: value.brand,
      oemNumber: value.oemNumber,
      altNumbers: value.altNumbers ?? [],
      description: localized(value.description),
      condition: value.condition,
      origin: value.origin,
      authenticity: value.authenticity,
      countryOfManufacture: value.countryOfManufacture,
      warrantyMonths: value.warrantyMonths ?? 0,
      returnPolicy: value.returnPolicy ?? 'none',
      price: value.price,
      minOrderQty: value.minOrderQty ?? 1,
      quantity: value.quantity,
      sku: opt(value.sku) ?? ref,
      stockUpdatedAt: at,
      bulkAvailable: value.bulkAvailable ?? false,
      media: normalizeMedia(value.media ?? [], name.en),
      pickupLocationId: value.pickupLocationId,
      delivery: deliveryOf(value.delivery),
      universalFit: value.universalFit ?? false,
      fitments,
      status: 'draft',
      statusHistory: [{ from: null, to: 'draft', byUserId: actor.userId, at }],
      views: 0,
      contactTaps: 0,
      createdAt: at,
      updatedAt: at,
    }
    setOptional(part, 'barcode', value.barcode)
    if (value.wearNotes && hasText(localized(value.wearNotes)))
      part.wearNotes = localized(value.wearNotes)
    setOptional(part, 'wholesalePrice', value.wholesalePrice)
    setOptional(part, 'discountPct', value.discountPct)
    const draft = ownDraftId(db, actor, draftId)
    write((w) => {
      w.upsert('parts', part)
      if (draft) w.discard('drafts', draft)
    })
    return ok(sellerListingView(await getDb(), actor, 'part', part))
  })
}

/**
 * PATCH /api/v1/parts/:id — edits a part (own or the business's); only the given fields change.
 * The status stays (a published part stays published); a quantity change also stamps
 * stockUpdatedAt (use updateStock for the stock switch). Audit 'listing.edited' past draft.
 */
export function updatePart(
  id: ID,
  patch: PartPatchInput,
  options: SaveListingOptions = {},
): Promise<ApiResponse<SellerPartView>> {
  return call('listings.updatePart', async () => {
    const partId = parseInput(idSchema, id)
    const value = parseInput(partPatchSchema, patch)
    const { draftId } = parseInput(optionsSchema, options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const record = ownedRecord(db, actor, { listingType: 'part', listingId: partId }) as PartListing
    assertEditable(record)
    const next: PartListing = { ...record }
    if (value.businessId !== undefined && value.businessId !== record.businessId) {
      next.businessId = resolveBusinessId(db, actor, value.businessId)
    }
    const categoryId = value.categoryId ?? record.categoryId
    const subcategoryId =
      value.subcategoryId !== undefined ? opt(value.subcategoryId) : record.subcategoryId
    if (value.categoryId !== undefined || value.subcategoryId !== undefined) {
      checkCategory(db, categoryId, subcategoryId)
      next.categoryId = categoryId
      if (subcategoryId) next.subcategoryId = subcategoryId
      else delete next.subcategoryId
    }
    if (value.catalogPartId !== undefined) {
      const catalogPartId = opt(value.catalogPartId)
      if (catalogPartId && !db.partCatalog.some((c) => c.id === catalogPartId)) {
        invalid('unknown_catalog_part', 'catalogPartId', 'Unknown catalogue part.')
      }
      setOptional(next, 'catalogPartId', value.catalogPartId)
    }
    if (value.name)
      next.name = { en: value.name.en, ...(value.name.rw ? { rw: value.name.rw } : {}) }
    const price = value.price ?? record.price
    checkPartMoney(value, price.currency)
    const simple = [
      'brand',
      'oemNumber',
      'altNumbers',
      'condition',
      'origin',
      'authenticity',
      'countryOfManufacture',
      'warrantyMonths',
      'returnPolicy',
      'price',
      'minOrderQty',
      'bulkAvailable',
      'universalFit',
    ] as const
    for (const key of simple) {
      if (value[key] !== undefined) (next as unknown as Record<string, unknown>)[key] = value[key]
    }
    if (value.quantity !== undefined && value.quantity !== record.quantity) {
      next.quantity = value.quantity
      next.stockUpdatedAt = nowIso()
    }
    if (value.description !== undefined) next.description = localized(value.description)
    if (value.wearNotes !== undefined) {
      const notes = localized(value.wearNotes)
      if (hasText(notes)) next.wearNotes = notes
      else delete next.wearNotes
    }
    setOptional(next, 'barcode', value.barcode)
    setOptional(next, 'sku', value.sku === '' || value.sku === null ? undefined : value.sku)
    setOptional(next, 'wholesalePrice', value.wholesalePrice)
    setOptional(next, 'discountPct', value.discountPct)
    if (value.pickupLocationId !== undefined) {
      checkLocation(db, value.pickupLocationId, 'pickupLocationId')
      next.pickupLocationId = value.pickupLocationId
    }
    if (value.delivery !== undefined) next.delivery = deliveryOf(value.delivery)
    if (value.fitments !== undefined) {
      next.fitments = checkFitments(db, value.fitments, {
        ...(next.businessId ? { businessId: next.businessId } : {}),
        ...(next.catalogPartId ? { catalogPartId: next.catalogPartId } : {}),
      })
    }
    if (value.media !== undefined) next.media = normalizeMedia(value.media, next.name.en)
    next.updatedAt = nowIso()
    const draft = ownDraftId(db, actor, draftId)
    write((w) => {
      w.upsert('parts', next)
      if (record.status !== 'draft') {
        w.appendAudit(
          auditEntry({
            actorUserId: actor.userId,
            action: 'listing.edited',
            targetType: 'part',
            targetId: record.id,
            meta: { status: record.status, fields: Object.keys(value).length },
          }),
        )
      }
      if (draft) w.discard('drafts', draft)
    })
    return ok(sellerListingView(await getDb(), actor, 'part', next))
  })
}

// ---- submission and status -------------------------------------------------------------------

/** What is still missing before a listing can be submitted (empty = complete). */
export function missingForSubmission(
  listingType: ListingType,
  listing: AnyListingRecord,
): string[] {
  const missing: string[] = []
  if (listingType === 'car') {
    const car = listing as CarListing
    if (car.media.length < LISTING_PHOTO_LIMITS.car.min) missing.push('photos')
    if (!hasText(car.description)) missing.push('description')
  } else {
    const part = listing as PartListing
    if (part.media.length < LISTING_PHOTO_LIMITS.part.min) missing.push('photos')
    if (!part.universalFit && part.fitments.length === 0) missing.push('fitment')
  }
  return missing
}

/** The seller (or the business, for business listings) passed review before. */
function hasApprovedListing(db: Db, listing: AnyListingRecord): boolean {
  const sameOwner = (other: AnyListingRecord) =>
    other.id !== listing.id &&
    APPROVED.includes(other.status) &&
    (listing.businessId
      ? other.businessId === listing.businessId
      : other.sellerUserId === listing.sellerUserId && !other.businessId)
  return db.cars.some(sameOwner) || db.parts.some(sameOwner)
}

/** draft / changes_requested / expired → submitted, then auto-approval when the mode allows. */
async function submitRecord(
  db: Db,
  actor: SignedInActor,
  listingType: ListingType,
  record: AnyListingRecord,
): Promise<AnyListingRecord> {
  if (!SUBMITTABLE.includes(record.status)) {
    throw fail.conflict('This listing cannot be submitted now.', {
      reason: 'invalid_transition',
      status: record.status,
    })
  }
  const missing = missingForSubmission(listingType, record)
  if (missing.length > 0) {
    throw fail.validation('This listing is not complete yet.', { reason: 'incomplete', missing })
  }
  const submitted = changeListingStatus(db, record, listingType, 'submitted', actor)
  if (db.settings.moderationMode === 'new_sellers_only' && hasApprovedListing(db, record)) {
    return changeListingStatus(await getDb(), submitted, listingType, 'published', 'system', {
      meta: { rule: 'new_sellers_only' },
    })
  }
  return submitted
}

/**
 * POST /api/v1/{cars|parts}/:id/submit — submits a draft, a listing with changes requested, or an
 * expired one for review. Validation { reason: 'incomplete', missing: ['photos', 'description',
 * 'fitment'] } when not complete (cars need 4–20 photos and a description; parts a photo and
 * fitment rows or universal fit). In "new sellers only" mode a known seller's listing is
 * published at once (status 'published' in the response, audit 'listing.auto_approved').
 */
export function submit<T extends ListingType>(
  ref: RefOf<T>,
): Promise<ApiResponse<SellerListingOf<T>>> {
  return call('listings.submit', async () => {
    const value = parseInput(listingRefSchema, ref)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const record = ownedRecord(db, actor, value)
    const result = await submitRecord(db, actor, value.listingType, record)
    return ok(sellerListingView(await getDb(), actor, ref.listingType, result))
  })
}

export type SellerStatusTarget = z.infer<typeof sellerStatusTargetSchema>

function changeOne(
  db: Db,
  actor: SignedInActor,
  ref: ListingRef,
  to: SellerStatusTarget,
): AnyListingRecord {
  const record = ownedRecord(db, actor, ref)
  if (to === 'out_of_stock' && ref.listingType === 'car') {
    throw fail.conflict('Only parts can be marked out of stock.', { reason: 'parts_only' })
  }
  return changeListingStatus(db, record, ref.listingType, to, actor)
}

/**
 * POST /api/v1/{cars|parts}/:id/status — owner status changes from the inventory: pause,
 * resume ('published' from paused or out of stock), mark sold, archive, out of stock (parts).
 * Conflict { reason: 'invalid_transition' } for a move the workflow does not allow.
 */
export function changeStatus<T extends ListingType>(
  ref: RefOf<T>,
  to: SellerStatusTarget,
): Promise<ApiResponse<SellerListingOf<T>>> {
  return call('listings.changeStatus', async () => {
    const value = parseInput(listingRefSchema, ref)
    const target = parseInput(sellerStatusTargetSchema, to)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const updated = changeOne(db, actor, value, target)
    return ok(sellerListingView(await getDb(), actor, ref.listingType, updated))
  })
}

/**
 * POST /api/v1/{cars|parts}/:id/renew —
 * - expired: resubmitted for review (same as submit(), including auto-approval);
 * - published and expiring within RENEW_WINDOW_DAYS: expiresAt is extended by the admin setting
 *   listingExpiryDays, counted from the later of now and the current expiry (audit
 *   'listing.edited' with meta.renewed). The listing stays published.
 * Conflict { reason: 'not_renewable' } otherwise.
 */
export function renew<T extends ListingType>(
  ref: RefOf<T>,
): Promise<ApiResponse<SellerListingOf<T>>> {
  return call('listings.renew', async () => {
    const value = parseInput(listingRefSchema, ref)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const record = ownedRecord(db, actor, value)
    const now = nowMs()
    if (record.status === 'expired') {
      const result = await submitRecord(db, actor, value.listingType, record)
      return ok(sellerListingView(await getDb(), actor, ref.listingType, result))
    }
    if (!isRenewable(record, now) || !record.expiresAt) {
      throw fail.conflict('This listing does not need renewing yet.', { reason: 'not_renewable' })
    }
    const from = Math.max(now, Date.parse(record.expiresAt))
    const expiresAt = new Date(from + db.settings.listingExpiryDays * DAY).toISOString()
    const next = { ...record, expiresAt, updatedAt: nowIso() }
    write((w) => {
      if (value.listingType === 'car') w.upsert('cars', next as CarListing)
      else w.upsert('parts', next as PartListing)
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'listing.edited',
          targetType: value.listingType,
          targetId: record.id,
          meta: { renewed: true, expiresAt },
        }),
      )
    })
    return ok(sellerListingView(await getDb(), actor, ref.listingType, next))
  })
}

export interface StockUpdate {
  quantity?: number
  /** the inventory stock switch */
  inStock?: boolean
}

/**
 * PATCH /api/v1/parts/:id/stock — the inventory quantity stepper and stock switch.
 * stockUpdatedAt = now. Status follows: quantity 0 (or inStock false) moves a published part to
 * out_of_stock; a quantity above 0 (or inStock true) moves an out-of-stock part back to
 * published. inStock wins when both are given. Other statuses keep their status.
 */
export function updateStock(partId: ID, input: StockUpdate): Promise<ApiResponse<SellerPartView>> {
  return call('listings.updateStock', async () => {
    const id = parseInput(idSchema, partId)
    const value = parseInput(stockUpdateSchema, input)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const record = ownedRecord(db, actor, { listingType: 'part', listingId: id }) as PartListing
    assertEditable(record)
    const at = nowIso()
    const next: PartListing = {
      ...record,
      quantity: value.quantity ?? record.quantity,
      stockUpdatedAt: at,
      updatedAt: at,
    }
    let target: 'published' | 'out_of_stock' | null = null
    if (value.inStock !== undefined) target = value.inStock ? 'published' : 'out_of_stock'
    else if (value.quantity !== undefined)
      target = value.quantity === 0 ? 'out_of_stock' : 'published'
    const moves =
      (target === 'out_of_stock' && record.status === 'published') ||
      (target === 'published' && record.status === 'out_of_stock')
    const saved = moves && target ? changeListingStatus(db, next, 'part', target, actor) : next
    if (!moves) write((w) => w.upsert('parts', next))
    return ok(sellerListingView(await getDb(), actor, 'part', saved))
  })
}

const bulkSchema = z.array(listingRefSchema).min(1).max(100)

/**
 * POST /api/v1/me/listings/status — the same owner status change on many listings. Each row
 * succeeds or fails on its own: [{ listingType, listingId, ok, status } | { …, ok: false, code,
 * reason, message }].
 */
export function bulkChangeStatus(
  refs: readonly ListingRef[],
  to: SellerStatusTarget,
): Promise<ApiResponse<BulkStatusResult[]>> {
  return call('listings.bulkChangeStatus', async () => {
    const list = parseInput(bulkSchema, refs)
    const target = parseInput(sellerStatusTargetSchema, to)
    requireSeller(getActor(await getDb()))
    const results: BulkStatusResult[] = []
    for (const ref of list) {
      try {
        const db = await getDb()
        const actor = requireSeller(getActor(db))
        const updated = changeOne(db, actor, ref, target)
        results.push({ ...ref, ok: true, status: updated.status })
      } catch (error) {
        if (!isApiError(error)) throw error
        results.push({
          ...ref,
          ok: false,
          code: error.code,
          ...(error.reason ? { reason: error.reason } : {}),
          message: error.message,
        })
      }
    }
    return ok(results)
  })
}
