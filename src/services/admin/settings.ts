import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import {
  SENSITIVE_SETTINGS,
  type AdminSettings,
  type ApiResponse,
  type ModerationMode,
  type SensitiveSetting,
} from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { getDb, write } from '../db'
import { auditEntry } from '../records'
import { EXPIRY_DAYS_RANGE, personRef, STALE_STOCK_DAYS_RANGE, staffContext } from './shared'
import type { SensitiveSettingsView } from './types'

/**
 * Platform settings (BRIEF §9 /admin "Settings"): admins and the owner (section "settings";
 * changes need 'settings.edit'). Moderation mode (every listing, or new sellers only), listing
 * expiry in days (7–365) and the stale-stock threshold in days (1–60). Changes are an overlay patch
 * over the seed settings and are audited (settings.updated, meta: the changed fields with their
 * old and new values, reason).
 *
 * Sensitive settings (owner only, section "sensitive-settings"): the exchange rate used to compare
 * RWF and USD prices, the lifetime of signed document links, the account deletion grace period and
 * the staff two-step requirement. One setting per change, with a reason; audited as
 * settings.sensitive_updated (target id: the setting; meta: setting, from, to).
 */

export { EXPIRY_DAYS_RANGE, STALE_STOCK_DAYS_RANGE }

/** Limits of the numeric sensitive settings. */
export const SENSITIVE_LIMITS = {
  fxRwfPerUsd: { min: 100, max: 100_000 },
  documentLinkMinutes: { min: 1, max: 60 },
  deletionGraceDays: { min: 7, max: 90 },
} as const

/** GET /api/v1/admin/settings */
export function get(): Promise<ApiResponse<AdminSettings>> {
  return call('admin.settings.get', async () => {
    const { db } = await staffContext('settings')
    return ok({ ...db.settings })
  })
}

const updateSchema = z.object({
  moderationMode: z.enum(['all_listings', 'new_sellers_only']).optional(),
  listingExpiryDays: z
    .number()
    .int()
    .min(EXPIRY_DAYS_RANGE.min)
    .max(EXPIRY_DAYS_RANGE.max)
    .optional(),
  staleStockDays: z
    .number()
    .int()
    .min(STALE_STOCK_DAYS_RANGE.min)
    .max(STALE_STOCK_DAYS_RANGE.max)
    .optional(),
  reason: z.string().trim().max(500).optional(),
})

export interface SettingsInput {
  moderationMode?: ModerationMode
  /** 7–365 */
  listingExpiryDays?: number
  /** 1–60 */
  staleStockDays?: number
  /** why the change was made (audit log) */
  reason?: string
}

/**
 * PATCH /api/v1/admin/settings — partial update; at least one field (bad_request otherwise).
 * Sensitive settings are refused here (forbidden, reason 'sensitive'): they go through
 * updateSensitive(), owner only.
 */
export function update(input: SettingsInput): Promise<ApiResponse<AdminSettings>> {
  return call('admin.settings.update', async () => {
    const sensitive = SENSITIVE_SETTINGS.filter((key) => key in (input as object))
    if (sensitive.length > 0) {
      throw fail.forbidden('Sensitive settings are changed by the platform owner.', {
        reason: 'sensitive',
        settings: sensitive,
      })
    }
    const value = parseInput(updateSchema, input)
    const { db, actor } = await staffContext('settings', 'settings.edit')
    const patch: Partial<AdminSettings> = {}
    const meta: Record<string, string | number> = {}
    for (const key of ['moderationMode', 'listingExpiryDays', 'staleStockDays'] as const) {
      const next = value[key]
      if (next === undefined || next === db.settings[key]) continue
      ;(patch as Record<string, unknown>)[key] = next
      meta[key] = next
      meta[`${key}_from`] = db.settings[key]
    }
    const { reason, ...fields } = value
    if (Object.keys(fields).length === 0) throw fail.badRequest('Nothing to update.')
    if (Object.keys(patch).length > 0) {
      write((w) => {
        w.patchSettings(patch)
        w.appendAudit(
          auditEntry({
            actorUserId: actor.userId,
            action: 'settings.updated',
            targetType: 'settings',
            targetId: 'settings',
            ...(reason ? { reason } : {}),
            meta,
            at: nowIso(),
          }),
        )
      })
    }
    return ok({ ...(await getDb()).settings })
  })
}

