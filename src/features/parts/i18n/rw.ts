import type { Translation } from '@/lib/i18n/types'
import type { partsEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const partsRw: Translation<typeof partsEn> = {
  meta: {
    parts: "Ibikoresho by'imodoka",
    partDetail: "Ibisobanuro by'igikoresho", // TODO(native-review)
    seller: 'Ugurisha', // TODO(native-review)
  },
}
