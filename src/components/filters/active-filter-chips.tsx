import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import type { FilterChip } from '@/lib/search-params'
import { cn } from '@/lib/utils'
import { Chip } from './chip'

interface ActiveFilterChipsProps<C extends FilterChip> {
  /** from carFilterChips(state, names) / partFilterChips(state, names) */
  chips: readonly C[]
  /** usually onChange(removeCarFilter(state, chip)) */
  onRemove: (chip: C) => void
  /** usually onChange(resetCarFilters(state)); hidden when there is one chip or fewer */
  onClearAll?: () => void
  className?: string
}

/**
 * ActiveFilterChips (ref 05): one removable tag per active filter and "Clear all". Range chips
 * are formatted here: "Price RWF 10,000,000–30,000,000", "Year from 2018", "Mileage up to 80,000 km".
 * Tags wrap onto more lines instead of overflowing.
 */
function ActiveFilterChips<C extends FilterChip>({
  chips,
  onRemove,
  onClearAll,
  className,
}: ActiveFilterChipsProps<C>) {
  const t = useT()
  const format = useFormat()
  if (chips.length === 0) return null

  const labelOf = (chip: FilterChip): string => {
    switch (chip.kind) {
      case 'enum':
      case 'flag':
        return t(chip.labelKey)
      case 'range': {
        const value = (n: number) => {
          if (chip.field === 'price')
            return format.money({
              amountMinor: chip.currency === 'USD' ? n * 100 : n,
              currency: chip.currency ?? 'RWF',
            })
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
      default:
        return chip.label
    }
  }

  return (
    <div
      role="group"
      aria-label={t('filters.chips.label')}
      data-slot="active-filter-chips"
      className={cn('flex min-w-0 flex-wrap items-center gap-2', className)}
    >
      {chips.map((chip) => (
        <Chip key={`${chip.key}:${chip.value}`} size="sm" onRemove={() => onRemove(chip)}>
          {labelOf(chip)}
        </Chip>
      ))}
      {onClearAll && chips.length > 1 ? (
        <Button variant="link-gray" size="sm" onClick={onClearAll} className="ml-1">
          {t('common.clearAll')}
        </Button>
      ) : null}
    </div>
  )
}

export { ActiveFilterChips, type ActiveFilterChipsProps }
