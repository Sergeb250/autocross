import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Building blocks of /dev/ui, shared by every section (primitives now, composites later).
 * Development-only page: labels are plain English (docs/DECISIONS.md D-015).
 */

/** One top-level part of the page (Primitives, Composites…) with its anchor and heading. */
function DevSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <header className="mb-6 flex flex-col gap-2 md:mb-8">
        <h2 id={`${id}-title`} className="text-h1 text-ink">
          {title}
        </h2>
        {description ? <p className="max-w-3xl text-body text-ink-2">{description}</p> : null}
      </header>
      {children}
    </section>
  )
}

/** A white card grouping one family of components. */
function DevBlock({
  id,
  title,
  description,
  className,
  children,
}: {
  id: string
  title: string
  description?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'min-w-0 scroll-mt-6 rounded-card border border-line bg-surface p-5 shadow-card md:p-8',
        className,
      )}
    >
      <header className="mb-6 flex flex-col gap-1 md:mb-8">
        <h3 id={`${id}-title`} className="text-h2 text-ink">
          {title}
        </h3>
        {description ? <p className="max-w-3xl text-small text-muted">{description}</p> : null}
      </header>
      <div className="flex flex-col gap-10">{children}</div>
    </section>
  )
}

/** A titled group inside a block ("Variants and states", "Sizes"…). */
function DevGroup({
  title,
  description,
  className,
  children,
}: {
  title: string
  description?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-4', className)}>
      <div className="flex flex-col gap-0.5">
        <h4 className="text-h3 text-ink">{title}</h4>
        {description ? <p className="text-small text-muted">{description}</p> : null}
      </div>
      {children}
    </div>
  )
}

/** One example with its state caption above it. */
function Specimen({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('flex min-w-0 flex-col items-start gap-2.5', className)}>
      <span className="text-badge tracking-badge text-muted uppercase">{label}</span>
      {children}
    </div>
  )
}

/** Responsive grid of specimens: columns at least `min` wide (default 15rem). */
function SpecimenGrid({
  className,
  min = '15rem',
  children,
}: {
  className?: string
  min?: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{ '--specimen-min': min } as React.CSSProperties}
      className={cn(
        'grid grid-cols-[repeat(auto-fill,minmax(min(100%,var(--specimen-min)),1fr))] gap-x-6 gap-y-7',
        className,
      )}
    >
      {children}
    </div>
  )
}

/**
 * Focuses an element once it mounts, without scrolling the page, so one example on the page
 * shows the real :focus-visible ring (React's autoFocus would scroll it into view).
 */
function useAutoFocus<T extends HTMLElement>() {
  return React.useCallback((node: T | null) => {
    node?.focus({ preventScroll: true })
  }, [])
}

/**
 * State classes drawn statically so hover, pressed and focus show in screenshots. They mirror
 * the hover:/active: classes of the primitives and the global :focus-visible rule.
 */
const SIMULATED_FOCUS = 'outline-2 outline-offset-2 outline-gold'

export { DevSection, DevBlock, DevGroup, Specimen, SpecimenGrid, useAutoFocus, SIMULATED_FOCUS }
