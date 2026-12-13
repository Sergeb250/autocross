import { HeartIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { IconCircle } from '@/components/brand/icon-circle'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { isApiError } from '@/services/api'
import { useIsFavorite, useToggleFavorite } from '@/services/queries'
import type { ListingType } from '@/types'
import { PhotoIconButton } from './photo-icon-button'

interface FavoriteButtonProps {
  listingType: ListingType
  listingId: string
  /**
   * circle: the 44px IconCircle (detail header, featured cards)
   * square: the white 36px square on photos (cards, ref 05)
   */
  variant?: 'circle' | 'square'
  /** 40px circle for dense rows */
  compact?: boolean
  disabled?: boolean
  className?: string
}

/**
 * FavoriteButton: an optimistic heart (useToggleFavorite flips the cache at once and rolls back on
 * failure). Visitors get the login sheet first (useRequireAuth('favorite', …)) and the heart is
 * saved after they log in. aria-pressed carries the state.
 */
function FavoriteButton({
  listingType,
  listingId,
  variant = 'square',
  compact = false,
  disabled = false,
  className,
}: FavoriteButtonProps) {
  const t = useT()
  const requireAuth = useRequireAuth()
  const favorite = useIsFavorite({ listingType, listingId })
  const toggle = useToggleFavorite()

  const onClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    requireAuth('favorite', () => {
      const next = !favorite
      toggle.mutate(
        { listingType, listingId, favorite: next },
        {
          onSuccess: () =>
            toast.success(t(next ? 'listing.favorite.added' : 'listing.favorite.removed')),
          onError: (error) => {
            if (isApiError(error) && error.code === 'unauthorized') return
            toast.error(t('listing.favorite.failed'))
          },
        },
      )
    })
  }

  const label = t(favorite ? 'a11y.removeFavorite' : 'a11y.addFavorite')
  const heart = (
    <HeartIcon
      aria-hidden="true"
      strokeWidth={1.75}
      className={cn(
        'transition-transform duration-200 ease-out motion-safe:group-active/fav:scale-90',
        favorite && 'fill-current',
      )}
    />
  )

  if (variant === 'circle') {
    return (
      <IconCircle
        label={label}
        aria-pressed={favorite}
        active={favorite}
        compact={compact}
        disabled={disabled}
        onClick={onClick}
        data-slot="favorite-button"
        className={cn('group/fav relative z-10', className)}
      >
        {heart}
      </IconCircle>
    )
  }

  return (
    <PhotoIconButton
      label={label}
      aria-pressed={favorite}
      active={favorite}
      disabled={disabled}
      onClick={onClick}
      data-slot="favorite-button"
      className={cn('group/fav', className)}
    >
      {heart}
    </PhotoIconButton>
  )
}

export { FavoriteButton, type FavoriteButtonProps }
