import { cn } from '@/lib/utils'

interface GhostTitleProps {
  /** the model name, e.g. "Prado"; shown uppercase */
  children: string
  /**
   * card: 96px (featured cards, 120px from 768px)
   * hero: 96px on phones, 150px from 768px, 180px from 1024px (detail hero, Showroom)
   */
  size?: 'card' | 'hero'
  /** horizontal anchor; the word overflows and is clipped by the parent */
  align?: 'center' | 'start'
  className?: string
}

/**
 * GhostTitle: the huge, faint model name behind the car (BRIEF §3). Urbanist 800, uppercase,
 * a 7% gold-ink tint (D-001), clipped by its card: the parent must be `relative overflow-hidden`.
 * Purely decorative (aria-hidden); position it with className (e.g. "top-6").
 */
function GhostTitle({ children, size = 'card', align = 'center', className }: GhostTitleProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="ghost-title"
      className={cn(
        'pointer-events-none absolute z-0 font-extrabold tracking-wordmark whitespace-nowrap text-ghost uppercase select-none',
        'leading-[0.8]',
        size === 'card' && 'text-[96px] md:text-[120px]',
        size === 'hero' && 'text-[96px] md:text-[150px] lg:text-[180px]',
        align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0',
        className,
      )}
    >
      {children}
    </span>
  )
}

export { GhostTitle, type GhostTitleProps }
