import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface FeaturedBadgeProps {
  /**
   * pill: white pill with a gold dot ("● Featured · 2019"), on photos and featured cards
   * tab: the gold ribbon tab in the top-left corner of a featured grid card (ref 05 "TOP")
   */
  variant?: 'pill' | 'tab'
  /** adds " · 2019" to the pill */
  year?: number
  className?: string
}

/** FeaturedBadge: marks listings with an active featured placement. */
function FeaturedBadge({ variant = 'pill', year, className }: FeaturedBadgeProps) {
  const t = useT()
  if (variant === 'tab') {
    return (
      <span
        data-slot="featured-badge"
        data-variant="tab"
        className={cn(
          'inline-flex h-6 items-center rounded-br-btn bg-gold px-3 text-badge tracking-badge text-ink uppercase',
          className,
        )}
      >
        {t('common.featured')}
      </span>
    )
  }
  return (
    <span
      data-slot="featured-badge"
      data-variant="pill"
      className={cn(
        'inline-flex h-7 items-center gap-2 rounded-full bg-surface px-3 text-small font-semibold whitespace-nowrap text-ink shadow-card',
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
      {year ? t('listing.card.featuredYear', { year }) : t('common.featured')}
    </span>
  )
}

export { FeaturedBadge, type FeaturedBadgeProps }
