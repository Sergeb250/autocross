import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Untitled UI section header for marketplace pages: a gold eyebrow, a display-xs (display-sm
 * from 768px) title, gray-600 supporting text and an action on the right.
 */
export function SectionHeading({
  id,
  title,
  eyebrow,
  description,
  action,
  className,
}: {
  id?: string
  title: React.ReactNode
  eyebrow?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-8',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col">
        {eyebrow ? (
          <p className="mb-2 text-sm font-semibold text-gold-ink tabular-nums md:mb-3">{eyebrow}</p>
        ) : null}
        <h2 id={id} className="text-display-xs font-semibold text-ink md:text-display-sm">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-md text-ink-3 md:mt-2">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

/** "See all →": a gold link with a 44px hit area. */
export function SeeAllLink({ to, children }: { to: string; children?: React.ReactNode }) {
  const t = useT()
  return (
    <Link
      to={to}
      className="group/see relative inline-flex h-10 items-center gap-1.5 rounded-md text-sm font-semibold text-gold-ink transition-colors duration-100 ease-linear after:absolute after:-inset-1 hover:text-gold-700"
    >
      {children ?? t('common.seeAll')}
      <ArrowRightIcon
        aria-hidden="true"
        strokeWidth={2}
        className="size-4 transition-transform duration-150 ease-out group-hover/see:translate-x-0.5"
      />
    </Link>
  )
}

/**
 * Horizontal row with scroll-snap. Bleeds to the screen edge on phones; from 768px it shows
 * previous / next circles that scroll by one view.
 */
export function Rail({
  label,
  children,
  className,
  itemClassName,
}: {
  label: string
  children: React.ReactNode
  className?: string
  /** width of each item, e.g. "w-[78%] md:w-[300px]" */
  itemClassName?: string
}) {
  const t = useT()
  const ref = React.useRef<HTMLUListElement>(null)
  const [edges, setEdges] = React.useState({ start: true, end: false })

  const update = React.useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    })
  }, [])

  React.useEffect(() => {
    update()
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [update, children])

  const scroll = (direction: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' })
  }

  const items = React.Children.toArray(children)

  return (
    <div className={cn('group/rail relative', className)}>
      <ul
        ref={ref}
        aria-label={label}
        onScroll={update}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-5 pt-1 pb-3 md:mx-0 md:scroll-px-0 md:gap-6 md:px-0"
      >
        {items.map((child, index) => (
          <li key={index} className={cn('flex shrink-0 snap-start', itemClassName)}>
            {child}
          </li>
        ))}
      </ul>
      <IconCircle
        label={t('common.previous')}
        onClick={() => scroll(-1)}
        className={cn(
          'absolute top-[38%] -left-5 z-20 hidden -translate-y-1/2 shadow-md md:inline-flex',
          edges.start && 'md:hidden',
        )}
      >
        <ChevronLeftIcon strokeWidth={2} />
      </IconCircle>
      <IconCircle
        label={t('common.next')}
        onClick={() => scroll(1)}
        className={cn(
          'absolute top-[38%] -right-5 z-20 hidden -translate-y-1/2 shadow-md md:inline-flex',
          edges.end && 'md:hidden',
        )}
      >
        <ChevronRightIcon strokeWidth={2} />
      </IconCircle>
    </div>
  )
}
