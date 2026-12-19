import { Badge } from '@/components/ui/badge'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface FeaturedBadgeProps {
  /**
   * pill: Untitled brand badge with a gold dot ("● Featured · 2019"), for featured cards
   * tab: the same badge raised over a photo (xs shadow), for the corner of featured listing cards
   */
  variant?: 'pill' | 'tab'
  /** adds " · 2019" to the pill */
  year?: number
  className?: string
}

/** FeaturedBadge: marks listings with an active featured placement (champagne gold accent). */
function FeaturedBadge({ variant = 'pill', year, className }: FeaturedBadgeProps) {
  const t = useT()
  return (
    <Badge
      data-slot="featured-badge"
      data-variant={variant}
      variant="brand"
      size={variant === 'tab' ? 'sm' : 'md'}
      dot
      className={cn(variant === 'tab' && 'bg-gold-50 shadow-xs', className)}
    >
      {year && variant === 'pill' ? t('listing.card.featuredYear', { year }) : t('common.featured')}
    </Badge>
  )
}

export { FeaturedBadge, type FeaturedBadgeProps }
