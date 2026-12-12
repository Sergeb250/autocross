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

type Kind = 'terms' | 'privacy'

function sectionsOf(kind: Kind, t: TFunction) {
  if (kind === 'terms') {
    return TERMS.map((key) => ({
      key,
      title: t(`pages.terms.sections.${key}.title`),
      body: t(`pages.terms.sections.${key}.body`),
    }))
  }
  return PRIVACY.map((key) => ({
    key,
    title: t(`pages.privacy.sections.${key}.title`),
    body: t(`pages.privacy.sections.${key}.body`),
  }))
}

/** /terms and /privacy: numbered sections with an index on desktop. */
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
            className="hidden rounded-card border border-line bg-surface p-5 lg:block"
          >
            <p className="text-badge text-muted uppercase">{t('pages.common.onThisPage')}</p>
            <ol className="mt-3 flex flex-col gap-1">
              {sections.map((section, index) => (
                <li key={section.key}>
                  <a
                    href={`#${section.key}`}
                    className="flex min-h-9 items-center gap-2 rounded-btn px-2 text-small text-ink-2 hover:bg-gold-soft hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <span className="w-5 text-muted tabular-nums">{index + 1}.</span>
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
