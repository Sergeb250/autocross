import type * as React from 'react'
import { Link } from 'react-router'
import { ArrowRight, LifeBuoy } from 'lucide-react'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { MobileHeader } from '@/components/shell/mobile-header'
import { FeaturedIcon } from '@/components/data/featured-icon'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Shared layout of the information and legal pages (/about, /contact, /help, /safety, /trust,
 * /listing-policy, /terms, /privacy, /cookies, /credits): Untitled UI header section (gold
 * subheading, display title, large supporting text) and white content sections.
 */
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
      <header className="container-app pt-4 pb-10 md:pt-16 md:pb-14">
        <p className="text-sm font-semibold text-gold-ink md:text-md">{eyebrow}</p>
        <h1 className="mt-3 max-w-[24ch] text-display-sm font-semibold text-balance text-ink md:text-display-lg">
          {title}
        </h1>
        {intro ? <p className="mt-4 max-w-[64ch] text-lg text-ink-3 md:mt-6 md:text-xl">{intro}</p> : null}
      </header>
      <div
        className={cn(
          'container-app',
          aside && 'grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-16',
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
        'scroll-mt-24 rounded-card border border-line bg-surface p-5 shadow-xs md:p-8',
        className,
      )}
    >
      {title ? (
        <h2 id={id ? `${id}-title` : undefined} className="text-xl font-semibold text-ink">
          {title}
        </h2>
      ) : null}
      <div className={cn('text-md text-ink-3', title && 'mt-2')}>{children}</div>
    </section>
  )
}

/** "Still need help?" card with links to /contact and /safety. */
export function SupportCard({ showSafety = true }: { showSafety?: boolean }) {
  const t = useT()
  return (
    <div className="rounded-card border border-line bg-surface-2 p-5 md:p-6">
      <FeaturedIcon icon={LifeBuoy} theme="modern" size="lg" />
      <h2 className="mt-4 text-lg font-semibold text-ink">{t('pages.common.stillStuck')}</h2>
      <p className="mt-1 text-md text-ink-3">{t('pages.common.stillStuckBody')}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button asChild size="md">
          <Link to="/contact">
            {t('pages.common.contactSupport')}
            <ArrowRight aria-hidden strokeWidth={2} />
          </Link>
        </Button>
        {showSafety ? (
          <Button asChild size="md" variant="link">
            <Link to="/safety">{t('pages.common.readSafety')}</Link>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
