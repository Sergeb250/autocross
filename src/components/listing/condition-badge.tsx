import { Badge } from '@/components/ui/badge'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Condition, PartCondition } from '@/types'

interface ConditionBadgeProps {
  condition: Condition | PartCondition
  className?: string
}

/**
 * New / Used badge (ref 02) as an Untitled "modern" badge: white with a gray ring and the xs
 * shadow, so it stays legible on photos. New gets a gold dot, every other condition a gray one.
 */
function ConditionBadge({ condition, className }: ConditionBadgeProps) {
  const t = useT()
  return (
    <Badge
      data-slot="condition-badge"
      data-condition={condition}
      variant="modern"
      size="sm"
      dot
      className={cn(condition === 'new' && '[--badge-dot:var(--gold-500)]', className)}
    >
      {t(`enums.partCondition.${condition}`)}
    </Badge>
  )
}

export { ConditionBadge, type ConditionBadgeProps }
