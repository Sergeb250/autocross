import {
  BadgeCheckIcon,
  ChevronLeftIcon,
  EyeIcon,
  FlagIcon,
  HandshakeIcon,
  LockIcon,
  type LucideIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link, useLocation } from 'react-router'
import { Wordmark } from '@/components/brand/wordmark'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { TERMS_VERSION } from '@/config/demo'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useAcceptTerms } from '@/services/queries'
import { LanguageChoice } from './language-choice'
import { PhoneOtpForm } from './phone-otp-form'

type Step = 'language' | 'terms' | 'phone'
const STEPS: Step[] = ['language', 'terms', 'phone']

const BULLETS: {
  key: 'marketplace' | 'inspect' | 'verified' | 'phone' | 'report'
  icon: LucideIcon
}[] = [
  { key: 'marketplace', icon: HandshakeIcon },
  { key: 'inspect', icon: EyeIcon },
  { key: 'verified', icon: BadgeCheckIcon },
  { key: 'phone', icon: LockIcon },
  { key: 'report', icon: FlagIcon },
]

/** The Terms and Privacy pages stay readable (they open in a new tab from the gate). */
const OPEN_PATHS = ['/terms', '/privacy']

/**
 * First-run gate (BRIEF.md §9): EN/RW choice → terms summary → phone (+250) → 6-digit OTP →
 * "Agree and continue". Mounted by the root layout while the terms have not been accepted;
 * acceptTerms records the phone, terms version and time in the app store, which unmounts it.
 * It cannot be dismissed, and it does not sign anyone in.
 */
export default function FirstRunGate() {
  const { pathname } = useLocation()
  if (OPEN_PATHS.includes(pathname)) return null
  return <GateDialog />
}

function GateDialog() {
  const { t, locale, setLocale } = useI18n()
  const [step, setStep] = React.useState<Step>('language')
  const acceptTerms = useAcceptTerms()
  const index = STEPS.indexOf(step)
  const titleRef = React.useRef<HTMLHeadingElement>(null)

  React.useEffect(() => {
    if (step !== 'phone') titleRef.current?.focus()
  }, [step])

  const back = index > 0 ? () => setStep(STEPS[index - 1]!) : undefined
  const next = () => setStep(STEPS[index + 1]!)

  const title =
    step === 'language'
      ? t('account.gate.language.title')
      : step === 'terms'
        ? t('account.gate.terms.title')
        : t('account.gate.phone.title')
  const description =
    step === 'language'
      ? t('account.gate.language.body')
      : step === 'terms'
        ? t('account.gate.terms.body')
        : t('account.gate.phone.body')

  return (
    <Dialog open modal>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        className={cn(
          'top-0 left-0 flex h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0',
          'data-[state=open]:zoom-in-100',
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(120%_70%_at_50%_0%,#F1E4CC_0%,transparent_65%)]"
        />
        <div className="relative mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pt-4 pb-[max(24px,env(safe-area-inset-bottom))] md:pt-10">
          <div className="grid h-12 grid-cols-[44px_1fr_44px] items-center">
            {back ? (
              <Button
                variant="secondary"
                size="icon"
                onClick={back}
                aria-label={t('common.back')}
                className="shadow-card"
              >
                <ChevronLeftIcon strokeWidth={1.75} />
              </Button>
            ) : (
              <span />
            )}
            <div className="flex justify-center">
              <Wordmark size="sm" link={false} />
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 md:mt-12">
            <ol className="flex gap-1.5" aria-hidden="true">
              {STEPS.map((s, i) => (
                <li
                  key={s}
                  className={cn(
                    'h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out',
                    i === index ? 'w-6 bg-gold' : i < index ? 'w-1.5 bg-gold' : 'w-1.5 bg-line',
                  )}
                />
              ))}
            </ol>
            <p className="text-badge tracking-badge text-gold-ink uppercase">
              {t('account.gate.step', { step: index + 1, total: STEPS.length })}
            </p>
          </div>

          <DialogTitle
            ref={titleRef}
            tabIndex={-1}
            className="mt-4 text-[32px] leading-9 font-extrabold text-balance outline-none md:text-display"
          >
            {title}
          </DialogTitle>
          <DialogDescription className="mt-3 text-body text-ink-2">{description}</DialogDescription>

          <div className="mt-8 flex flex-1 flex-col">
            {step === 'language' ? (
              <>
                <LanguageChoice
                  value={locale}
                  onValueChange={setLocale}
                  label={t('account.gate.language.title')}
                  className="sm:grid-cols-1"
                />
                <Button
                  size="lg"
                  trailingChevron
                  onClick={next}
                  className="mt-auto w-full md:mt-10"
                >
                  {t('common.continue')}
                </Button>
              </>
            ) : null}

            {step === 'terms' ? (
              <>
                <ul className="flex flex-col gap-4">
                  {BULLETS.map(({ key, icon: Icon }) => (
                    <li key={key} className="flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold bg-surface text-gold-ink"
                      >
                        <Icon strokeWidth={1.75} className="size-4.5" />
                      </span>
                      <span className="pt-2 text-body text-ink">
                        {t(`account.gate.terms.bullets.${key}`)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-small">
                  <GateLink to="/terms" label={t('account.gate.terms.readTerms')} />
                  <GateLink to="/privacy" label={t('account.gate.terms.readPrivacy')} />
                </p>
                <Button
                  size="lg"
                  trailingChevron
                  onClick={next}
                  className="mt-auto w-full md:mt-10"
                >
                  {t('common.continue')}
                </Button>
              </>
            ) : null}

            {step === 'phone' ? (
              <PhoneOtpForm
                autoFocus
                submitLabel={t('account.gate.agree')}
                onVerify={async (input) => {
                  await acceptTerms.mutateAsync(input)
                }}
                footnote={
                  <p className="text-small text-muted">
                    {t('account.gate.version', { version: TERMS_VERSION })}
                  </p>
                }
              />
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function GateLink({ to, label }: { to: string; label: string }) {
  const { t } = useI18n()
  return (
    <Link
      to={to}
      target="_blank"
      rel="noopener"
      className="rounded-xs font-bold text-gold-ink underline decoration-gold underline-offset-4 hover:decoration-gold-ink"
    >
      {label}
      <span className="sr-only"> ({t('account.gate.terms.newTab')})</span>
    </Link>
  )
}
