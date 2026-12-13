import { CircleCheckIcon, InfinityIcon } from 'lucide-react'
import { useT } from '@/lib/i18n'
import type { PartFit } from '@/services/types'
import { cn } from '@/lib/utils'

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
 * inferred from a name), and it always names the source. Catalogue and verified-supplier records
 * get the gold look; seller-provided and unverified imports a neutral outline.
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
      className={cn('inline-flex max-w-full flex-col gap-1 self-start', className)}
    >
      <span
        data-source={fit?.source ?? 'universal'}
        className={cn(
          'inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-small font-semibold',
          trusted ? 'border-gold bg-gold-soft text-gold-ink' : 'border-line bg-surface text-ink-2',
        )}
      >
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      {showNotes && fit?.notes ? <span className="text-small text-muted">{fit.notes}</span> : null}
    </span>
  )
}

export { FitBadge, type FitBadgeProps }
