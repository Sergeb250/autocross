import type { ApiResponse } from '@/types'
import { call, ok } from './api'
import { getDb } from './db'
import type { PublicSettings } from './types'

/** GET /api/v1/settings/public — the admin settings the public UI needs (no moderation mode). */
export function publicSettings(): Promise<ApiResponse<PublicSettings>> {
  return call('settings.public', async () => {
    const { settings } = await getDb()
    return ok({
      listingExpiryDays: settings.listingExpiryDays,
      staleStockDays: settings.staleStockDays,
      fxRwfPerUsd: settings.fxRwfPerUsd,
      termsVersion: settings.termsVersion,
    })
  })
}
