import { TERMS_VERSION } from '@/config/demo'
import { useT, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { StaticPage, StaticSection, SupportCard } from './static-layout'

const TERMS = [
  'service',
  'accounts',
  'listings',
  'prohibited',
  'contact',
  'liability',
  'changes',
] as const
const PRIVACY = ['collect', 'use', 'private', 'share', 'rights'] as const
const TRUST = [
  'verified',
  'notInspected',
  'review',
  'plate',
  'documents',
  'fitment',
  'reports',
  'audit',
] as const
const LISTING_POLICY = [
  'what',
  'accurate',
  'photos',
  'private',
  'prohibited',
  'review',
  'stock',
  'featured',
  'enforcement',
] as const
const COOKIES = ['what', 'why', 'thirdParty', 'clear', 'production'] as const

type Kind = 'terms' | 'privacy' | 'trust' | 'listingPolicy' | 'cookies'

function sectionsOf(kind: Kind, t: TFunction) {
  switch (kind) {
    case 'terms':
      return TERMS.map((key) => ({
        key,
        title: t(`pages.terms.sections.${key}.title`),
        body: t(`pages.terms.sections.${key}.body`),
      }))
    case 'privacy':
      return PRIVACY.map((key) => ({
        key,
        title: t(`pages.privacy.sections.${key}.title`),
        body: t(`pages.privacy.sections.${key}.body`),
      }))
    case 'trust':
      return TRUST.map((key) => ({
        key,
        title: t(`pages.trust.sections.${key}.title`),
        body: t(`pages.trust.sections.${key}.body`),
      }))
    case 'listingPolicy':
      return LISTING_POLICY.map((key) => ({
        key,
        title: t(`pages.listingPolicy.sections.${key}.title`),
        body: t(`pages.listingPolicy.sections.${key}.body`),
      }))
    case 'cookies':
      return COOKIES.map((key) => ({
        key,
        title: t(`pages.cookies.sections.${key}.title`),
        body: t(`pages.cookies.sections.${key}.body`),
      }))
  }
}

/**
 * /terms, /privacy, /trust, /listing-policy and /cookies: numbered sections with a "On this page"
 * index and the support card on desktop.
 */
export function LegalPage({ kind }: { kind: Kind }) {
  const t = useT()
  usePageTitle(t(`pages.meta.${kind}`))
  const sections = sectionsOf(kind, t)
  return (
    <StaticPage
      eyebrow={t(`pages.${kind}.eyebrow`)}
      title={t(`pages.${kind}.title`)}
      intro={t(`pages.${kind}.intro`, { version: TERMS_VERSION })}
      aside={
        <>
          <nav
            aria-label={t('pages.common.onThisPage')}
            className="hidden lg:block"
          >
            <p className="text-sm font-semibold text-gold-ink">{t('pages.common.onThisPage')}</p>
            <ol className="mt-3 flex flex-col gap-1">
              {sections.map((section, index) => (
                <li key={section.key}>
                  <a
                    href={`#${section.key}`}
                    className="flex min-h-9 items-center gap-2 rounded-md px-2 text-md font-semibold text-ink-3 hover:bg-surface-2 hover:text-ink"
                  >
                    <span className="w-5 font-medium text-muted tabular-nums">{index + 1}.</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <SupportCard />
        </>
      }
    >
      {sections.map((section, index) => (
        <StaticSection key={section.key} id={section.key} title={`${index + 1}. ${section.title}`}>
          <p>{section.body}</p>
        </StaticSection>
      ))}
    </StaticPage>
  )
}
