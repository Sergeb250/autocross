import type { Translation } from '@/lib/i18n/types'
import type { accountEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const accountRw: Translation<typeof accountEn> = {
  meta: {
    favorites: 'Ibyo nkunda', // TODO(native-review)
    savedSearches: 'Ishakisha ryabitswe', // TODO(native-review)
    account: 'Konti',
    login: 'Injira', // TODO(native-review)
    register: 'Fungura konti', // TODO(native-review)
    recover: 'Garura konti', // TODO(native-review)
  },
}
