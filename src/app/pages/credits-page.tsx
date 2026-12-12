import type * as React from 'react'
import { ExternalLink, ImageOff } from 'lucide-react'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey } from '@/services/api'
import { useImageCredits } from '@/services/queries'
import type { ImageCredit } from '@/types'
import { StaticPage } from './static/static-layout'

const linkClass =
  'inline-flex items-center gap-1 rounded-sm font-semibold text-gold-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'

function CreditRow({ credit }: { credit: ImageCredit }) {
  const t = useT()
  return (
    <li className="grid gap-1 py-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center md:gap-6">
      <div className="min-w-0">
        <p className="text-body font-semibold text-ink">{credit.subject}</p>
        <p className="truncate font-mono text-[13px] text-muted">
          {credit.title.replace(/^File:/, '')}
        </p>
        {credit.derivedFrom ? (
          <p className="text-small text-muted">{t('pages.credits.derived')}</p>
        ) : null}
      </div>
      <p className="text-small text-ink-2">
        <span className="text-muted">{t('pages.credits.author')}: </span>
        {credit.author}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small">
        {credit.licenseUrl ? (
          <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className={linkClass}>
            {credit.license}
          </a>
        ) : (
          <span className="font-semibold text-ink-2">{credit.license}</span>
        )}
        <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className={linkClass}>
          {t('pages.credits.source')}
          <ExternalLink aria-hidden className="size-3.5" strokeWidth={1.75} />
        </a>
      </div>
    </li>
  )
}

export default function CreditsPage() {
  const t = useT()
  usePageTitle(t('pages.meta.credits'))
  const credits = useImageCredits()

  let body: React.ReactNode
  if (credits.isPending) {
    body = (
      <div className="flex flex-col gap-3" aria-busy="true">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-tile" />
        ))}
      </div>
    )
  } else if (credits.isError) {
    body = (
      <ErrorState
        title={t(apiErrorKey(credits.error))}
        onRetry={() => void credits.refetch()}
        retrying={credits.isFetching}
      />
    )
  } else if (credits.data.length === 0) {
    body = <EmptyState icon={ImageOff} title={t('pages.credits.empty')} />
  } else {
    body = (
      <section className="rounded-card border border-line bg-surface px-5 shadow-card md:px-7">
        <p className="border-b border-line py-4 text-small font-semibold text-muted">
          {t('pages.credits.count', { count: credits.data.length })}
        </p>
        <ul className="divide-y divide-line">
          {credits.data.map((credit) => (
            <CreditRow key={credit.id} credit={credit} />
          ))}
        </ul>
      </section>
    )
  }

  return (
    <StaticPage
      eyebrow={t('pages.credits.eyebrow')}
      title={t('pages.credits.title')}
      intro={t('pages.credits.intro')}
    >
      {body}
    </StaticPage>
  )
}
