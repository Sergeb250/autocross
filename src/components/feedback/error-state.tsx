import { CircleAlertIcon, RotateCcwIcon } from 'lucide-react'
import type * as React from 'react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  /** defaults to "Something went wrong." */
  title?: string
  /** defaults to "We couldn't load this. Check your connection and try again." */
  body?: React.ReactNode
  /** shows "Try again"; pass the query's refetch */
  onRetry?: () => void
  /** spinner on the retry button while the refetch runs */
  retrying?: boolean
  /** extra actions next to "Try again", e.g. a link home */
  actions?: React.ReactNode
  variant?: 'card' | 'plain'
  titleAs?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
}

/** A failed load: what happened in plain words and a retry. Announced to screen readers. */
function ErrorState({
  title,
  body,
  onRetry,
  retrying = false,
  actions,
  variant = 'card',
  titleAs: Title = 'h2',
  className,
}: ErrorStateProps) {
  const t = useT()
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn(
        'flex flex-col items-center px-6 py-10 text-center',
        variant === 'card' && 'rounded-card border border-line bg-surface md:py-14',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-danger-soft text-danger"
      >
        <CircleAlertIcon strokeWidth={1.75} className="size-6" />
      </span>
      <Title className="mt-4 text-h3 text-ink">{title ?? t('errors.generic')}</Title>
      <div className="mt-1.5 max-w-sm text-body text-ink-2">{body ?? t('errors.loadFailed')}</div>
      {onRetry || actions ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry ? (
            <Button variant="secondary" onClick={onRetry} loading={retrying}>
              {retrying ? null : <RotateCcwIcon strokeWidth={1.75} aria-hidden="true" />}
              {t('common.retry')}
            </Button>
          ) : null}
          {actions}
        </div>
      ) : null}
    </div>
  )
}

export { ErrorState, type ErrorStateProps }
