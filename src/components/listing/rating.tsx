import { StarIcon } from 'lucide-react'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface RatingProps {
  /** omitted means "Not rated" (never empty stars, BRIEF §4) */
  rating?: { avg: number; count: number }
  size?: 'sm' | 'md'
  /** shows "(23)" after the average (default true) */
  showCount?: boolean
  className?: string
}

/** Rating: five gold stars filled to the average with "4.6 (23)", or a plain "Not rated". */
function Rating({ rating, size = 'sm', showCount = true, className }: RatingProps) {
  const t = useT()
  const format = useFormat()

  if (!rating || rating.count === 0) {
    return (
      <span data-slot="rating" className={cn('text-small text-muted', className)}>
        {t('common.notRated')}
      </span>
    )
  }

  const avg = Math.max(0, Math.min(5, rating.avg))
  const star = size === 'sm' ? 'size-3.5' : 'size-4.5'

  return (
    <span
      data-slot="rating"
      role="img"
      aria-label={t('listing.rating.label', { avg: format.number(avg, 1), count: rating.count })}
      className={cn('inline-flex items-center gap-1.5', className)}
    >
      <span aria-hidden="true" className="inline-flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, avg - index))
          return (
            <span key={index} className={cn('relative inline-block', star)}>
              <StarIcon
                strokeWidth={1.75}
                className={cn('absolute inset-0 fill-line text-line', star)}
              />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <StarIcon strokeWidth={1.75} className={cn('fill-gold text-gold', star)} />
              </span>
            </span>
          )
        })}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'font-bold text-ink tabular-nums',
          size === 'sm' ? 'text-small' : 'text-body',
        )}
      >
        {format.number(avg, 1)}
        {showCount ? (
          <span className="ml-1 font-medium text-muted">({format.number(rating.count)})</span>
        ) : null}
      </span>
    </span>
  )
}

export { Rating, type RatingProps }
