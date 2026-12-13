import type * as React from 'react'
import { Link } from 'react-router'
import { ArrowRight, LifeBuoy } from 'lucide-react'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { MobileHeader } from '@/components/shell/mobile-header'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** Shared layout of the static pages (/about, /contact, /help, /safety, /terms, /privacy, /credits). */
export function StaticPage({
  eyebrow,
  title,
  intro,
  children,
  aside,
  className,
}: {
  eyebrow: string
  title: string
  intro?: React.ReactNode
  children: React.ReactNode
  /** right column on desktop (contact card, page index) */
  aside?: React.ReactNode
  className?: string
}) {
  return (
    <main id="main" className={cn('pb-16', className)}>
      {/* phones: back, wordmark and EN/RW (the top nav covers this from 768px) */}
      <MobileHeader
        titleAs="p"
        title={<Wordmark size="sm" />}
        actions={<LanguageSwitch variant="compact" />}
      />
      <header className="container-app pt-2 pb-8 md:pt-12 md:pb-10">
        <p className="text-badge text-gold-ink uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-[22ch] text-h1 text-ink md:text-[40px] md:leading-[46px]">
          {title}
        </h1>
        {intro ? <p className="mt-4 max-w-[64ch] text-body text-ink-2">{intro}</p> : null}
      </header>
      <div
        className={cn(
          'container-app',
          aside && 'grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start',
        )}
      >
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
        {aside ? <aside className="flex flex-col gap-4 lg:sticky lg:top-24">{aside}</aside> : null}
      </div>
    </main>
  )
}

/** A white card section with an H2. */
export function StaticSection({
  id,
  title,
  children,
  className,
}: {
  id?: string
  title?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={id && title ? `${id}-title` : undefined}
      className={cn(
        'scroll-mt-24 rounded-card border border-line bg-surface p-5 shadow-card md:p-7',
        className,
      )}
    >
      {title ? (
        <h2 id={id ? `${id}-title` : undefined} className="text-h3 text-ink">
          {title}
        </h2>
      ) : null}
      <div className={cn('text-body text-ink-2', title && 'mt-2')}>{children}</div>
    </section>
  )
}

/** "Still need help?" card with links to /contact and /safety. */
export function SupportCard({ showSafety = true }: { showSafety?: boolean }) {
  const t = useT()
  return (
    <div className="rounded-card border border-line bg-surface-2 p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full border border-gold bg-surface text-gold-ink">
          <LifeBuoy aria-hidden className="size-4.5" strokeWidth={1.75} />
        </span>
        <h2 className="text-h3 text-ink">{t('pages.common.stillStuck')}</h2>
      </div>
      <p className="mt-3 text-small text-ink-2">{t('pages.common.stillStuckBody')}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link to="/contact">
            {t('pages.common.contactSupport')}
            <ArrowRight aria-hidden strokeWidth={1.75} />
          </Link>
        </Button>
        {showSafety ? (
          <Button asChild size="sm" variant="text">
            <Link to="/safety">{t('pages.common.readSafety')}</Link>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
