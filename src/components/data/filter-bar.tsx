import { SearchIcon, XIcon } from 'lucide-react'
import type * as React from 'react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  /** accessible name; also the placeholder unless one is given */
  label?: string
  placeholder?: string
  className?: string
}

/** Untitled search input: leading magnifier, clear button when filled, 40px. */
function SearchField({ value, onChange, label, placeholder, className }: SearchFieldProps) {
  const t = useT()
  const name = label ?? t('ui.filters.search')
  return (
    <div className={cn('relative w-full min-w-0 md:max-w-xs', className)}>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400"
      />
      <Input
        type="search"
        aria-label={name}
        placeholder={placeholder ?? name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="pr-9 pl-10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label={t('common.clearAll')}
          onClick={() => onChange('')}
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-gray-400 hover:bg-surface-2 hover:text-gray-500"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  )
}

export interface FilterOption<V extends string = string> {
  value: V
  label: string
}

interface FilterSelectProps<V extends string> {
  /** accessible name, shown before the value ("Status: Published") */
  label: string
  value: V
  onChange: (value: V) => void
  options: readonly FilterOption<V>[]
  /** hide the "Label:" prefix inside the trigger */
  hideLabel?: boolean
  className?: string
}

/** Untitled filter dropdown: a 40px select whose trigger reads "Label: Value". */
function FilterSelect<V extends string>({
  label,
  value,
  onChange,
  options,
  hideLabel = false,
  className,
}: FilterSelectProps<V>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as V)}>
      <SelectTrigger aria-label={label} className={cn('w-full md:w-auto md:min-w-40', className)}>
        <span className="flex min-w-0 items-center gap-1 truncate">
          {hideLabel ? null : <span className="shrink-0 text-ink-3">{label}:</span>}
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Row of filters that wraps on small screens. */
function FilterBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex w-full min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-center', className)}>
      {children}
    </div>
  )
}

export { FilterBar, FilterSelect, SearchField }
