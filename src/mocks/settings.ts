/** Admin settings of the demo (BRIEF section 8 "Activity"). */
import { TERMS_VERSION } from '@/config/demo'
import type { AdminSettings } from '@/types'

export function buildSettings(): AdminSettings {
  return {
    moderationMode: 'all_listings',
    listingExpiryDays: 60,
    staleStockDays: 7,
    fxRwfPerUsd: 1450,
    termsVersion: TERMS_VERSION,
    documentLinkMinutes: 5,
    deletionGraceDays: 30,
    staffTwoStepRequired: true,
  }
}
