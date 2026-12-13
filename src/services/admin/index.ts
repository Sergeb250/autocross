/**
 * Admin and moderation services (BRIEF §5, §9 /admin), one module per admin area:
 *   import * as admin from '@/services/admin'; admin.review.decide(ref, { decision: 'approve' })
 * Every call requires a moderator or admin; admin-only areas also check
 * lib/permissions canAccessAdminSection (moderators: review, reports, verification). Every action
 * writes an audit entry. Screens use the hooks in src/services/queries/admin.ts.
 */
export * as dashboard from './dashboard'
export * as review from './review'
export * as reports from './reports'
export * as verification from './verification'
export * as users from './users'
export * as businesses from './businesses'
export * as catalogue from './catalogue'
export * as promotions from './promotions'
export * as localization from './localization'
export * as audit from './audit'
export * as settings from './settings'
export * as reviews from './reviews'
export type * from './types'
export { MODERATION_PRESET_KEYS } from './types'
export type { DecideInput } from './review'
export type { ResolveReportInput } from './reports'
export type { DecideVerificationInput } from './verification'
export type { AdminUserQuery } from './users'
export type { AdminBusinessQuery } from './businesses'
export type {
  MakeInput,
  ModelInput,
  PartCatalogInput,
  PartCategoryInput,
  VariantInput,
} from './catalogue'
export type { TranslationQuery, UpdateTranslationInput } from './localization'
export type { AuditQuery } from './audit'
export type { SettingsInput } from './settings'
