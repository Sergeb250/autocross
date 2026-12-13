import { BadgeCheckIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Verification } from '@/types'

interface VerifiedBadgeProps {
  verification: Verification
  /**
   * label: seal + "Verified seller" (cards, seller rows)
   * pill: gold-soft pill with the seal and label (detail summary, seller page)
   * icon: the seal alone, 20px (dense rows; still opens the scope)
   */
  variant?: 'label' | 'pill' | 'icon'
  className?: string
}

/** The gold seal: champagne gold with a white check (BRIEF §3: verified seals are gold). */
function Seal({ className }: { className?: string }) {
  return (
    <BadgeCheckIcon
      aria-hidden="true"
      strokeWidth={1.75}
      className={cn('shrink-0 fill-gold text-surface', className)}
    />
  )
}

/**
 * VerifiedBadge: shown only for verified sellers. Tapping it opens a popover with the exact
 * verification scope ("Business registration checked with RDB on 14 Nov 2026. Vehicles and parts
 * are not inspected by AUTOCROSS."), so it never implies an inspection. Renders nothing for
 * pending, unverified or rejected sellers.
 */
function VerifiedBadge({ verification, variant = 'label', className }: VerifiedBadgeProps) {
  const t = useT()
  const format = useFormat()
  if (verification.status !== 'verified') return null

  const scope = verification.scope
  const scopeText = scope
    ? t(`verification.scope.${scope.kind}`, { date: format.date(scope.checkedAt) })
    : null

  return (
    <Popover>
      <PopoverTrigger
        data-slot="verified-badge"
        data-variant={variant}
        aria-label={variant === 'icon' ? t('listing.verified.showScope') : undefined}
        className={cn(
          'relative inline-flex shrink-0 items-center gap-1.5 rounded-full whitespace-nowrap',
          'transition-[color,background-color,border-color] duration-200 ease-out',
          // 44px hit area around the compact looks
          'after:absolute after:-inset-x-1 after:-inset-y-3',
          variant === 'label' &&
            'text-small font-semibold text-ink-2 hover:text-gold-ink active:text-gold-ink data-[state=open]:text-gold-ink',
          variant === 'pill' &&
            'h-8 border border-gold bg-gold-soft px-3 text-small font-bold text-gold-ink after:-inset-y-1.5 hover:bg-gold-press active:bg-gold-press',
          variant === 'icon' && 'size-6 justify-center after:-inset-2.5 hover:opacity-80',
          className,
        )}
      >
        <Seal className={variant === 'icon' ? 'size-5' : 'size-4.5'} />
        {variant === 'icon' ? null : <span>{t('terms.verifiedSeller')}</span>}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)]">
        <div className="flex items-start gap-3">
          <Seal className="mt-0.5 size-6" />
          <div className="flex flex-col gap-1">
            <p className="text-body font-bold text-ink">{t('listing.verified.whatWeChecked')}</p>
            {scopeText ? <p className="text-small text-ink-2">{scopeText}</p> : null}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { VerifiedBadge, type VerifiedBadgeProps }
