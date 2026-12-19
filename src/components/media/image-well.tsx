import type * as React from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface ImageWellProps {
  /** "Toyota" (catalogue names are never translated) */
  make?: string
  /** "RAV4" */
  model?: string
  /** used when there is no make and model, e.g. a part name */
  label?: string
  /** smaller type for thumbnails and dense cards */
  size?: 'sm' | 'md' | 'lg'
  className?: string
  /** decorative when the card already names the listing (the default) */
  decorative?: boolean
}

/**
 * ImageWell: the honest fallback for a listing without a usable photo (BRIEF §4): a gray-50 well
 * with the make and model (or the part name) in gray text and "No photo yet" under it. No
 * pictograms, no placeholder art. Size it with className (aspect ratio, radius); it fills its box.
 */
function ImageWell({
  make,
  model,
  label,
  size = 'md',
  className,
  decorative = true,
}: ImageWellProps) {
  const t = useT()
  const hasVehicle = Boolean(make || model)
  const name = hasVehicle
    ? [make, model].filter(Boolean).join(' ')
    : (label ?? t('listing.card.noPhoto'))
  const a11y: React.ComponentProps<'div'> = decorative
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': `${name}. ${t('listing.card.noPhoto')}` }

  return (
    <div
      data-slot="image-well"
      {...a11y}
      className={cn(
        'flex size-full flex-col items-center justify-center gap-1 overflow-hidden bg-surface-2 p-3 text-center select-none',
        className,
      )}
    >
      {hasVehicle ? (
        <>
          {make ? (
            <span className={cn('font-medium text-ink-3', size === 'sm' ? 'text-xs' : 'text-sm')}>
              {make}
            </span>
          ) : null}
          {model ? (
            <span
              className={cn(
                'line-clamp-2 font-semibold text-muted',
                size === 'sm' && 'text-sm',
                size === 'md' && 'text-lg',
                size === 'lg' && 'text-display-xs',
              )}
            >
              {model}
            </span>
          ) : null}
        </>
      ) : (
        <span
          className={cn(
            'line-clamp-3 font-semibold [overflow-wrap:anywhere] text-muted',
            size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-lg' : 'text-sm',
          )}
        >
          {name}
        </span>
      )}
      {size !== 'sm' && (hasVehicle || label) ? (
        <span className="text-xs text-ink-3">{t('listing.card.noPhoto')}</span>
      ) : null}
    </div>
  )
}

export { ImageWell, type ImageWellProps }
