import type { Translation } from '@/lib/i18n/types'
import type { pagesEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const pagesRw: Translation<typeof pagesEn> = {
  meta: {
    about: 'Abo turi bo', // TODO(native-review)
    contact: 'Twandikire', // TODO(native-review)
    help: 'Ubufasha', // TODO(native-review)
    safety: 'Gura utekanye', // TODO(native-review)
    terms: 'Amategeko', // TODO(native-review)
    privacy: "Ibanga ry'amakuru", // TODO(native-review)
    credits: 'Abafotoye amafoto', // TODO(native-review)
    notFound: 'Iyi paji ntiyabonetse', // TODO(native-review)
  },
}
