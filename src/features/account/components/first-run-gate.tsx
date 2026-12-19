import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  EyeIcon,
  FlagIcon,
  HandshakeIcon,
  LanguagesIcon,
  LockIcon,
  ScrollTextIcon,
  SmartphoneIcon,
  type LucideIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link, useLocation } from 'react-router'
import { Wordmark } from '@/components/brand/wordmark'
import { FeaturedIcon } from '@/components/data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { TERMS_VERSION } from '@/config/demo'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useAcceptTerms } from '@/services/queries'
import { LINK_HIT_AREA } from '../lib/styles'
import { LanguageChoice } from './language-choice'
import { PhoneOtpForm } from './phone-otp-form'

type Step = 'language' | 'terms' | 'phone'
const STEPS: Step[] = ['language', 'terms', 'phone']

const STEP_ICON: Record<Step, LucideIcon> = {
  language: LanguagesIcon,
  terms: ScrollTextIcon,
  phone: SmartphoneIcon,
}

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
 * "Agree and continue". An Untitled modal from 640px and a full-screen sheet on phones. Mounted by
 * the root layout while the terms have not been accepted; acceptTerms records the phone, terms
 * version and time in the app store, which unmounts it. It cannot be dismissed, and it does not
 * sign anyone in.
 */
export default function FirstRunGate() {
  const { pathname } = useLocation()
  if (OPEN_PATHS.includes(pathname) || (import.meta.env.DEV && pathname.startsWith('/dev/')))
    return null
  return <GateDialog />
}

function GateDialog() {
  const { t, locale, setLocale } = useI18n()
  const [step, setStep] = React.useState<Step>('language')
  const [otpStep, setOtpStep] = React.useState<'phone' | 'code'>('phone')
  const acceptTerms = useAcceptTerms()
  const index = STEPS.indexOf(step)
  const titleRef = React.useRef<HTMLHeadingElement>(null)

  React.useEffect(() => {
    if (step !== 'phone') titleRef.current?.focus()
  }, [step])

  const back = () => {
    setOtpStep('phone')
    setStep(STEPS[Math.max(0, index - 1)]!)
  }
  const next = () => setStep(STEPS[Math.min(STEPS.length - 1, index + 1)]!)

  const title =
    step === 'language'
      ? t('account.gate.language.title')
      : step === 'terms'
        ? t('account.gate.terms.title')
        : otpStep === 'code'
          ? t('account.gate.code.title')
          : t('account.gate.phone.title')
  const description =
    step === 'language'
      ? t('account.gate.language.body')
      : step === 'terms'
        ? t('account.gate.terms.body')
        : otpStep === 'code'
          ? t('account.gate.code.body')
          : t('account.gate.phone.body')

  const backButton = (
    <Button variant="tertiary" size="lg" onClick={back} className="w-full">
      <ArrowLeftIcon aria-hidden="true" />
      {t('common.back')}
    </Button>
  )

  return (
    <Dialog open modal>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        className={cn(
          'flex flex-col gap-0 p-0 sm:max-w-[30rem]',
          'max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:data-[state=open]:zoom-in-100',
        )}
      >
        <div className="flex min-h-full flex-1 flex-col gap-6 px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <Wordmark size="sm" link={false} />
            <Badge variant="brand" size="md">
              {t('account.gate.demo')}
            </Badge>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-ink-3">
              {t('account.gate.step', { step: index + 1, total: STEPS.length })}
            </p>
            <div aria-hidden="true" className="grid grid-cols-3 gap-2">
              {STEPS.map((s, i) => (
                <span
                  key={s}
                  className={cn(
                    'h-1.5 rounded-full transition-colors duration-200 ease-out',
                    i <= index ? 'bg-gold-500' : 'bg-gray-200',
                  )}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <FeaturedIcon icon={STEP_ICON[step]} theme="modern" size="lg" />
            <div className="flex flex-col gap-1">
              <DialogTitle
                ref={titleRef}
                tabIndex={-1}
                className="text-display-xs font-semibold text-balance outline-none sm:text-lg"
              >
                {title}
              </DialogTitle>
              <DialogDescription className="text-md text-ink-3 sm:text-sm">
                {description}
              </DialogDescription>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-6">
            {step === 'language' ? (
              <>
                <LanguageChoice
                  value={locale}
                  onValueChange={setLocale}
                  label={t('account.gate.language.title')}
                />
                <div className="mt-auto flex flex-col gap-4">
                  <Button size="lg" onClick={next} className="w-full">
                    {t('common.continue')}
                  </Button>
                  <p className="text-center text-sm text-ink-3">{t('account.gate.demoNote')}</p>
                </div>
              </>
            ) : null}

            {step === 'terms' ? (
              <>
                <ul className="flex flex-col gap-4">
                  {BULLETS.map(({ key, icon }) => (
                    <li key={key} className="flex items-start gap-3">
                      <FeaturedIcon icon={icon} color="brand" size="sm" />
                      <span className="min-w-0 pt-1.5 text-sm text-ink-2">
                        {t(`account.gate.terms.bullets.${key}`)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <GateLink to="/terms" label={t('account.gate.terms.readTerms')} />
                  <GateLink to="/privacy" label={t('account.gate.terms.readPrivacy')} />
                </p>
                <div className="mt-auto flex flex-col gap-3">
                  <Button size="lg" onClick={next} className="w-full">
                    {t('common.continue')}
                  </Button>
                  {backButton}
                </div>
              </>
            ) : null}

            {step === 'phone' ? (
              <>
                <PhoneOtpForm
                  autoFocus
                  submitLabel={t('account.gate.agree')}
                  onStepChange={setOtpStep}
                  onVerify={async (input) => {
                    await acceptTerms.mutateAsync(input)
                  }}
                  footnote={
                    <p className="text-sm text-ink-3">
                      {t('account.gate.version', { version: TERMS_VERSION })}
                    </p>
                  }
                />
                <div className="mt-auto">{backButton}</div>
              </>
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
    <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
      <Link to={to} target="_blank" rel="noopener">
        {label}
        <span className="sr-only"> ({t('account.gate.terms.newTab')})</span>
      </Link>
    </Button>
  )
}
