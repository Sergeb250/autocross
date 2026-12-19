import { ChevronDownIcon } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface ToggleMoreOption {
  value: string
  label: string
  count?: number
}

interface ToggleMoreGroupProps {
  /** group name ("Transmission"), used in the accessible names */
  label: string
  options: readonly ToggleMoreOption[]
  /** how many options show as segments; the rest go into the "more" popover (default 2) */
  visible?: number
  value: readonly string[]
  onValueChange: (value: string[]) => void
  className?: string
}

/**
 * ToggleMoreGroup (ref 05 transmission / fuel rows): the common options as a joined toggle group,
 * the rest behind a "more" button (Untitled secondary icon button). A gold dot on that button shows
 * that a hidden option is selected. Multiple choice.
 */
function ToggleMoreGroup({
  label,
  options,
  visible = 2,
  value,
  onValueChange,
  className,
}: ToggleMoreGroupProps) {
  const t = useT()
  const shown = options.slice(0, visible)
  const hidden = options.slice(visible)
  const hiddenActive = hidden.some((option) => value.includes(option.value))
  const shownValue = value.filter((v) => shown.some((o) => o.value === v))
  const hiddenValue = value.filter((v) => hidden.some((o) => o.value === v))

  return (
    <div data-slot="toggle-more-group" className={cn('flex items-center gap-2', className)}>
      <ToggleGroup
        type="multiple"
        spacing={0}
        size="sm"
        aria-label={label}
        value={shownValue}
        onValueChange={(next) => onValueChange([...next, ...hiddenValue])}
        className="min-w-0 flex-1"
      >
        {shown.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className="min-w-0 flex-1 px-3">
            <span className="truncate">{option.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {hidden.length > 0 ? (
        <Popover>
          <PopoverTrigger
            aria-label={
              hiddenActive
                ? `${t('filters.moreOptions', { group: label })}. ${t('filters.hiddenActive')}`
                : t('filters.moreOptions', { group: label })
            }
            className={cn(
              'group/more relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md bg-surface text-gray-500 shadow-xs ring-1 ring-line-strong ring-inset',
              'transition-[color,background-color] duration-100 ease-linear after:absolute after:-inset-1',
              'hover:bg-surface-2 hover:text-gray-600 data-[state=open]:bg-surface-2 data-[state=open]:text-ink',
            )}
          >
            <ChevronDownIcon
              aria-hidden="true"
              strokeWidth={2}
              className="size-4.5 transition-transform duration-150 ease-out group-data-[state=open]/more:rotate-180"
            />
            {hiddenActive ? (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 size-2.5 rounded-full bg-gold-500 ring-2 ring-surface"
              />
            ) : null}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 p-2">
            <ul className="flex flex-col">
              {hidden.map((option) => {
                const checked = value.includes(option.value)
                return (
                  <li key={option.value}>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2.5 text-sm font-medium text-ink-2 hover:bg-surface-2">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(next) =>
                          onValueChange(
                            next === true
                              ? [...value, option.value]
                              : value.filter((v) => v !== option.value),
                          )
                        }
                      />
                      <span className="flex-1">{option.label}</span>
                      {option.count !== undefined ? (
                        <span className="text-sm text-ink-3 tabular-nums">{option.count}</span>
                      ) : null}
                    </label>
                  </li>
                )
              })}
            </ul>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  )
}

export { ToggleMoreGroup, type ToggleMoreGroupProps, type ToggleMoreOption }
