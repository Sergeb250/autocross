import { z } from 'zod'
import { MINUTE, nowIso, nowMs } from '@/lib/clock'
import type {
  ApiResponse,
  Business,
  User,
  Verification,
  VerificationCase,
  VerificationCaseStatus,
  VerificationScopeKind,
} from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, getDb, write, type Db } from '../db'
import { auditEntry, notificationFor } from '../records'
import { idSchema } from '../schemas'
import type { SignedInActor } from '../session'
import { allListings, personRef, sellerKey, staffContext } from './shared'
import type {
  AdminVerificationRow,
  SignedDocumentLink,
  VerificationDecision,
  VerificationSubject,
} from './types'

/**
 * Verification cases (BRIEF §9 /admin "Verification"): moderators and admins (section
 * "verification"). Documents are private and open only through a simulated signed link that
 * expires after the owner's documentLinkMinutes (5 by default) and needs the
 * 'verification.documents' capability; every opening is audited. Decisions need
 * 'verification.decide'. Approval sets the subject's verification
 * (status, scope kind and check date), which is the public scope text ("Business registration
 * checked with RDB on …"). Staff never decide on a case about themselves or their own business.
 */

/** Default lifetime of a signed document link (the owner can change it: documentLinkMinutes). */
export const SIGNED_LINK_TTL_MS = 5 * MINUTE

const CASE_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'more_info',
] as const satisfies readonly VerificationCaseStatus[]
const OPEN: ReadonlySet<VerificationCaseStatus> = new Set(['pending', 'more_info'])

const BUSINESS_SCOPES = [
  'business_registration',
  'business_registration_premises',
] as const satisfies readonly VerificationScopeKind[]

function subjectOf(db: Db, kase: VerificationCase): { business?: Business; user?: User } {
  const index = dbIndex(db)
  if (kase.subjectType === 'business') {
    const business = index.businessById.get(kase.subjectId)
    return business ? { business } : {}
  }
  const user = index.userById.get(kase.subjectId)
  return user ? { user } : {}
}

function publishedCount(db: Db, key: string): number {
  return allListings(db).filter(
    (e) => e.listing.status === 'published' && sellerKey(e.listing) === key,
  ).length
}

function subjectSummary(db: Db, kase: VerificationCase): VerificationSubject {
  const index = dbIndex(db)
  const { business, user } = subjectOf(db, kase)
  if (business) {
    const location = index.locationById.get(business.locationId)
    return {
      kind: 'business',
      id: business.id,
      name: business.name,
      businessType: business.type,
      owner: personRef(db, business.ownerUserId),
      phone: business.phone,
      locationId: business.locationId,
      ...(location?.district ? { district: location.district } : {}),
      verification: business.verification,
      joinedAt: business.joinedAt,
      status: business.status,
      activeListings: publishedCount(db, business.id),
      ...(business.tin ? { tin: business.tin } : {}),
    }
  }
  if (user) {
    const location = index.locationById.get(user.locationId)
    return {
      kind: 'user',
      id: user.id,
      name: user.name,
      owner: { id: user.id, name: user.name },
      phone: user.phone,
      locationId: user.locationId,
      ...(location?.district ? { district: location.district } : {}),
      verification: user.verification ?? { status: 'unverified' },
      joinedAt: user.createdAt,
      status: user.status,
      activeListings: publishedCount(db, user.id),
    }
  }
  return {
    kind: kase.subjectType,
    id: kase.subjectId,
    name: '',
    owner: { id: '', name: '' },
    phone: '',
    locationId: '',
    verification: { status: 'unverified' },
    joinedAt: kase.createdAt,
    status: 'active',
    activeListings: 0,
  }
}

function row(db: Db, kase: VerificationCase): AdminVerificationRow {
  return {
    ...kase,
    documents: kase.documents.map((d) => ({ ...d })),
    subject: subjectSummary(db, kase),
    ...(kase.reviewerId ? { reviewer: personRef(db, kase.reviewerId) } : {}),
  }
}

const listSchema = z.object({ status: z.enum(CASE_STATUSES).optional() })

/**
 * GET /api/v1/admin/verification-cases?status= — cases with a subject summary (business or
 * individual seller, owner, phone, district, current verification, published listings, TIN).
 * Pending and more-info cases first (oldest first), then decided ones (newest decision first).
 * Document names are listed; their content only opens through openDocument().
 */
export function list(
  input: { status?: VerificationCaseStatus } = {},
): Promise<ApiResponse<AdminVerificationRow[]>> {
  return call('admin.verification.list', async () => {
    const { status } = parseInput(listSchema, input)
    const { db } = await staffContext('verification')
    const rows = db.verificationCases
      .filter((kase) => !status || kase.status === status)
      .sort((a, b) => {
        const openA = OPEN.has(a.status)
        const openB = OPEN.has(b.status)
        if (openA !== openB) return openA ? -1 : 1
        if (openA) return Date.parse(a.createdAt) - Date.parse(b.createdAt)
        return Date.parse(b.decidedAt ?? b.createdAt) - Date.parse(a.decidedAt ?? a.createdAt)
      })
      .map((kase) => row(db, kase))
    return ok(rows)
  })
}

const openSchema = z.object({ caseId: idSchema, index: z.number().int().min(0).max(50) })

/**
 * POST /api/v1/admin/verification-cases/:id/documents/:index/signed-link — a simulated signed
 * link "/signed/<caseId>/<fileName>?expires=<epoch seconds>" valid for documentLinkMinutes
 * (sensitive setting). Writes the audit entry 'verification.document_opened' (meta: index,
 * fileName, minutes).
 */
