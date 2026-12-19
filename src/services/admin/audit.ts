import { z } from 'zod'
import { DAY, nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import type { AdminSection } from '@/lib/permissions'
import {
  AUDIT_ACTIONS,
  type ApiMeta,
  type ApiResponse,
  type AuditAction,
  type AuditLog,
  type AuditTargetType,
  type ID,
  type Paginated,
} from '@/types'
import { call, ok, paged, parseInput } from '../api'
import { dbIndex, type Db } from '../db'
import { listingTitle } from '../views'
import { fold, staffContext } from './shared'
import type { AdminAuditRow, AuditActor, AuditFacets } from './types'

/**
 * Audit log (BRIEF §9 /admin "Audit log"): admins and the owner holding 'audit.view' (section
 * "audit"). Newest first, 50 per page, with the actor's name and a readable target label. Filters:
 * action, actor, target type, date range (Kigali dates "YYYY-MM-DD" inclusive, or ISO date-times)
 * and free text.
 *
 * Security log (owner only, section "security-log"): the same list restricted to SECURITY_ACTIONS,
 * the sensitive actions: role and permission changes, staff invitations, sensitive settings,
 * suspensions, private document openings and VIN / plate views.
 */

export const AUDIT_PAGE_SIZE = 50

/** Sensitive actions shown in the owner's security log. */
export const SECURITY_ACTIONS = [
  'user.role_changed',
  'staff.invited',
  'staff.permissions_changed',
  'settings.sensitive_updated',
  'user.suspended',
  'user.reinstated',
  'business.suspended',
  'business.reinstated',
  'verification.document_opened',
  'listing.private_viewed',
] as const satisfies readonly AuditAction[]

const SECURITY = new Set<AuditAction>(SECURITY_ACTIONS)

const TARGET_TYPES = [
  'car',
  'part',
  'report',
  'verification_case',
  'user',
  'business',
  'vehicle_make',
  'vehicle_model',
  'vehicle_variant',
  'part_category',
  'part_catalog_entry',
  'promotion',
  'translation',
  'settings',
  'review',
] as const satisfies readonly AuditTargetType[]

const dateOrDateTime = z.union([z.iso.date(), z.iso.datetime({ offset: true })])

const listSchema = z.object({
  action: z.enum(AUDIT_ACTIONS).optional(),
  actorUserId: z.string().trim().min(1).max(120).optional(),
  targetType: z.enum(TARGET_TYPES).optional(),
  from: dateOrDateTime.optional(),
  to: dateOrDateTime.optional(),
  q: z.string().trim().max(100).optional(),
  page: z.number().int().min(1).max(10_000).default(1),
})

export interface AuditQuery {
  action?: AuditAction
  /** a user id, or 'system' */
  actorUserId?: ID
  targetType?: AuditTargetType
  /** "2026-12-01" (Kigali day, inclusive) or an ISO date-time */
  from?: string
  /** "2026-12-11" (Kigali day, inclusive) or an ISO date-time */
  to?: string
  /** matches the action, target id or label, reason and actor name */
  q?: string
  page?: number
}

/** A readable name for the target of an entry: listing title and ref, person, business, … */
export function targetLabel(db: Db, entry: AuditLog): string {
  const index = dbIndex(db)
  switch (entry.targetType) {
    case 'car': {
      const car = index.carById.get(entry.targetId)
      return car ? `${listingTitle(car)} (${car.ref})` : entry.targetId
    }
    case 'part': {
      const part = index.partById.get(entry.targetId)
      return part ? `${listingTitle(part)} (${part.ref})` : entry.targetId
    }
    case 'user':
      return index.userById.get(entry.targetId)?.name ?? entry.targetId
    case 'business':
      return index.businessById.get(entry.targetId)?.name ?? entry.targetId
    case 'vehicle_make':
      return index.catalogue.makeById.get(entry.targetId)?.name ?? entry.targetId
    case 'vehicle_model': {
      const model = index.catalogue.modelById.get(entry.targetId)
      return model ? `${model.name} (${model.generation})` : entry.targetId
    }
    case 'vehicle_variant':
      return index.catalogue.variantById.get(entry.targetId)?.trim ?? entry.targetId
    case 'part_category':
      return index.categoryById.get(entry.targetId)?.name.en ?? entry.targetId
    case 'part_catalog_entry': {
      const e = db.partCatalog.find((x) => x.id === entry.targetId)
      return e ? `${e.brand} ${e.oemNumber}` : entry.targetId
    }
    case 'review': {
      const review = db.reviews.find((r) => r.id === entry.targetId)
      return review
        ? `${review.reviewerName} → ${index.businessById.get(review.businessId)?.name ?? ''}`
        : entry.targetId
    }
    case 'verification_case': {
      const kase = db.verificationCases.find((c) => c.id === entry.targetId)
      if (!kase) return entry.targetId
      return (
        (kase.subjectType === 'business'
          ? index.businessById.get(kase.subjectId)?.name
          : index.userById.get(kase.subjectId)?.name) ?? entry.targetId
      )
    }
    case 'report': {
      const report = db.reports.find((r) => r.id === entry.targetId)
      if (!report) return entry.targetId
      const listing =
        report.listingType === 'car'
          ? index.carById.get(report.listingId)
          : index.partById.get(report.listingId)
      return listing ? `${listingTitle(listing)} (${listing.ref})` : entry.targetId
    }
    case 'promotion': {
      const promotion = db.promotions.find((p) => p.id === entry.targetId)
      if (!promotion) return entry.targetId
      const listing =
        promotion.listingType === 'car'
          ? index.carById.get(promotion.listingId)
          : index.partById.get(promotion.listingId)
      return listing ? `${listingTitle(listing)} (${listing.ref})` : entry.targetId
    }
    default:
      return entry.targetId
  }
}

function actorOf(db: Db, id: AuditLog['actorUserId']): AuditActor {
  if (id === 'system') return { kind: 'system' }
  const user = dbIndex(db).userById.get(id)
  return { kind: 'user', id, name: user?.name ?? '', ...(user ? { role: user.role } : {}) }
}

function toRow(db: Db, entry: AuditLog): AdminAuditRow {
  return { ...entry, actor: actorOf(db, entry.actorUserId), targetLabel: targetLabel(db, entry) }
}

function inRange(createdAt: string, from?: string, to?: string): boolean {
  const day = kigaliDateKey(createdAt)
  const time = Date.parse(createdAt)
  if (from && (from.length === 10 ? day < from : time < Date.parse(from))) return false
  if (to && (to.length === 10 ? day > to : time > Date.parse(to))) return false
  return true
}

/** Newest first; entries written at the same time keep their write order (latest first). */
function newestFirst(entries: readonly AuditLog[]): AuditLog[] {
  return entries
    .map((entry, order) => ({ entry, order }))
    .sort(
      (a, b) =>
        Date.parse(b.entry.createdAt) - Date.parse(a.entry.createdAt) || b.order - a.order,
    )
    .map(({ entry }) => entry)
}

/** The latest entries about one target (user or business detail sheets). */
export function auditRowsAbout(
  db: Db,
  targetType: AuditTargetType,
  targetId: ID,
  limit: number,
): AdminAuditRow[] {
  return newestFirst(
    db.auditLogs.filter((e) => e.targetType === targetType && e.targetId === targetId),
  )
    .slice(0, limit)
    .map((entry) => toRow(db, entry))
}

function query(
  db: Db,
  value: z.output<typeof listSchema>,
  scope: (entry: AuditLog) => boolean,
): Paginated<AdminAuditRow> {
  const q = fold(value.q).trim()
  const rows = newestFirst(
    db.auditLogs.filter(
      (entry) =>
        scope(entry) &&
        (!value.action || entry.action === value.action) &&
        (!value.actorUserId || entry.actorUserId === value.actorUserId) &&
        (!value.targetType || entry.targetType === value.targetType) &&
        inRange(entry.createdAt, value.from, value.to),
    ),
  )
    .map((entry) => toRow(db, entry))
    .filter(
      (row) =>
        !q ||
        [
          row.action,
          row.targetId,
          row.targetLabel,
          row.reason,
          row.actor.kind === 'user' ? row.actor.name : 'system',
        ].some((field) => fold(field).includes(q)),
    )
  const total = rows.length
  const lastPage = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE))
  const page = Math.min(value.page, lastPage)
  const meta: ApiMeta = { page, pageSize: AUDIT_PAGE_SIZE, total }
  return paged({ data: rows.slice((page - 1) * AUDIT_PAGE_SIZE, page * AUDIT_PAGE_SIZE), meta })
}

