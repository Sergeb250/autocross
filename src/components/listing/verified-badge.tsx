import { BadgeCheckIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Verification } from '@/types'

interface VerifiedBadgeProps {
  verification: Verification
  /**
   * label: seal + "Verified seller" as text (cards, seller rows)
   * pill: Untitled brand badge with the seal (detail summary, seller page)
   * icon: the seal alone, 20px (dense rows; still opens the scope)
   */
  variant?: 'label' | 'pill' | 'icon'
  className?: string
}

/** The verified seal: a gold-500 badge with a white check (non-text contrast 3.1:1). */
function Seal({ className }: { className?: string }) {
  return (
    <BadgeCheckIcon
      aria-hidden="true"
      strokeWidth={2}
      className={cn('shrink-0 fill-gold-500 text-white', className)}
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
          'relative inline-flex max-w-full shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap',
          'transition-[color,background-color,box-shadow] duration-100 ease-linear',
          // 44px hit area around the compact looks
          'after:absolute after:-inset-x-1 after:-inset-y-3',
          variant === 'label' &&
            'rounded-xs text-sm font-medium text-ink-2 hover:text-ink data-[state=open]:text-ink',
          variant === 'pill' &&
            'h-6 rounded-full bg-gold-50 pr-2.5 pl-1.5 text-sm font-medium text-gold-700 ring-1 ring-gold-200 ring-inset after:-inset-y-2.5 hover:bg-gold-100 data-[state=open]:bg-gold-100',
          variant === 'icon' && 'size-6 justify-center rounded-full after:-inset-2.5 hover:opacity-80',
          className,
        )}
      >
        <Seal className={variant === 'icon' ? 'size-5' : 'size-4'} />
        {variant === 'icon' ? null : <span className="truncate">{t('terms.verifiedSeller')}</span>}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)]">
        <div className="flex items-start gap-3">
          <Seal className="mt-0.5 size-5" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-sm font-semibold text-ink">{t('listing.verified.whatWeChecked')}</p>
            {scopeText ? <p className="text-sm text-ink-3">{scopeText}</p> : null}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { VerifiedBadge, type VerifiedBadgeProps }