export function openDocument(
  caseId: string,
  index: number,
): Promise<ApiResponse<SignedDocumentLink>> {
  return call('admin.verification.openDocument', async () => {
    const value = parseInput(openSchema, { caseId, index })
    const { db, actor } = await staffContext('verification', 'verification.documents')
    const kase = db.verificationCases.find((c) => c.id === value.caseId)
    if (!kase) throw fail.notFound('Verification case')
    const document = kase.documents[value.index]
    if (!document) throw fail.notFound('Document')
    const minutes = db.settings.documentLinkMinutes > 0 ? db.settings.documentLinkMinutes : 5
    const issued = nowMs()
    const expires = issued + minutes * MINUTE
    const link: SignedDocumentLink = {
      url: `/signed/${encodeURIComponent(kase.id)}/${encodeURIComponent(document.fileName)}?expires=${Math.floor(expires / 1000)}`,
      expiresAt: new Date(expires).toISOString(),
      label: document.label,
      fileName: document.fileName,
      minutes,
    }
    write((w) =>
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'verification.document_opened',
          targetType: 'verification_case',
          targetId: kase.id,
          meta: { index: value.index, fileName: document.fileName, minutes },
          at: new Date(issued).toISOString(),
        }),
      ),
    )
    return ok(link)
  })
}

const decideSchema = z.object({
  decision: z.enum(['approve', 'reject', 'more_info']),
  note: z.string().trim().max(1000).optional(),
  /** business cases only; 'business_registration' by default */
  scopeKind: z.enum(BUSINESS_SCOPES).optional(),
})

export interface DecideVerificationInput {
  decision: VerificationDecision
  /** shown to the owner; required to reject or ask for more information */
  note?: string
  /** what was checked, for business cases (RDB registration, or registration and premises visit) */
  scopeKind?: (typeof BUSINESS_SCOPES)[number]
}

function staffIsSubject(actor: SignedInActor, kase: VerificationCase): boolean {
  if (kase.subjectType === 'user') return kase.subjectId === actor.userId
  return actor.memberships.some((m) => m.businessId === kase.subjectId)
}

/**
 * POST /api/v1/admin/verification-cases/:id/decision
 * - approve → case 'approved'; the business (or user) verification becomes
 *   { status: 'verified', scope: { kind, checkedAt: now }, verifiedAt: now } — kind is scopeKind
 *   (business_registration by default) for businesses and 'identity' for individual sellers;
 * - reject → case 'rejected', subject verification 'rejected' (note required);
 * - more_info → case 'more_info', subject verification stays 'pending' (note required).
 * The owner gets 'verification_decided' (payload { name, status: <case status> }). Audit:
 * verification.approved, or verification.rejected for reject and more_info (meta.decision tells
 * them apart). Only pending or more-info cases can be decided ('already_decided' conflict);
 * deciding on oneself or one's own business is forbidden ('self_approval').
 */
export function decide(
  caseId: string,
  input: DecideVerificationInput,
): Promise<ApiResponse<AdminVerificationRow>> {
  return call('admin.verification.decide', async () => {
    const id = parseInput(idSchema, caseId)
    const value = parseInput(decideSchema, input)
    const { db, actor } = await staffContext('verification', 'verification.decide')
    const kase = db.verificationCases.find((c) => c.id === id)
    if (!kase) throw fail.notFound('Verification case')
    if (!OPEN.has(kase.status)) {
      throw fail.conflict('This case has already been decided.', { reason: 'already_decided' })
    }
    if (staffIsSubject(actor, kase)) {
      throw fail.forbidden('Nobody can verify themselves or their own business.', {
        reason: 'self_approval',
      })
    }
    const note = value.note && value.note.length > 0 ? value.note : undefined
    if (value.decision !== 'approve' && !note) {
      throw fail.validation('A note is required.', { reason: 'reason_required' })
    }
    const { business, user } = subjectOf(db, kase)
    if (!business && !user) throw fail.notFound('Verification subject')

    const at = nowIso()
    const status: VerificationCaseStatus =
      value.decision === 'approve'
        ? 'approved'
        : value.decision === 'reject'
          ? 'rejected'
          : 'more_info'
    const verification: Verification =
      value.decision === 'approve'
        ? {
            status: 'verified',
            scope: {
              kind: business ? (value.scopeKind ?? 'business_registration') : 'identity',
              checkedAt: at,
            },
            verifiedAt: at,
          }
        : { status: value.decision === 'reject' ? 'rejected' : 'pending' }
    const updatedCase: VerificationCase = {
      ...kase,
      status,
      reviewerId: actor.userId,
      decidedAt: at,
      ...(note ? { decisionNote: note } : {}),
    }
    if (!note) delete updatedCase.decisionNote
    const ownerId = business ? business.ownerUserId : user!.id
    const name = business ? business.name : user!.name
    const notification = notificationFor({
      userId: ownerId,
      type: 'verification_decided',
      payload: { name, status, ...(note ? { note } : {}) },
      href: business ? '/dashboard/verification' : '/account',
      at,
    })
    const audit = auditEntry({
      actorUserId: actor.userId,
      action: value.decision === 'approve' ? 'verification.approved' : 'verification.rejected',
      targetType: 'verification_case',
      targetId: kase.id,
      ...(note ? { reason: note } : {}),
      meta: {
        decision: value.decision,
        subjectType: kase.subjectType,
        subjectId: kase.subjectId,
        ...(verification.scope ? { scope: verification.scope.kind } : {}),
      },
      at,
    })
    write((w) => {
      w.upsert('verificationCases', updatedCase)
      if (business) w.upsert('businesses', { ...business, verification })
      else w.upsert('users', { ...user!, verification })
      w.upsert('notifications', notification)
      w.appendAudit(audit)
    })
    return ok(row(await getDb(), updatedCase))
  })
}