/** GET /api/v1/admin/sensitive-settings — values, limits and the last change of each (owner). */
export function sensitive(): Promise<ApiResponse<SensitiveSettingsView>> {
  return call('admin.settings.sensitive', async () => {
    const { db } = await staffContext('sensitive-settings')
    const lastChange: SensitiveSettingsView['lastChange'] = {}
    for (const entry of db.auditLogs) {
      if (entry.action !== 'settings.sensitive_updated') continue
      const setting = entry.meta?.setting
      if (typeof setting !== 'string' || !SENSITIVE_SETTINGS.includes(setting as SensitiveSetting))
        continue
      const key = setting as SensitiveSetting
      const previous = lastChange[key]
      if (previous && Date.parse(previous.at) > Date.parse(entry.createdAt)) continue
      lastChange[key] = {
        at: entry.createdAt,
        by:
          entry.actorUserId === 'system'
            ? { id: 'system', name: '' }
            : personRef(db, entry.actorUserId),
        ...(entry.reason ? { reason: entry.reason } : {}),
        from: String(entry.meta?.from ?? ''),
        to: String(entry.meta?.to ?? ''),
      }
    }
    const s = db.settings
    return ok({
      values: {
        fxRwfPerUsd: s.fxRwfPerUsd,
        documentLinkMinutes: s.documentLinkMinutes,
        deletionGraceDays: s.deletionGraceDays,
        staffTwoStepRequired: s.staffTwoStepRequired,
      },
      limits: {
        fxRwfPerUsd: { ...SENSITIVE_LIMITS.fxRwfPerUsd },
        documentLinkMinutes: { ...SENSITIVE_LIMITS.documentLinkMinutes },
        deletionGraceDays: { ...SENSITIVE_LIMITS.deletionGraceDays },
      },
      lastChange,
    })
  })
}

const int = (limits: { min: number; max: number }) =>
  z.number().int().min(limits.min).max(limits.max)
const reasonField = z.string().trim().min(1).max(500)

const sensitiveSchema = z.discriminatedUnion('setting', [
  z.object({
    setting: z.literal('fxRwfPerUsd'),
    value: int(SENSITIVE_LIMITS.fxRwfPerUsd),
    reason: reasonField,
  }),
  z.object({
    setting: z.literal('documentLinkMinutes'),
    value: int(SENSITIVE_LIMITS.documentLinkMinutes),
    reason: reasonField,
  }),
  z.object({
    setting: z.literal('deletionGraceDays'),
    value: int(SENSITIVE_LIMITS.deletionGraceDays),
    reason: reasonField,
  }),
  z.object({ setting: z.literal('staffTwoStepRequired'), value: z.boolean(), reason: reasonField }),
])

export type SensitiveSettingInput = z.input<typeof sensitiveSchema>

/**
 * PUT /api/v1/admin/sensitive-settings/:setting — owner only; one setting with a reason. The same
 * value is a conflict ('unchanged'). Audit settings.sensitive_updated (meta: setting, from, to).
 */
export function updateSensitive(
  input: SensitiveSettingInput,
): Promise<ApiResponse<SensitiveSettingsView['values']>> {
  return call('admin.settings.updateSensitive', async () => {
    const value = parseInput(sensitiveSchema, input)
    const { db, actor } = await staffContext('sensitive-settings')
    const from = db.settings[value.setting]
    if (from === value.value) {
      throw fail.conflict('This setting already has that value.', { reason: 'unchanged' })
    }
    write((w) => {
      w.patchSettings({ [value.setting]: value.value } as Partial<AdminSettings>)
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'settings.sensitive_updated',
          targetType: 'settings',
          targetId: value.setting,
          reason: value.reason,
          meta: { setting: value.setting, from, to: value.value },
          at: nowIso(),
        }),
      )
    })
    const s = (await getDb()).settings
    return ok({
      fxRwfPerUsd: s.fxRwfPerUsd,
      documentLinkMinutes: s.documentLinkMinutes,
      deletionGraceDays: s.deletionGraceDays,
      staffTwoStepRequired: s.staffTwoStepRequired,
    })
  })
}
