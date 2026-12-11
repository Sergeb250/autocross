import type { Translation } from '@/lib/i18n/types'
import type { discoveryEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const discoveryRw: Translation<typeof discoveryEn> = {
  meta: {
    home: 'Ahabanza',
    cars: 'Imodoka zigurishwa',
    carDetail: "Ibisobanuro by'imodoka", // TODO(native-review)
    showroom: 'Imurika', // TODO(native-review)
  },
}
