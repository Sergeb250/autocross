import type { Translation } from '@/lib/i18n/types'
import type { sellEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const sellRw: Translation<typeof sellEn> = {
  meta: {
    sell: 'Gurisha',
    sellCar: 'Gurisha imodoka', // TODO(native-review)
    sellPart: 'Gurisha igikoresho', // TODO(native-review)
    editCar: "Hindura itangazo ry'imodoka", // TODO(native-review)
    editPart: "Hindura itangazo ry'igikoresho", // TODO(native-review)
  },
}
