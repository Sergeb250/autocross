import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Condition, PartCondition } from '@/types'

interface ConditionBadgeProps {
  condition: Condition | PartCondition
  className?: string
}

/** NEW / USED badge (ref 02). D-001: white with a gold border and gold-ink text, never black. */
function ConditionBadge({ condition, className }: ConditionBadgeProps) {
  const t = useT()
  return (
    <span
      data-slot="condition-badge"
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center rounded-full border border-gold bg-surface px-2.5 text-badge tracking-badge whitespace-nowrap text-gold-ink uppercase',
        className,
      )}
    >
      {t(`enums.partCondition.${condition}`)}
    </span>
  )
}

export { ConditionBadge, type ConditionBadgeProps }
