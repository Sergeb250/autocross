import { CarFrontIcon, PackageIcon } from 'lucide-react'
import { ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { CarCard, PartCard, Rating } from '@/components/listing'
import { useFormat, useT } from '@/lib/i18n'
import { useCarSearch, usePartSearch } from '@/services/queries'
import { PAGE_SIZE, type Review } from '@/types'
import { useMediaQuery } from '../lib/use-media-query'
import { ResultsPagination } from './results-pagination'

interface ListingsTabProps {
  sellerId: string
  page: number
  onPageChange: (page: number) => void
}

const GRID = 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'

/** The seller's published cars (useCarSearch with sellerId), 24 per page. */
export function SellerCars({ sellerId, page, onPageChange }: ListingsTabProps) {
  const t = useT()
  const isPhone = !useMediaQuery('(min-width: 768px)')
  const results = useCarSearch({ sellerId, page })
  const variant = isPhone ? 'mobile' : 'grid'

  if (results.isError && !results.data) {
    return <ErrorState onRetry={() => void results.refetch()} retrying={results.isFetching} />
  }
  if (!results.data) return <ResultsSkeleton kind="car" variant={variant} count={3} layout />
  if (results.data.data.length === 0) {
    return <EmptyState icon={CarFrontIcon} titleAs="h3" title={t('parts.seller.noCars')} />
  }
  return (
    <div className="flex flex-col gap-6">
      <div className={isPhone ? 'flex flex-col gap-4' : GRID}>
        {results.data.data.map((car, index) => (
          <CarCard key={car.id} car={car} variant={variant} priority={index < 2} />
        ))}
      </div>
      <ResultsPagination
        page={page}
        pageSize={results.data.meta.pageSize || PAGE_SIZE}
        total={results.data.meta.total}
        onPageChange={onPageChange}
      />
    </div>
  )
}

/** The seller's published parts (usePartSearch with sellerId), 24 per page. */
export function SellerParts({ sellerId, page, onPageChange }: ListingsTabProps) {
  const t = useT()
  const isPhone = !useMediaQuery('(min-width: 768px)')
  const results = usePartSearch({ sellerId, page, sort: 'newest' })
  const variant = isPhone ? 'mobile' : 'grid'

  if (results.isError && !results.data) {
    return <ErrorState onRetry={() => void results.refetch()} retrying={results.isFetching} />
  }
  if (!results.data) return <ResultsSkeleton kind="part" variant={variant} count={3} layout />
  if (results.data.data.length === 0) {
    return <EmptyState icon={PackageIcon} titleAs="h3" title={t('parts.seller.noParts')} />
  }
  return (
    <div className="flex flex-col gap-6">
      <div className={isPhone ? 'flex flex-col gap-4' : GRID}>
        {results.data.data.map((part, index) => (
          <PartCard key={part.id} part={part} variant={variant} priority={index < 2} />
        ))}
      </div>
      <ResultsPagination
        page={page}
        pageSize={results.data.meta.pageSize || PAGE_SIZE}
        total={results.data.meta.total}
        onPageChange={onPageChange}
      />
    </div>
  )
}

/** Published (moderated) reviews, newest first. */
export function SellerReviews({ reviews }: { reviews: readonly Review[] }) {
  const t = useT()
  const format = useFormat()
  return (
    <div className="flex flex-col gap-4">
      <p className="text-small text-muted">{t('parts.seller.reviewsNote')}</p>
      <ul className="grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 shadow-card"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-body font-bold text-ink">{review.reviewerName}</p>
              <time dateTime={review.createdAt} className="shrink-0 text-small text-muted">
                {format.date(review.createdAt)}
              </time>
            </div>
            <Rating rating={{ avg: review.rating, count: 1 }} showCount={false} />
            <p className="text-body text-ink-2">{review.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
