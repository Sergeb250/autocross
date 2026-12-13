import type * as React from 'react'
import { useEffect } from 'react'
import { Link, useBlocker } from 'react-router'
import { ArrowLeft, Check, ChevronRight, CloudCheck, Loader2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Layout of a sell wizard: title, stepper, autosave status, the step body, and a sticky footer
 * with Back / Continue (or Submit). Leaving with unsaved changes asks first.
 */
export function WizardShell({
  title,
  steps,
  step,
  onStep,
  onBack,
  onNext,
  nextLabel,
  nextLoading,
  saving,
  savedAt,
  guard,
  error,
  children,
}: {
  title: string
  steps: string[]
  step: number
  /** jump to an earlier step from the stepper */
  onStep: (index: number) => void
  onBack: () => void
  onNext: () => void
  nextLabel: string
  nextLoading?: boolean
  saving: boolean
  savedAt: string | null
  /** block navigation away (unsaved changes) */
  guard: boolean
  error?: string | null
  children: React.ReactNode
}) {
  const t = useT()
  const format = useFormat()
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      guard && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (!guard) return
    const handler = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [guard])

  const last = step === steps.length - 1
  return (
    <main id="main" className="pb-32 md:pb-16">
      <div className="container-app max-w-[920px] pt-4 md:pt-10">
        <div className="flex items-center justify-between gap-3">
          <Button asChild variant="text" size="sm" className="-ml-3">
            <Link to="/sell">
              <ArrowLeft aria-hidden strokeWidth={1.75} />
              {t('sell.meta.sell')}
            </Link>
          </Button>
          <p className="flex items-center gap-1.5 text-small text-muted" aria-live="polite">
            {saving ? (
              <>
                <Loader2 aria-hidden className="size-4 animate-spin" strokeWidth={1.75} />
                {t('sell.wizard.saving')}
              </>
            ) : savedAt ? (
              <>
                <CloudCheck aria-hidden className="size-4 text-gold-ink" strokeWidth={1.75} />
                {t('sell.wizard.saved', { time: format.time(savedAt) })}
              </>
            ) : (
              t('sell.wizard.notSaved')
            )}
          </p>
        </div>
        <h1 className="mt-3 text-h1 text-ink">{title}</h1>
        <p className="mt-1 text-small text-muted">
          {t('sell.wizard.stepOf', { current: step + 1, total: steps.length })} · {steps[step]}
        </p>

        <ol className="mt-5 no-scrollbar flex gap-2 overflow-x-auto pb-1" aria-label={title}>
          {steps.map((label, index) => {
            const done = index < step
            const current = index === step
            return (
              <li key={label} className="shrink-0">
                <button
                  type="button"
                  disabled={index > step}
                  onClick={() => onStep(index)}
                  aria-current={current ? 'step' : undefined}
                  className={cn(
                    'flex h-10 items-center gap-2 rounded-full border px-3.5 text-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
                    current && 'border-gold bg-gold-soft font-bold text-gold-ink',
                    done && 'border-line bg-surface text-ink-2 hover:border-gold',
                    !current && !done && 'border-line bg-surface-2 text-muted',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-5 place-items-center rounded-full text-[11px] font-bold tabular-nums',
                      current
                        ? 'bg-surface text-gold-ink'
                        : done
                          ? 'bg-gold-soft text-gold-ink'
                          : 'bg-surface text-muted',
                    )}
                  >
                    {done ? <Check aria-hidden className="size-3" strokeWidth={2.5} /> : index + 1}
                  </span>
                  {label}
                </button>
              </li>
            )
          })}
        </ol>

        <div className="mt-6 rounded-sheet border border-line bg-surface p-5 shadow-card md:p-8">
          {error ? (
            <p
              role="alert"
              className="mb-5 rounded-tile bg-danger-soft px-4 py-3 text-small font-semibold text-danger"
            >
              {error}
            </p>
          ) : null}
          {children}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-6 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <div className="mx-auto flex max-w-[920px] items-center justify-between gap-3">
            <Button
              variant="secondary"
              size="lg"
              className="md:h-11"
              onClick={onBack}
              disabled={step === 0}
            >
              {t('sell.wizard.back')}
            </Button>
            <Button size="lg" className="md:h-11" onClick={onNext} loading={nextLoading}>
              {nextLabel}
              {last ? null : <ChevronRight aria-hidden strokeWidth={1.75} />}
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog open={blocker.state === 'blocked'}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sell.wizard.leaveTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('sell.wizard.leaveBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.reset?.()}>
              {t('sell.wizard.stay')}
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => blocker.proceed?.()}>
              {t('sell.wizard.leave')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

/** Section heading inside a step. */
export function StepTitle({ title, body }: { title: string; body?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-h2 text-ink">{title}</h2>
      {body ? <p className="mt-1 text-body text-muted">{body}</p> : null}
    </div>
  )
}
