import { CarFrontIcon, WrenchIcon } from 'lucide-react'
import type * as React from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { useMediaSrc } from '@/services/queries'
import type { ListingType, Media } from '@/types'

const THUMB_SIZE = {
  sm: 'h-9 w-12',
  md: 'h-10 w-14',
  lg: 'h-14 w-20',
} as const

/** Listing photo for tables and lists (4:3-ish, 8px corners); an icon tile when there is none. */
export function ListingThumb({
  media,
  type,
  size = 'md',
  className,
}: {
  media?: Pick<Media, 'url' | 'srcSet'> | null
  type: ListingType
  size?: keyof typeof THUMB_SIZE
  className?: string
}) {
  const { src, srcSet } = useMediaSrc(media)
  const frame = cn(
    'shrink-0 overflow-hidden rounded-md border border-line bg-surface-2',
    THUMB_SIZE[size],
    className,
  )
  if (!src) {
    const Icon = type === 'part' ? WrenchIcon : CarFrontIcon
    return (
      <span aria-hidden="true" className={cn(frame, 'flex items-center justify-center')}>
        <Icon strokeWidth={1.75} className="size-4 text-gray-400" />
      </span>
    )
  }
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes="5rem"
      alt=""
      loading="lazy"
      decoding="async"
      className={cn(frame, 'object-cover')}
    />
  )
}

/**
 * The first cell of a listing row: thumbnail, title (a link when `href` is given) and the ref in
 * mono, with an optional line or block under it.
 */
export function ListingCell({
  type,
  media,
  title,
  reference,
  href,
  meta,
  children,
  size = 'md',
  className,
}: {
  type: ListingType
  media?: Pick<Media, 'url' | 'srcSet'> | null
  title: string
  reference?: string
  href?: string
  /** small text after the ref ("SKU TG-0412", "Edits AX-1042") */
  meta?: React.ReactNode
  /** extra block under the title (moderation note, stock controls on phones) */
  children?: React.ReactNode
  size?: keyof typeof THUMB_SIZE
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 items-start gap-3', className)}>
      <ListingThumb media={media} type={type} size={size} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {href ? (
          <Link
            to={href}
            className="w-fit max-w-full rounded-xs text-sm font-semibold text-ink [overflow-wrap:anywhere] hover:underline hover:underline-offset-4"
          >
            {title}
          </Link>
        ) : (
          <p className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">{title}</p>
        )}
        {reference || meta ? (
          <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-3">
            {reference ? <span className="font-mono tracking-wide uppercase">{reference}</span> : null}
            {meta}
          </p>
        ) : null}
        {children}
      </div>
    </div>
  )
}