/** GET /api/v1/admin/audit-logs?action=&actor=&targetType=&from=&to=&q=&page= — { data, meta }. */
export function list(input: AuditQuery = {}): Promise<Paginated<AdminAuditRow>> {
  return call('admin.audit.list', async () => {
    const value = parseInput(listSchema, input)
    const { db } = await staffContext('audit', 'audit.view')
    return query(db, value, () => true)
  })
}

/** GET /api/v1/admin/security-log — the audit log restricted to SECURITY_ACTIONS (owner only). */
export function securityLog(input: AuditQuery = {}): Promise<Paginated<AdminAuditRow>> {
  return call('admin.audit.securityLog', async () => {
    const value = parseInput(listSchema, input)
    const { db } = await staffContext('security-log')
    return query(db, value, (entry) => SECURITY.has(entry.action))
  })
}

const facetsSchema = z.object({ scope: z.enum(['audit', 'security']).default('audit') })

/**
 * GET /api/v1/admin/audit-logs/facets?scope=audit|security — the actors, actions and target types
 * present in the log (for the filters); the security scope adds 30-day counts.
 */
export function facets(input: { scope?: 'audit' | 'security' } = {}): Promise<ApiResponse<AuditFacets>> {
  return call('admin.audit.facets', async () => {
    const { scope } = parseInput(facetsSchema, input)
    const section: AdminSection = scope === 'security' ? 'security-log' : 'audit'
    const { db } = await staffContext(section, scope === 'security' ? undefined : 'audit.view')
    const entries = scope === 'security' ? db.auditLogs.filter((e) => SECURITY.has(e.action)) : db.auditLogs
    const index = dbIndex(db)
    const actorIds = new Set(entries.map((e) => e.actorUserId))
    const actors = [...actorIds]
      .map((id) => {
        if (id === 'system') return { id, name: '' }
        const user = index.userById.get(id)
        return { id, name: user?.name ?? id, ...(user ? { role: user.role } : {}) }
      })
      .sort((a, b) => (a.id === 'system' ? 1 : b.id === 'system' ? -1 : a.name.localeCompare(b.name, 'en')))
    const actions = AUDIT_ACTIONS.filter((action) => entries.some((e) => e.action === action))
    const targetTypes = TARGET_TYPES.filter((type) => entries.some((e) => e.targetType === type))
    let summary: AuditFacets['summary']
    if (scope === 'security') {
      const since = nowMs() - 30 * DAY
      const recent = entries.filter((e) => Date.parse(e.createdAt) > since)
      const count = (actions: readonly AuditAction[]) =>
        recent.filter((e) => actions.includes(e.action)).length
      summary = {
        privateViews: count(['listing.private_viewed']),
        documentOpens: count(['verification.document_opened']),
        accessChanges: count(['user.role_changed', 'staff.invited', 'staff.permissions_changed', 'settings.sensitive_updated']),
        suspensions: count(['user.suspended', 'business.suspended']),
      }
    }
    return ok({ actors, actions, targetTypes, ...(summary ? { summary } : {}) })
  })
}
