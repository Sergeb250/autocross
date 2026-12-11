import type { Translation } from '@/lib/i18n/types'
import type { listingEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const listingRw: Translation<typeof listingEn> = {
  card: {
    openListing: 'Fungura {title}', // TODO(native-review)
  },
}
