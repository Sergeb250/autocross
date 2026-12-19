import { CheckIcon, type LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { Link, useLocation } from 'react-router'
import { useAuthGate, type AuthIntent } from '@/components/auth/auth-gate'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { FeaturedIcon } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { MobileHeader } from '@/components/shell/mobile-header'
import { PageHeader } from '@/components/shell/page-header'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { LINK_HIT_AREA } from '../lib/styles'

interface AccountPageShellProps {
  title: string
  description?: React.ReactNode
  /** desktop header actions */
  actions?: React.ReactNode
  /** IconCircles on the right of the phone header */
  mobileActions?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/**
 * Pages of the account area (/account/*). AccountLayout (src/app/layouts/account-layout) owns the
 * container, the sidebar, the phone header and the section tabs; this renders the page's <main>,
 * its header (title, description, actions) and the content.
 */
export function AccountPageShell({
  title,
  description,
  actions,
  mobileActions,
  children,
  className,
}: AccountPageShellProps) {
  return (
    <main id="main" className={cn('min-w-0 flex-1 pb-16', className)}>
      <PageHeader
        showOnMobile
        title={title}
        description={description}
        actions={
          actions || mobileActions ? (
            <>
              {mobileActions ? <div className="flex gap-2 md:hidden">{mobileActions}</div> : null}
              {actions ? <div className="flex flex-wrap gap-3 max-md:w-full">{actions}</div> : null}
            </>
          ) : undefined
        }
        className="pt-4 md:pt-0"
      />
      {children}
    </main>
  )
}

/**
 * /login, /register and /recover: the Untitled UI authentication layout. A centred 400px column on
 * white: featured icon, title, supporting text, the form, then a footer line. Phones get a header
 * with the wordmark and EN/RW (the top nav carries both from 768px).
 */
export function AuthPageShell({
  icon,
  title,
  description,
  children,
  footer,
}: {
  icon: LucideIcon
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <main id="main" className="flex min-w-0 flex-1 flex-col pb-12 md:pb-24">
      <MobileHeader
        titleAs="p"
        title={<Wordmark size="sm" />}
        actions={<LanguageSwitch variant="compact" />}
      />
      <div className="container-app flex justify-center pt-6 md:pt-20">
        <div className="flex w-full max-w-[25rem] min-w-0 flex-col gap-8">
          <header className="flex flex-col items-center gap-6 text-center">
            <FeaturedIcon icon={icon} theme="modern" size="xl" />
            <div className="flex min-w-0 flex-col gap-2">
              <h1 className="text-display-xs font-semibold text-balance text-ink">{title}</h1>
              {description ? (
                <p className="text-md text-ink-3 [overflow-wrap:anywhere]">{description}</p>
              ) : null}
            </div>
          </header>
          {children}
          {footer ? (
            <footer className="flex flex-col items-center gap-2 text-center text-sm text-ink-3">
              {footer}
            </footer>
          ) : null}
        </div>
      </div>
    </main>
  )
}

/** "New to AUTOCROSS? Create an account": supporting text and a gold link, wrapping on phones. */
export function AuthFooterLine({ text, to, label }: { text: string; to: string; label: string }) {
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-1 gap-y-0.5">
      <span>{text}</span>
      <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
        <Link to={to}>{label}</Link>
      </Button>
    </p>
  )
}

const BENEFITS = ['favorites', 'searches', 'enquiries', 'sell'] as const

/** The four things an account adds, as an Untitled check list. */
export function AccountBenefits({ className }: { className?: string }) {
  const t = useT()
  return (
    <ul aria-label={t('account.prompt.benefitsLabel')} className={cn('flex flex-col gap-3', className)}>
      {BENEFITS.map((key) => (
        <li key={key} className="flex items-start gap-3 text-sm text-ink-2">
          <span
            aria-hidden="true"
            className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700"
          >
            <CheckIcon strokeWidth={2.5} className="size-3" />
          </span>
          <span className="min-w-0">{t(`account.prompt.benefits.${key}`)}</span>
        </li>
      ))}
    </ul>
  )
}

/** Log in (opens the login sheet) and Create account (/register, back here afterwards). */
export function SignInActions({
  intent = 'generic',
  className,
}: {
  intent?: AuthIntent
  className?: string
}) {
  const t = useT()
  const location = useLocation()
  const request = useAuthGate((s) => s.request)
  const next = encodeURIComponent(location.pathname + location.search)
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <Button onClick={() => request(intent)}>{t('nav.login')}</Button>
      <Button asChild variant="secondary">
        <Link to={`/register?next=${next}`}>{t('nav.register')}</Link>
      </Button>
    </div>
  )
}

/**
 * Visitors on a page that needs an identity: what they get by logging in, and the two ways in.
 * Pages never redirect visitors; browsing stays open.
 */
export function SignInPrompt({
  icon,
  title,
  body,
  intent = 'generic',
  className,
}: {
  icon: LucideIcon
  title: string
  body: string
  intent?: AuthIntent
  className?: string
}) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      body={body}
      className={className}
      actions={<SignInActions intent={intent} className="justify-center" />}
    />
  )
}

/** Untitled inline alert: a featured icon and one or two short lines, for notes on a page. */
export function InfoNote({
  icon,
  children,
  className,
}: {
  icon: LucideIcon
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 items-start gap-3 rounded-card border border-line bg-surface-2 p-4 text-sm text-ink-2',
        className,
      )}
    >
      <FeaturedIcon icon={icon} theme="modern" size="sm" />
      <div className="flex min-w-0 flex-col gap-0.5 pt-1.5 [overflow-wrap:anywhere]">{children}</div>
    </div>
  )
}
