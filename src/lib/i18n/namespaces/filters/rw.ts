import type { Translation } from '@/lib/i18n/types'
import type { filtersEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const filtersRw: Translation<typeof filtersEn> = {
  title: 'Iyungurura', // TODO(native-review)
  showCars: { one: 'Erekana imodoka {count}', other: 'Erekana imodoka {count}' }, // TODO(native-review)
  showParts: { one: 'Erekana igikoresho {count}', other: 'Erekana ibikoresho {count}' }, // TODO(native-review)
}
