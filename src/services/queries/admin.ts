import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type {
  ID,
  ListingRef,
  ListingType,
  PromotionStatus,
  ReportStatus,
  VerificationCaseStatus,
} from '@/types'
import {
  access,
  audit,
  businesses,
  catalogue,
  dashboard,
  localization,
  promotions,
  reports,
  review,
  reviews,
  settings,
  users,
  verification,
  type AdminBusinessQuery,
  type AdminUserQuery,
  type AuditQuery,
  type DecideInput,
  type DecideVerificationInput,
  type InviteStaffInput,
  type MakeInput,
  type ModelInput,
  type PartCatalogInput,
  type PartCategoryInput,
  type ResolveReportInput,
  type SensitiveSettingInput,
  type SetPermissionsInput,
  type SettingsInput,
  type TranslationQuery,
  type UpdateTranslationInput,
  type VariantInput,
} from '../admin'
import { useServiceMutation, useSessionScope } from './core'

/**
 * Admin and moderation hooks (src/services/admin). Keys start with 'admin' and carry the session
 * scope. Every mutation invalidates all queries on success (core.ts), so queues, counters and the
 * audit log refresh after each decision. Errors are ApiErrors: forbidden (details.reason
 * 'section', 'capability', 'self_approval', 'staff_target', …), validation_error
 * ('reason_required'), conflict ('already_resolved', 'already_decided', 'slug_taken',
 * 'unchanged', …).
 */

function useAdminKey(...parts: unknown[]) {
  const scope = useSessionScope()
  return ['admin', ...parts, scope] as const
}

// ---- the signed-in staff member and sidebar counts -------------------------------------------

/** Role, effective capabilities and openable sections of the signed-in staff member. */
export function useMyAdminAccess(enabled = true) {
  const queryKey = useAdminKey('me')
  return useQuery({
    queryKey,
    queryFn: () => access.me().then((r) => r.data),
    enabled,
  })
}

/** Sidebar badges (review, returns, reports, verification, promotions) the member may see. */
export function useAdminCounts(enabled = true) {
  const queryKey = useAdminKey('counts')
  return useQuery({
    queryKey,
    queryFn: () => dashboard.counts().then((r) => r.data),
    enabled,
  })
}

// ---- dashboard and review queue --------------------------------------------------------------

export function useAdminDashboard() {
  const queryKey = useAdminKey('dashboard')
  return useQuery({ queryKey, queryFn: () => dashboard.dashboard().then((r) => r.data) })
}

export function useReviewQueue(listingType?: ListingType) {
  const queryKey = useAdminKey('reviewQueue', listingType ?? 'all')
  return useQuery({
    queryKey,
    queryFn: () => review.reviewQueue(listingType ? { listingType } : {}).then((r) => r.data),
  })
}

/** Full listing (VIN and plate only as flags) and checklist for the review panel; idle without a ref. */
export function useReviewItem(ref: ListingRef | null | undefined) {
  const queryKey = useAdminKey('reviewItem', ref?.listingType ?? null, ref?.listingId ?? null)
  return useQuery({
    queryKey,
    queryFn: () => review.reviewItem(ref!).then((r) => r.data),
    enabled: Boolean(ref),
  })
}

export function useModerationPresets() {
  const queryKey = useAdminKey('moderationPresets')
  return useQuery({
    queryKey,
    queryFn: () => review.moderationPresets().then((r) => r.data),
    staleTime: Infinity,
  })
}

/** Approve / return / reject: mutate({ listingType, listingId, decision, reason?, presetKey? }). */
export function useDecideListing() {
  return useServiceMutation(({ listingType, listingId, ...input }: ListingRef & DecideInput) =>
    review.decide({ listingType, listingId }, input).then((r) => r.data),
  )
}

/** mutate({ listingType: 'car', listingId }) → VIN and plate; the reveal is audited. */
export function useRevealPrivateFields() {
  return useServiceMutation((ref: ListingRef) => review.revealPrivate(ref).then((r) => r.data))
}

/** Cars returned because the plate in the photos did not match the plate field. */
export function usePlateChecks() {
  const queryKey = useAdminKey('plateChecks')
  return useQuery({ queryKey, queryFn: () => review.plateChecks().then((r) => r.data) })
}

// ---- reports ---------------------------------------------------------------------------------

export function useReports(status?: ReportStatus) {
  const queryKey = useAdminKey('reports', status ?? 'all')
  return useQuery({
    queryKey,
    queryFn: () => reports.list(status ? { status } : {}).then((r) => r.data),
  })
}

/** mutate({ id, action: 'dismissed' | 'taken_down' | 'seller_warned', note }) */
export function useResolveReport() {
  return useServiceMutation(({ id, ...input }: { id: ID } & ResolveReportInput) =>
    reports.resolve(id, input).then((r) => r.data),
  )
}

// ---- verification ----------------------------------------------------------------------------

