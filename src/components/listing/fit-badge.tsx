import { CircleCheckIcon, InfinityIcon } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { PartFit } from '@/services/types'

interface FitBadgeProps {
  /** set by the services only when a fitment RECORD matches the selected vehicle */
  fit?: PartFit
  /** shows "Universal fit" when there is no fit record match */
  universal?: boolean
  /** shows the fitment notes ("Front axle only") under the badge */
  showNotes?: boolean
  className?: string
}

/**
 * FitBadge: "Fits RAV4 2019 · Seller-provided". Only rendered when PartView.fit exists (never
 * inferred from a name), and it always names the source. Manufacturer-catalogue and
 * verified-supplier records use the Untitled success badge; seller-provided records and
 * unverified imports a gray one. Long labels wrap instead of overflowing.
 */
function FitBadge({ fit, universal = false, showNotes = false, className }: FitBadgeProps) {
  const t = useT()
  if (!fit && !universal) return null

  const trusted = fit
    ? fit.source === 'manufacturer_catalogue' || fit.source === 'verified_supplier'
    : false
  const label = fit
    ? t('fitment.fitsWithSource', { vehicle: fit.vehicleLabel, source: t(fit.sourceKey) })
    : t('fitment.universal')
  const Icon = fit ? CircleCheckIcon : InfinityIcon

  return (
    <span
      data-slot="fit-badge"
      className={cn('inline-flex max-w-full min-w-0 flex-col gap-1 self-start', className)}
    >
      <span
        data-source={fit?.source ?? 'universal'}
        className={cn(
          'inline-flex max-w-full items-start gap-1 rounded-md py-0.5 pr-2 pl-1.5 text-xs font-medium ring-1 ring-inset',
          trusted
            ? 'bg-success-50 text-success-700 ring-success-200'
            : 'bg-gray-50 text-gray-700 ring-gray-200',
        )}
      >
        <Icon
          aria-hidden="true"
          strokeWidth={2}
          className={cn('mt-0.5 size-3.5 shrink-0', trusted ? 'text-success-600' : 'text-gray-500')}
        />
        <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
      </span>
      {showNotes && fit?.notes ? <span className="text-sm text-ink-3">{fit.notes}</span> : null}
    </span>
  )
}

export { FitBadge, type FitBadgeProps }
