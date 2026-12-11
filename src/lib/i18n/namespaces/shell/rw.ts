import type { Translation } from '@/lib/i18n/types'
import type { shellEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const shellRw: Translation<typeof shellEn> = {
  search: {
    placeholder: "Shakisha imodoka, ubwoko cyangwa nimero y'igikoresho", // TODO(native-review)
  },
}
