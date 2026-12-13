import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type SkeletonKind = 'car' | 'part' | 'wishlist' | 'featured' | 'kpi'

interface ResultsSkeletonProps {
  kind?: SkeletonKind
  /** card variant, as on CarCard / PartCard */
  variant?: 'mobile' | 'grid' | 'list'
  count?: number
  /** wrap the cards in the standard results layout (default true) */
  layout?: boolean
  className?: string
}

/** Results layouts shared by pages and skeletons (desktop grid: 2 columns from 768, 3 from 1280). */
const LAYOUT: Record<'mobile' | 'grid' | 'list', string> = {
  mobile: 'flex flex-col gap-4',
  grid: 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3',
  list: 'flex flex-col gap-4',
}

function CardSkeleton({
  kind,
  variant,
}: {
  kind: SkeletonKind
  variant: 'mobile' | 'grid' | 'list'
}) {
  const frame = 'overflow-hidden rounded-card border border-line bg-surface shadow-card'
  if (kind === 'kpi') {
    return (
      <div className={cn(frame, 'flex flex-col gap-3 p-5')}>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-6 w-40" />
      </div>
    )
  }
  if (kind === 'featured') {
    return (
      <div className={cn(frame, 'flex flex-col gap-4 rounded-sheet p-5')}>
        <div className="flex justify-between">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="size-10 rounded-full" />
        </div>
        <Skeleton className="mx-auto aspect-[16/10] w-[86%]" />
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-6 w-3/5" />
            <Skeleton className="h-4 w-4/5" />
          </div>
          <Skeleton className="size-13 rounded-full" />
        </div>
      </div>
    )
  }
  if (variant === 'list') {
    return (
      <div className={cn(frame, 'flex')}>
        <Skeleton className="h-56 w-[42%] max-w-80 shrink-0 rounded-none" />
        <div className="flex flex-1 flex-col gap-3 p-5">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="mt-auto h-16 w-full" />
        </div>
      </div>
    )
  }
  if (variant === 'mobile' && kind === 'part') {
    return (
      <div className={cn(frame, 'flex flex-col gap-3 p-3')}>
        <div className="flex gap-3">
          <Skeleton className="size-28 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    )
  }
  if (variant === 'mobile' || kind === 'wishlist') {
    return (
      <div className={cn(frame, 'flex flex-col gap-3 p-4')}>
        <div className="flex justify-between gap-3">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
          </div>
          <Skeleton className="h-9 w-20" />
        </div>
        <Skeleton className="aspect-[16/10] w-full" />
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>
      </div>
    )
  }
  return (
    <div className={cn(frame, 'flex flex-col')}>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  )
}

/**
 * ResultsSkeleton: card-shaped placeholders for each card variant, in the results layout, while
 * a list loads. Announced once as "Loading content".
 */
function ResultsSkeleton({
  kind = 'car',
  variant = 'grid',
  count = 6,
  layout = true,
  className,
}: ResultsSkeletonProps) {
  const t = useT()
  const layoutClass =
    kind === 'kpi'
      ? 'grid grid-cols-2 gap-4 lg:grid-cols-4'
      : kind === 'featured'
        ? 'grid gap-5 md:grid-cols-2 xl:grid-cols-3'
        : LAYOUT[variant]
  return (
    <div
      role="status"
      aria-label={t('a11y.loadingContent')}
      data-slot="results-skeleton"
      className={cn(layout && layoutClass, className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <CardSkeleton key={index} kind={kind} variant={variant} />
      ))}
    </div>
  )
}

export { ResultsSkeleton, type ResultsSkeletonProps }