export function useVerificationCases(status?: VerificationCaseStatus) {
  const queryKey = useAdminKey('verification', status ?? 'all')
  return useQuery({
    queryKey,
    queryFn: () => verification.list(status ? { status } : {}).then((r) => r.data),
  })
}

/** mutate({ caseId, index }) → a short-lived signed link (the opening is audited). */
export function useOpenVerificationDocument() {
  return useServiceMutation(({ caseId, index }: { caseId: ID; index: number }) =>
    verification.openDocument(caseId, index).then((r) => r.data),
  )
}

/** mutate({ caseId, decision: 'approve' | 'reject' | 'more_info', note?, scopeKind? }) */
export function useDecideVerification() {
  return useServiceMutation(({ caseId, ...input }: { caseId: ID } & DecideVerificationInput) =>
    verification.decide(caseId, input).then((r) => r.data),
  )
}

// ---- users and businesses --------------------------------------------------------------------

export function useAdminUsers(query: AdminUserQuery = {}, enabled = true) {
  const queryKey = useAdminKey('users', query)
  return useQuery({
    queryKey,
    queryFn: () => users.list(query).then((r) => r.data),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useAdminUserDetail(id: ID | null | undefined) {
  const queryKey = useAdminKey('userDetail', id ?? null)
  return useQuery({
    queryKey,
    queryFn: () => users.detail(id!).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useSuspendUser() {
  return useServiceMutation(({ id, reason }: { id: ID; reason: string }) =>
    users.suspend(id, reason).then((r) => r.data),
  )
}

export function useReinstateUser() {
  return useServiceMutation(({ id, reason }: { id: ID; reason: string }) =>
    users.reinstate(id, reason).then((r) => r.data),
  )
}

export function useAdminBusinesses(query: AdminBusinessQuery = {}) {
  const queryKey = useAdminKey('businesses', query)
  return useQuery({
    queryKey,
    queryFn: () => businesses.list(query).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useAdminBusinessDetail(id: ID | null | undefined) {
  const queryKey = useAdminKey('businessDetail', id ?? null)
  return useQuery({
    queryKey,
    queryFn: () => businesses.detail(id!).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useSuspendBusiness() {
  return useServiceMutation(({ id, reason }: { id: ID; reason: string }) =>
    businesses.suspend(id, reason).then((r) => r.data),
  )
}

export function useReinstateBusiness() {
  return useServiceMutation(({ id, reason }: { id: ID; reason: string }) =>
    businesses.reinstate(id, reason).then((r) => r.data),
  )
}

// ---- catalogue -------------------------------------------------------------------------------

export function useAdminMakes() {
  const queryKey = useAdminKey('catalogue', 'makes')
  return useQuery({ queryKey, queryFn: () => catalogue.makes().then((r) => r.data) })
}

export function useAdminModels(makeId: ID | null | undefined) {
  const queryKey = useAdminKey('catalogue', 'models', makeId ?? null)
  return useQuery({
    queryKey,
    queryFn: () => catalogue.models(makeId!).then((r) => r.data),
    enabled: Boolean(makeId),
  })
}

export function useAdminVariants(modelId: ID | null | undefined) {
  const queryKey = useAdminKey('catalogue', 'variants', modelId ?? null)
  return useQuery({
    queryKey,
    queryFn: () => catalogue.variants(modelId!).then((r) => r.data),
    enabled: Boolean(modelId),
  })
}

/** Creates without `id`, updates with it: mutate({ name, slug? }) or mutate({ id, name }). */
export function useSaveMake() {
  return useServiceMutation(({ id, ...input }: { id?: ID } & MakeInput) =>
    (id ? catalogue.updateMake(id, input) : catalogue.createMake(input)).then((r) => r.data),
  )
}

export function useSaveModel() {
  return useServiceMutation(({ id, ...input }: { id?: ID } & ModelInput) =>
    (id ? catalogue.updateModel(id, input) : catalogue.createModel(input)).then((r) => r.data),
  )
}

export function useSaveVariant() {
  return useServiceMutation(({ id, ...input }: { id?: ID } & VariantInput) =>
    (id ? catalogue.updateVariant(id, input) : catalogue.createVariant(input)).then((r) => r.data),
  )
}

export function useAdminPartCategories() {
  const queryKey = useAdminKey('catalogue', 'partCategories')
  return useQuery({ queryKey, queryFn: () => catalogue.partCategories().then((r) => r.data) })
}

export function useSavePartCategory() {
  return useServiceMutation(({ id, ...input }: { id?: ID } & PartCategoryInput) =>
    (id ? catalogue.updatePartCategory(id, input) : catalogue.createPartCategory(input)).then(
      (r) => r.data,
    ),
  )
}

export function useAdminPartCatalog(query: { q?: string; categoryId?: ID } = {}) {
  const queryKey = useAdminKey('catalogue', 'partCatalog', query)
  return useQuery({
    queryKey,
    queryFn: () => catalogue.partCatalog(query).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useSavePartCatalogEntry() {
  return useServiceMutation(({ id, ...input }: { id?: ID } & PartCatalogInput) =>
    (id
      ? catalogue.updatePartCatalogEntry(id, input)
      : catalogue.createPartCatalogEntry(input)
    ).then((r) => r.data),
  )
}

// ---- promotions ------------------------------------------------------------------------------

export function usePromotions(status?: PromotionStatus) {
  const queryKey = useAdminKey('promotions', status ?? 'all')
  return useQuery({
    queryKey,
    queryFn: () => promotions.list(status ? { status } : {}).then((r) => r.data),
  })
}

/** mutate({ id, startsAt, endsAt, note? }) — ISO date-times; sets the listing's featuredUntil. */
export function useApprovePromotion() {
  return useServiceMutation(
    ({ id, ...input }: { id: ID; startsAt: string; endsAt: string; note?: string }) =>
      promotions.approve(id, input).then((r) => r.data),
  )
}

export function useDeclinePromotion() {
  return useServiceMutation(({ id, reason }: { id: ID; reason: string }) =>
    promotions.decline(id, reason).then((r) => r.data),
  )
}

// ---- localization ----------------------------------------------------------------------------

export function useLocalizationRows(query: TranslationQuery = {}) {
  const queryKey = useAdminKey('localization', query)
  return useQuery({
    queryKey,
    queryFn: () => localization.rows(query).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

/** mutate({ locale, key, value }) — value null removes the override. */
export function useUpdateTranslation() {
  return useServiceMutation((input: UpdateTranslationInput) =>
    localization.update(input).then((r) => r.data),
  )
}

// ---- audit log, security log, settings -------------------------------------------------------

/** { data, meta } — 50 per page, newest first. */
export function useAuditLog(query: AuditQuery = {}, enabled = true) {
  const queryKey = useAdminKey('audit', query)
  return useQuery({
    queryKey,
    queryFn: () => audit.list(query),
    placeholderData: keepPreviousData,
    enabled,
  })
}

/** Owner only: the audit log restricted to sensitive actions. */
export function useSecurityLog(query: AuditQuery = {}, enabled = true) {
  const queryKey = useAdminKey('securityLog', query)
  return useQuery({
    queryKey,
    queryFn: () => audit.securityLog(query),
    placeholderData: keepPreviousData,
    enabled,
  })
}

/** Actors, actions and target types present in the log (filters); security scope adds counts. */
export function useAuditFacets(scope: 'audit' | 'security' = 'audit', enabled = true) {
  const queryKey = useAdminKey('auditFacets', scope)
  return useQuery({
    queryKey,
    queryFn: () => audit.facets({ scope }).then((r) => r.data),
    enabled,
  })
}

export function useAdminSettings() {
  const queryKey = useAdminKey('settings')
  return useQuery({ queryKey, queryFn: () => settings.get().then((r) => r.data) })
}

export function useUpdateAdminSettings() {
  return useServiceMutation((input: SettingsInput) => settings.update(input).then((r) => r.data))
}

/** Owner only: exchange rate, document link lifetime, deletion grace period, staff two-step. */
export function useSensitiveSettings() {
  const queryKey = useAdminKey('sensitiveSettings')
  return useQuery({ queryKey, queryFn: () => settings.sensitive().then((r) => r.data) })
}

/** mutate({ setting, value, reason }) — one owner-only setting per call. */
export function useUpdateSensitiveSetting() {
  return useServiceMutation((input: SensitiveSettingInput) =>
    settings.updateSensitive(input).then((r) => r.data),
  )
}

// ---- business reviews ------------------------------------------------------------------------

export function usePendingReviews() {
  const queryKey = useAdminKey('reviews', 'pending')
  return useQuery({ queryKey, queryFn: () => reviews.pendingReviews().then((r) => r.data) })
}

export function usePublishReview() {
  return useServiceMutation((id: ID) => reviews.publishReview(id).then((r) => r.data))
}

export function useHideReview() {
  return useServiceMutation((id: ID) => reviews.hideReview(id).then((r) => r.data))
}

// ---- owner: staff access and permissions -----------------------------------------------------

export function useStaffMembers() {
  const queryKey = useAdminKey('staff')
  return useQuery({ queryKey, queryFn: () => access.staff().then((r) => r.data) })
}

export function useInviteStaff() {
  return useServiceMutation((input: InviteStaffInput) => access.invite(input).then((r) => r.data))
}

export function useChangeStaffRole() {
  return useServiceMutation((input: Parameters<typeof users.changeStaffRole>[0]) =>
    users.changeStaffRole(input).then((r) => r.data),
  )
}

/** mutate({ id, capabilities, reason }) — the member's capabilities from now on. */
export function useSetStaffPermissions() {
  return useServiceMutation((input: SetPermissionsInput) =>
    access.setPermissions(input).then((r) => r.data),
  )
}
