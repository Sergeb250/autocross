import type { Translation } from '@/lib/i18n/types'
import type { dashboardEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const dashboardRw: Translation<typeof dashboardEn> = {
  meta: {
    overview: 'Incamake', // TODO(native-review)
    inventory: 'Ububiko', // TODO(native-review)
    enquiries: 'Ubusabe', // TODO(native-review)
    performance: 'Imikorere', // TODO(native-review)
    business: "Umwirondoro w'ubucuruzi", // TODO(native-review)
    team: 'Itsinda', // TODO(native-review)
    verification: 'Igenzura', // TODO(native-review)
  },
}
