import { z } from 'zod'
import { kigaliDateKey } from '@/lib/dates'
import {
  AUDIT_ACTIONS,
  type ApiMeta,
  type AuditAction,
  type AuditLog,
  type AuditTargetType,
  type ID,
  type Paginated,
} from '@/types'
import { call, paged, parseInput } from '../api'
import { dbIndex, type Db } from '../db'
import { listingTitle } from '../views'
import { fold, staffContext } from './shared'
import type { AdminAuditRow, AuditActor } from './types'

/**
 * Audit log (BRIEF §9 /admin "Audit log"): admin only (section "audit"). Newest first, 50 per
 * page, with the actor's name and a readable target label. Filters: action, actor, target type,
 * date range (Kigali dates "YYYY-MM-DD" inclusive, or ISO date-times) and free text.
 */

export const AUDIT_PAGE_SIZE = 50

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

function targetLabel(db: Db, entry: AuditLog): string {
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
    default:
      return entry.targetId
  }
}

function actorOf(db: Db, id: AuditLog['actorUserId']): AuditActor {
  if (id === 'system') return { kind: 'system' }
  const user = dbIndex(db).userById.get(id)
  return { kind: 'user', id, name: user?.name ?? '', ...(user ? { role: user.role } : {}) }
}

function inRange(createdAt: string, from?: string, to?: string): boolean {
  const day = kigaliDateKey(createdAt)
  const time = Date.parse(createdAt)
  if (from && (from.length === 10 ? day < from : time < Date.parse(from))) return false
  if (to && (to.length === 10 ? day > to : time > Date.parse(to))) return false
  return true
}

/** GET /api/v1/admin/audit-logs?action=&actor=&targetType=&from=&to=&q=&page= — { data, meta }. */
export function list(input: AuditQuery = {}): Promise<Paginated<AdminAuditRow>> {
  return call('admin.audit.list', async () => {
    const value = parseInput(listSchema, input)
    const { db } = await staffContext('audit')
    const q = fold(value.q).trim()
    const rows = db.auditLogs
      .map((entry, order) => ({ entry, order }))
      .filter(
        ({ entry }) =>
          (!value.action || entry.action === value.action) &&
          (!value.actorUserId || entry.actorUserId === value.actorUserId) &&
          (!value.targetType || entry.targetType === value.targetType) &&
          inRange(entry.createdAt, value.from, value.to),
      )
      .map(({ entry, order }) => ({
        order,
        row: {
          ...entry,
          actor: actorOf(db, entry.actorUserId),
          targetLabel: targetLabel(db, entry),
        } as AdminAuditRow,
      }))
      .filter(
        ({ row }) =>
          !q ||
          [
            row.action,
            row.targetId,
            row.targetLabel,
            row.reason,
            row.actor.kind === 'user' ? row.actor.name : 'system',
          ].some((field) => fold(field).includes(q)),
      )
      .sort(
        (a, b) => Date.parse(b.row.createdAt) - Date.parse(a.row.createdAt) || b.order - a.order,
      )
      .map(({ row }) => row)
    const total = rows.length
    const lastPage = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE))
    const page = Math.min(value.page, lastPage)
    const meta: ApiMeta = { page, pageSize: AUDIT_PAGE_SIZE, total }
    return paged({ data: rows.slice((page - 1) * AUDIT_PAGE_SIZE, page * AUDIT_PAGE_SIZE), meta })
  })
}
