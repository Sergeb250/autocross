import { accountRw } from '@/features/account/i18n/rw'
import { adminRw } from '@/features/admin/i18n/rw'
import { dashboardRw } from '@/features/dashboard/i18n/rw'
import { discoveryRw } from '@/features/discovery/i18n/rw'
import { partsRw } from '@/features/parts/i18n/rw'
import { sellRw } from '@/features/sell/i18n/rw'
import { coreRw } from './core/rw'
import { filtersRw } from './namespaces/filters/rw'
import { listingRw } from './namespaces/listing/rw'
import { pagesRw } from './namespaces/pages/rw'
import { shellRw } from './namespaces/shell/rw'
import { uiRw } from './namespaces/ui/rw'
import type { AppTranslation } from './registry'

/** Kinyarwanda bundle, code-split so English-only visitors never download it. */
export const rwDict: AppTranslation = {
  ...coreRw,
  shell: shellRw,
  listing: listingRw,
  filters: filtersRw,
  pages: pagesRw,
  ui: uiRw,
  discovery: discoveryRw,
  parts: partsRw,
  account: accountRw,
  sell: sellRw,
  dashboard: dashboardRw,
  admin: adminRw,
}
