import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** Section heading with an optional eyebrow, a muted line and a "See all" link on the right. */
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
    <div className={cn('mb-4 flex items-end justify-between gap-4 md:mb-6', className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-badge text-gold-ink uppercase tabular-nums">{eyebrow}</p>
        ) : null}
        <h2 id={id} className="text-h2 text-ink md:text-h1">
          {title}
        </h2>
        {description ? <p className="mt-1 text-body text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

/** "See all" text link with a chevron. */
export function SeeAllLink({ to, children }: { to: string; children?: React.ReactNode }) {
  const t = useT()
  return (
    <Link
      to={to}
      className="inline-flex h-11 items-center gap-1 rounded-full px-3 text-small font-bold text-gold-ink transition-colors duration-200 ease-out hover:bg-gold-soft active:bg-gold-press"
    >
      {children ?? t('common.seeAll')}
      <ChevronRightIcon aria-hidden className="size-4" strokeWidth={1.75} />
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
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pt-1 pb-4 md:mx-0 md:scroll-px-0 md:gap-5 md:px-0"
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
          'absolute top-[38%] -left-5 z-20 hidden -translate-y-1/2 md:inline-flex',
          edges.start && 'md:hidden',
        )}
      >
        <ChevronLeftIcon strokeWidth={1.75} />
      </IconCircle>
      <IconCircle
        label={t('common.next')}
        onClick={() => scroll(1)}
        className={cn(
          'absolute top-[38%] -right-5 z-20 hidden -translate-y-1/2 md:inline-flex',
          edges.end && 'md:hidden',
        )}
      >
        <ChevronRightIcon strokeWidth={1.75} />
      </IconCircle>
    </div>
  )
}
