import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

interface CheckListOption {
  value: string
  label: string
  count?: number
}

interface CheckListProps {
  label: string
  options: readonly CheckListOption[]
  value: readonly string[]
  onValueChange: (value: string[]) => void
  className?: string
}

/** CheckList: a column of 44px checkbox rows with counts (seller type, availability). */
function CheckList({ label, options, value, onValueChange, className }: CheckListProps) {
  return (
    <ul
      role="group"
      aria-label={label}
      data-slot="check-list"
      className={cn('-mx-2 flex flex-col', className)}
    >
      {options.map((option) => (
        <li key={option.value}>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-btn px-2 text-body text-ink transition-colors duration-150 ease-out hover:bg-surface-2">
            <Checkbox
              checked={value.includes(option.value)}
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
              <span className="text-small text-muted tabular-nums">{option.count}</span>
            ) : null}
          </label>
        </li>
      ))}
    </ul>
  )
}

export { CheckList, type CheckListProps, type CheckListOption }
