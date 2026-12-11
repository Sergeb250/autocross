import type { Dict } from '@/lib/i18n/types'

/** English copy for this namespace. Keys are referenced as t('filters.<path>'). */
export const filtersEn = {
  title: 'Filters',
  showCars: { one: 'Show {count} car', other: 'Show {count} cars' },
  showParts: { one: 'Show {count} part', other: 'Show {count} parts' },
} satisfies Dict
