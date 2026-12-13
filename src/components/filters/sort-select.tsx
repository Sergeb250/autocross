import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import { CAR_SORTS, DEFAULT_CAR_SORT, DEFAULT_PART_SORT, PART_SORTS } from '@/lib/search-params'
import { cn } from '@/lib/utils'
import type { CarSort, PartSort } from '@/types'

type SortSelectProps =
  | { kind: 'car'; value?: CarSort; onValueChange: (value: CarSort) => void; className?: string }
  | { kind: 'part'; value?: PartSort; onValueChange: (value: PartSort) => void; className?: string }

/** SortSelect: the results-header sort ("Newest", "Price low to high", …). */
function SortSelect(props: SortSelectProps) {
  const t = useT()
  const options =
    props.kind === 'car'
      ? CAR_SORTS.map((value) => ({ value, label: t(`enums.carSort.${value}`) }))
      : PART_SORTS.map((value) => ({ value, label: t(`enums.partSort.${value}`) }))
  const value = props.value ?? (props.kind === 'car' ? DEFAULT_CAR_SORT : DEFAULT_PART_SORT)

  return (
    <Select
      value={value}
      onValueChange={(next) => (props.onValueChange as (value: string) => void)(next)}
    >
      <SelectTrigger
        aria-label={t('filters.sort')}
        className={cn('h-11 w-auto min-w-48 gap-2', props.className)}
      >
        <span className="text-small text-muted">{t('filters.sort')}</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export { SortSelect, type SortSelectProps }
