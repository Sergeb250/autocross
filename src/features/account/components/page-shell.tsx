import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { Link, useLocation } from 'react-router'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { useAuthGate, type AuthIntent } from '@/components/auth/auth-gate'
import { EmptyState } from '@/components/feedback/empty-state'
import { MobileHeader } from '@/components/shell/mobile-header'
import { PageHeader } from '@/components/shell/page-header'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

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

/** /favorites, /saved-searches and /account: phone header + desktop page header + content. */
export function AccountPageShell({
  title,
  description,
  actions,
  mobileActions,
  children,
  className,
}: AccountPageShellProps) {
  return (
    <main id="main" className={cn('flex-1 pb-16', className)}>
      <MobileHeader title={title} actions={mobileActions} />
      <div className="container-app">
        <PageHeader title={title} description={description} actions={actions} />
        {children}
      </div>
    </main>
  )
}

/**
 * /login, /register and /recover: a single centred card on the canvas with the warm glow. The
 * phone header shows the wordmark and EN/RW.
 */
export function AuthPageShell({
  title,
  intro,
  children,
  footer,
}: {
  title: string
  intro?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <main id="main" className="relative isolate flex-1 pb-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(120%_70%_at_50%_0%,#F1E4CC_0%,transparent_65%)]"
      />
      <MobileHeader
        titleAs="p"
        title={<Wordmark size="sm" />}
        actions={<LanguageSwitch variant="compact" />}
      />
      <div className="container-app flex justify-center pt-4 md:pt-14">
        <div className="flex w-full max-w-md flex-col gap-6">
          <div className="rounded-sheet border border-line bg-surface p-5 shadow-card sm:p-8">
            <h1 className="text-h1 text-balance text-ink">{title}</h1>
            {intro ? <p className="mt-2 text-body text-ink-2">{intro}</p> : null}
            <div className="mt-6">{children}</div>
          </div>
          {footer ? (
            <div className="flex flex-col items-center gap-1 text-center text-body text-ink-2">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </main>
  )
}

/** A white card section with an H2 and an optional line under it. */
export function SectionCard({
  id,
  title,
  description,
  action,
  children,
  className,
}: {
  id?: string
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const titleId = id ? `${id}-title` : undefined
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        'scroll-mt-24 rounded-card border border-line bg-surface p-5 shadow-card md:p-7',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id={titleId} className="text-h3 text-ink">
            {title}
          </h2>
          {description ? <p className="mt-1 text-small text-ink-2">{description}</p> : null}
        </div>
        {action}
      </div>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  )
}

/** Visitors on a page that needs an identity: what they get by logging in, and the two ways in. */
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
  const t = useT()
  const location = useLocation()
  const request = useAuthGate((s) => s.request)
  const next = encodeURIComponent(location.pathname + location.search)
  return (
    <EmptyState
      icon={icon}
      title={title}
      body={body}
      className={className}
      actions={
        <>
          <Button onClick={() => request(intent)}>{t('nav.login')}</Button>
          <Button asChild variant="secondary">
            <Link to={`/register?next=${next}`}>{t('nav.register')}</Link>
          </Button>
        </>
      }
    />
  )
}
