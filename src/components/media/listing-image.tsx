import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Media } from '@/types'
import { ImageWell } from './image-well'

type ImageMedia = Pick<Media, 'url' | 'alt' | 'width' | 'height' | 'srcSet' | 'blurDataUrl'>

interface ListingImageProps {
  /** the photo; null or undefined shows the ImageWell */
  media?: ImageMedia | null
  /** overrides media.alt */
  alt?: string
  /** responsive sizes for srcSet, e.g. "(min-width: 1280px) 300px, (min-width: 768px) 50vw, 100vw" */
  sizes?: string
  /** above the fold (first card, hero): eager loading and high fetch priority */
  priority?: boolean
  fit?: 'cover' | 'contain'
  /**
   * Resolves seller uploads ("idb:<key>") to an object URL. Return undefined while the blob is
   * still loading. Without it, idb: photos show the ImageWell.
   */
  resolveSrc?: (url: string) => string | undefined
  /** what the ImageWell shows when there is no photo or it fails to load */
  fallback?: { make?: string; model?: string; label?: string }
  wellSize?: 'sm' | 'md' | 'lg'
  /** the frame: size, aspect ratio, radius */
  className?: string
  imgClassName?: string
}

const DEFAULT_SIZES = '(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw'

/**
 * ListingImage: a responsive listing photo. srcSet + sizes, explicit width and height (no layout
 * shift), lazy loading with async decoding (eager + high priority when `priority`), the media's
 * tiny blur as a placeholder until the photo has loaded, and the ImageWell when there is no photo
 * or it fails to load. The frame (aspect ratio, radius) comes from className.
 */
function ListingImage({
  media,
  alt,
  sizes = DEFAULT_SIZES,
  priority = false,
  fit = 'cover',
  resolveSrc,
  fallback,
  wellSize = 'md',
  className,
  imgClassName,
}: ListingImageProps) {
  const isUpload = Boolean(media?.url.startsWith('idb:'))
  const src = media ? (isUpload ? resolveSrc?.(media.url) : media.url) : undefined
  const pending = Boolean(media && isUpload && resolveSrc && src === undefined)
  const frame = cn('relative overflow-hidden bg-surface-2', className)

  if (!media || (isUpload && !resolveSrc)) {
    return (
      <div data-slot="listing-image" className={frame}>
        <ImageWell {...fallback} size={wellSize} />
      </div>
    )
  }

  if (pending || !src) {
    return (
      <div data-slot="listing-image" aria-busy="true" className={frame}>
        <BlurLayer blurDataUrl={media.blurDataUrl} visible />
      </div>
    )
  }

  return (
    <LoadedImage
      // a new photo starts over (loading → loaded | error) without an effect
      key={src}
      media={media}
      src={src}
      srcSet={isUpload ? undefined : media.srcSet}
      alt={alt ?? media.alt}
      sizes={sizes}
      priority={priority}
      fit={fit}
      fallback={fallback}
      wellSize={wellSize}
      frame={frame}
      imgClassName={imgClassName}
    />
  )
}

function BlurLayer({ blurDataUrl, visible }: { blurDataUrl?: string; visible: boolean }) {
  if (!blurDataUrl) return null
  return (
    <div
      aria-hidden="true"
      data-slot="listing-image-blur"
      style={{ backgroundImage: `url("${blurDataUrl}")` }}
      className={cn(
        'pointer-events-none absolute inset-0 scale-110 bg-cover bg-center blur-lg',
        'transition-opacity duration-250 ease-out',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    />
  )
}

function LoadedImage({
  media,
  src,
  srcSet,
  alt,
  sizes,
  priority,
  fit,
  fallback,
  wellSize,
  frame,
  imgClassName,
}: {
  media: ImageMedia
  src: string
  srcSet?: string
  alt: string
  sizes: string
  priority: boolean
  fit: 'cover' | 'contain'
  fallback?: { make?: string; model?: string; label?: string }
  wellSize: 'sm' | 'md' | 'lg'
  frame: string
  imgClassName?: string
}) {
  const [status, setStatus] = React.useState<'loading' | 'loaded' | 'error'>('loading')

  // a cached photo can finish before React attaches onLoad
  const imgRef = React.useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) setStatus('loaded')
  }, [])

  if (status === 'error') {
    return (
      <div data-slot="listing-image" className={frame}>
        <ImageWell {...fallback} size={wellSize} />
      </div>
    )
  }

  return (
    <div data-slot="listing-image" data-status={status} className={frame}>
      <BlurLayer blurDataUrl={media.blurDataUrl} visible={status !== 'loaded'} />
      <img
        ref={imgRef}
        src={src}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        width={media.width}
        height={media.height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={cn(
          'relative block size-full transition-opacity duration-250 ease-out',
          fit === 'cover' ? 'object-cover' : 'object-contain',
          status === 'loaded' ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
      />
    </div>
  )
}

export { ListingImage, type ListingImageProps }
