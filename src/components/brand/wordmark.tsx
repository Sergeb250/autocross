import { Link } from 'react-router'
import { BRAND } from '@/config/brand'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type WordmarkSize = 'sm' | 'md' | 'lg'

const SIZES: Record<WordmarkSize, { text: string; square: string }> = {
  /** mobile headers, sidebars */
  sm: { text: 'text-h3', square: 'size-1.5' },
  /** top nav */
  md: { text: 'text-h2', square: 'size-1.5' },
  /** footer, splash */
  lg: { text: 'text-h1', square: 'size-2' },
}

interface WordmarkProps {
  size?: WordmarkSize
  /** Renders a link to Home (default). Pass false inside another link or on the splash. */
  link?: boolean
  className?: string
}

/**
 * AUTOCROSS in Urbanist 800, uppercase, tracking −0.04em, in ink, followed by a 6px gold square
 * sitting on the baseline. The name comes from BRAND and is never translated.
 */
function Wordmark({ size = 'md', link = true, className }: WordmarkProps) {
  const t = useT()
  const s = SIZES[size]
  const mark = (
    <span
      className={cn(
        'inline-flex items-baseline gap-[0.12em] font-brand font-extrabold tracking-wordmark text-ink uppercase',
        s.text,
      )}
    >
      {BRAND.name}
      <span aria-hidden="true" className={cn('inline-block shrink-0 bg-gold', s.square)} />
    </span>
  )

  if (!link) return <span className={cn('inline-flex', className)}>{mark}</span>

  return (
    <Link
      to="/"
      aria-label={t('shell.brand.home', { brand: BRAND.name })}
      className={cn('inline-flex items-center rounded-xs', className)}
    >
      {mark}
    </Link>
  )
}

export { Wordmark, type WordmarkProps, type WordmarkSize }
