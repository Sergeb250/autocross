import { Badge } from '@/components/ui/badge'
import { useT } from '@/lib/i18n'
import type { ListingStatus } from '@/types'

interface StatusChipProps {
  status: ListingStatus
  /** sm 22px (tables, cards) or md 24px */
  size?: 'sm' | 'md'
  className?: string
}

/**
 * Listing status as an Untitled UI pill badge with a dot: draft gray · submitted and changes
 * requested warning · published success · paused gray · sold black · out of stock and rejected
 * error · expired gray · archived white (modern).
 */
const STATUS_BADGE = {
  draft: 'gray',
  submitted: 'warning',
  changes_requested: 'warning',
  published: 'success',
  paused: 'gray',
  sold: 'dark',
  out_of_stock: 'error',
  expired: 'gray',
  rejected: 'error',
  archived: 'modern',
} as const satisfies Record<ListingStatus, string>

function StatusChip({ status, size = 'sm', className }: StatusChipProps) {
  const t = useT()
  return (
    <Badge
      data-slot="status-chip"
      data-status={status}
      variant={STATUS_BADGE[status]}
      size={size}
      dot
      className={className}
    >
      {t(`enums.listingStatus.${status}`)}
    </Badge>
  )
}

export { StatusChip, type StatusChipProps }
