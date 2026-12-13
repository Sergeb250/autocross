import type { Formatters, TFunction } from '@/lib/i18n'
import {
  carFilterChips,
  parseCarSearch,
  parsePartSearch,
  partFilterChips,
  type FilterChip,
  type SearchNames,
} from '@/lib/search-params'
import type { ListingType } from '@/types'

/** One translated label per active filter, the same wording as the results-page chips. */
function chipLabel(chip: FilterChip, t: TFunction, format: Formatters): string {
  switch (chip.kind) {
    case 'enum':
    case 'flag':
      return t(chip.labelKey)
    case 'range': {
      const value = (n: number) => {
        if (chip.field === 'price')
          return format.money(
            {
              amountMinor: chip.currency === 'USD' ? n * 100 : n,
              currency: chip.currency ?? 'RWF',
            },
            { compact: true },
          )
        if (chip.field === 'km') return format.km(n)
        if (chip.field === 'engine') return format.cc(n)
        return String(n)
      }
      const range =
        chip.min !== undefined && chip.max !== undefined
          ? t('filters.chips.between', { min: value(chip.min), max: value(chip.max) })
          : chip.min !== undefined
            ? t('filters.chips.from', { value: value(chip.min) })
            : t('filters.chips.upTo', { value: value(chip.max ?? 0) })
      return t(`filters.chips.${chip.field}`, { range })
    }
    case 'text':
      return `“${chip.label}”`
    default:
      return chip.label
  }
}

/** The filters of a saved search as short labels: ["Toyota", "RAV4", "Year from 2018", …]. */
export function searchFilterLabels(
  category: ListingType,
  query: string,
  names: SearchNames,
  t: TFunction,
  format: Formatters,
): string[] {
  const chips: FilterChip[] =
    category === 'car'
      ? carFilterChips(parseCarSearch(query), names)
      : partFilterChips(parsePartSearch(query), names)
  return chips.map((chip) => chipLabel(chip, t, format))
}
