import { ChevronsUpDownIcon } from 'lucide-react'
import { useState } from 'react'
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
import { cn } from '@/lib/utils'

export interface ComboboxOption {
  value: string
  label: string
  /** muted second line or suffix, e.g. "2018–2024" or "Gasabo" */
  hint?: string
}

/**
 * Searchable select (shadcn Command in a Popover) in the Untitled input look, for long lists:
 * makes, models, locations, listings. The trigger is a `combobox` named by its <label for=id>, and
 * shows the chosen option (or the placeholder).
 */
export function Combobox({
  id,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled = false,
  invalid = false,
  describedBy,
  labelledBy,
  className,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  options: readonly ComboboxOption[]
  placeholder: string
  searchPlaceholder: string
  emptyText: string
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  /** id of the visible label (the trigger is named by it) */
  labelledBy?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-labelledby={labelledBy}
          disabled={disabled}
          className={cn(
            fieldClassName,
            'group/combobox flex h-10 cursor-pointer items-center justify-between gap-2 px-3 text-left',
            'data-[state=open]:border-focus-ring data-[state=open]:ring-1 data-[state=open]:ring-focus-ring',
            !selected && 'text-muted',
            className,
          )}
        >
          <span className="min-w-0 truncate">
            {selected ? (
              <>
                {selected.label}
                {selected.hint ? <span className="ml-2 text-ink-3">{selected.hint}</span> : null}
              </>
            ) : (
              placeholder
            )}
          </span>
          <ChevronsUpDownIcon aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-gray-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={`${option.label} ${option.hint ?? ''} ${option.value}`}
                  checked={option.value === value}
                  onSelect={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                >
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.hint ? (
                    <span className="shrink-0 text-sm text-ink-3">{option.hint}</span>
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
