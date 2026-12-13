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
 * ImageWell: the honest fallback for a listing without a usable photo (BRIEF §4): a warm white
 * surface-2 well with the make and model in muted text. No pictograms, no placeholder art.
 * Size it with className (aspect ratio, radius); it fills its box.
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
    : { role: 'img', 'aria-label': name }

  return (
    <div
      data-slot="image-well"
      {...a11y}
      className={cn(
        'flex size-full flex-col items-center justify-center gap-1 overflow-hidden bg-surface-2 p-4 text-center select-none',
        className,
      )}
    >
      {hasVehicle ? (
        <>
          {make ? (
            <span className="text-badge tracking-badge text-muted uppercase">{make}</span>
          ) : null}
          {model ? (
            <span
              className={cn(
                'line-clamp-2 font-bold text-muted',
                size === 'sm' && 'text-small',
                size === 'md' && 'text-h3',
                size === 'lg' && 'text-h2',
              )}
            >
              {model}
            </span>
          ) : null}
        </>
      ) : (
        <span
          className={cn(
            'line-clamp-3 font-semibold text-muted',
            size === 'lg' ? 'text-body' : 'text-small',
          )}
        >
          {name}
        </span>
      )}
    </div>
  )
}

export { ImageWell, type ImageWellProps }
