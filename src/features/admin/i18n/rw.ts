import type { Translation } from '@/lib/i18n/types'
import type { adminEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const adminRw: Translation<typeof adminEn> = {
  meta: {
    dashboard: "Imbonerahamwe y'ubuyobozi", // TODO(native-review)
    review: 'Ibitegereje isuzuma', // TODO(native-review)
    reports: 'Raporo', // TODO(native-review)
    verification: 'Igenzura', // TODO(native-review)
    users: 'Abakoresha', // TODO(native-review)
    businesses: 'Ubucuruzi', // TODO(native-review)
    catalogue: 'Kataloge', // TODO(native-review)
    promotions: 'Kwamamaza', // TODO(native-review)
    localization: 'Indimi', // TODO(native-review)
    audit: "Igitabo cy'ibikorwa", // TODO(native-review)
    settings: 'Igenamiterere', // TODO(native-review)
  },
}
