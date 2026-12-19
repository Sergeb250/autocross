import { ChevronDownIcon } from 'lucide-react'
import * as React from 'react'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { fieldClassName } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface ComboboxOption {
  value: string
  label: string
  count?: number
}

interface ComboboxBaseProps {
  options: readonly ComboboxOption[]
  /** the empty choice ("Any make"); also the trigger text when nothing is chosen */
  anyLabel: string
  searchPlaceholder: string
  /** accessible name of the trigger */
  label: string
  id?: string
  disabled?: boolean
  /** trigger text when disabled ("Choose a make first") */
  disabledLabel?: string
  className?: string
}

type ComboboxProps = ComboboxBaseProps &
  (
    | {
        multiple?: false
        value?: string
        onValueChange: (value: string | undefined) => void
        summary?: never
      }
    | {
        multiple: true
        value: readonly string[]
        onValueChange: (value: string[]) => void
        /** trigger text for several choices, e.g. n => "3 districts" */
        summary: (count: number) => string
      }
  )

/**
 * Combobox: a searchable select (Command in a Popover) in the Untitled field look, with counts.
 * Single choice (make, model) or several (district, brand); chosen rows carry a check.
 */
function Combobox(props: ComboboxProps) {
  const { options, anyLabel, searchPlaceholder, label, id, disabled, disabledLabel, className } =
    props
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const selected: readonly string[] = props.multiple
    ? props.value
    : props.value
      ? [props.value]
      : []
  const names = options.filter((o) => selected.includes(o.value)).map((o) => o.label)

  let text = anyLabel
  if (disabled && disabledLabel) text = disabledLabel
  else if (names.length === 1) text = names[0]!
  else if (names.length > 1 && props.multiple) text = props.summary(names.length)

  const choose = (value: string | undefined) => {
    if (props.multiple) {
      if (value === undefined) props.onValueChange([])
      else
        props.onValueChange(
          selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
        )
    } else {
      props.onValueChange(value)
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label={`${label}: ${text}`}
          disabled={disabled}
          className={cn(
            fieldClassName,
            'group/combobox flex h-10 cursor-pointer items-center justify-between gap-2 px-3 text-left',
            selected.length === 0 && 'text-ink-3',
            'data-[state=open]:border-focus-ring data-[state=open]:ring-1 data-[state=open]:ring-focus-ring',
            className,
          )}
        >
          <span className="truncate">{text}</span>
          <ChevronDownIcon
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-5 shrink-0 text-gray-400 transition-transform duration-150 ease-out group-data-[state=open]/combobox:rotate-180"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{t('filters.noMatches')}</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value={`__any ${anyLabel}`}
                checked={selected.length === 0}
                onSelect={() => choose(undefined)}
              >
                {anyLabel}
              </CommandItem>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={`${option.label} ${option.value}`}
                  checked={selected.includes(option.value)}
                  onSelect={() => choose(option.value)}
                >
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.count !== undefined ? (
                    <span className="text-sm text-ink-3 tabular-nums">
                      {option.count}
                    </span>
                  ) : null}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export { Combobox, type ComboboxOption, type ComboboxProps }
