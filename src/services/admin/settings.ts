import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import type { AdminSettings, ApiResponse, ModerationMode } from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { getDb, write } from '../db'
import { auditEntry } from '../records'
import { EXPIRY_DAYS_RANGE, STALE_STOCK_DAYS_RANGE, staffContext } from './shared'

/**
 * Platform settings (BRIEF §9 /admin "Settings"): admin only (section "settings"). Moderation mode
 * (every listing, or new sellers only), listing expiry in days (7–365) and the stale-stock
 * threshold in days (1–60). Changes are an overlay patch over the seed settings and are audited
 * (settings.updated, meta: the changed fields with their new values).
 */

export { EXPIRY_DAYS_RANGE, STALE_STOCK_DAYS_RANGE }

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
})

export interface SettingsInput {
  moderationMode?: ModerationMode
  /** 7–365 */
  listingExpiryDays?: number
  /** 1–60 */
  staleStockDays?: number
}

/** PATCH /api/v1/admin/settings — partial update; at least one field (bad_request otherwise). */
export function update(input: SettingsInput): Promise<ApiResponse<AdminSettings>> {
  return call('admin.settings.update', async () => {
    const value = parseInput(updateSchema, input)
    const { db, actor } = await staffContext('settings')
    const patch: Partial<AdminSettings> = {}
    const meta: Record<string, string | number> = {}
    for (const key of ['moderationMode', 'listingExpiryDays', 'staleStockDays'] as const) {
      const next = value[key]
      if (next === undefined || next === db.settings[key]) continue
      ;(patch as Record<string, unknown>)[key] = next
      meta[key] = next
      meta[`${key}_from`] = db.settings[key]
    }
    if (Object.keys(value).length === 0) throw fail.badRequest('Nothing to update.')
    if (Object.keys(patch).length > 0) {
      write((w) => {
        w.patchSettings(patch)
        w.appendAudit(
          auditEntry({
            actorUserId: actor.userId,
            action: 'settings.updated',
            targetType: 'settings',
            targetId: 'settings',
            meta,
            at: nowIso(),
          }),
        )
      })
    }
    return ok({ ...(await getDb()).settings })
  })
}
