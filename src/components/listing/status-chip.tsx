import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { ListingStatus } from '@/types'
import { TONE_DOT, TONE_FILL, TONE_TEXT, type Tone } from './tones'

interface StatusChipProps {
  status: ListingStatus
  className?: string
}

/**
 * BRIEF §3 status colours adapted to D-001 (no black fills): draft muted outline · submitted and
 * changes requested warning · published success · paused ink-2 neutral · sold an ink outline ·
 * out of stock and rejected danger · expired muted · archived muted outline.
 */
const STATUS_TONE: Record<ListingStatus, { tone: Tone; className?: string }> = {
  draft: { tone: 'muted' },
  submitted: { tone: 'warning' },
  changes_requested: { tone: 'warning' },
  published: { tone: 'success' },
  paused: { tone: 'neutral' },
  sold: { tone: 'neutral', className: 'border-ink-2 bg-surface text-ink' },
  out_of_stock: { tone: 'danger' },
  expired: { tone: 'muted', className: 'border-transparent bg-surface-2' },
  rejected: { tone: 'danger' },
  archived: { tone: 'muted' },
}

/** StatusChip: a 24px badge with a dot for every ListingStatus. */
function StatusChip({ status, className }: StatusChipProps) {
  const t = useT()
  const { tone, className: extra } = STATUS_TONE[status]
  return (
    <span
      data-slot="status-chip"
      data-status={status}
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-badge tracking-badge whitespace-nowrap uppercase',
        TONE_FILL[tone],
        TONE_TEXT[tone],
        extra,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', TONE_DOT[tone], status === 'sold' && 'bg-ink')}
      />
      {t(`enums.listingStatus.${status}`)}
    </span>
  )
}

export { StatusChip, type StatusChipProps }
