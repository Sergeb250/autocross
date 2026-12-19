import { Link } from 'react-router'
import { BadgeCheck, EyeOff, FlaskConical, Phone, Search, ShieldCheck, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { StaticPage, StaticSection, SupportCard } from './static/static-layout'

const STEPS = [
  { key: 'browse', icon: Search },
  { key: 'contact', icon: Phone },
  { key: 'meet', icon: Users },
] as const

export default function AboutPage() {
  const t = useT()
  usePageTitle(t('pages.meta.about'))
  return (
    <StaticPage
      eyebrow={t('pages.about.eyebrow')}
      title={t('pages.about.title')}
      intro={t('pages.about.intro')}
      aside={<SupportCard />}
    >
      <StaticSection id="how" title={t('pages.about.how.title')}>
        <ol className="mt-2 grid gap-3 md:grid-cols-3">
          {STEPS.map(({ key, icon: Icon }, index) => (
            <li key={key} className="rounded-tile bg-surface-2 p-4">
              <div className="flex items-center gap-2 text-gold-ink">
                <Icon aria-hidden className="size-4.5" strokeWidth={1.75} />
                <span className="text-small font-bold tabular-nums">0{index + 1}</span>
              </div>
              <p className="mt-2 text-small text-ink-2">{t(`pages.about.how.${key}`)}</p>
            </li>
          ))}
        </ol>
      </StaticSection>
      <StaticSection id="verification" title={t('pages.about.verification.title')}>
        <p className="flex gap-3">
          <BadgeCheck
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-gold-ink"
            strokeWidth={1.75}
          />
          <span>{t('pages.about.verification.body')}</span>
        </p>
      </StaticSection>
      <StaticSection id="moderation" title={t('pages.about.moderation.title')}>
        <p className="flex gap-3">
          <ShieldCheck
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-gold-ink"
            strokeWidth={1.75}
          />
          <span>{t('pages.about.moderation.body')}</span>
        </p>
      </StaticSection>
      <StaticSection id="privacy" title={t('pages.about.privacy.title')}>
        <p className="flex gap-3">
          <EyeOff aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-ink" strokeWidth={1.75} />
          <span>{t('pages.about.privacy.body')}</span>
        </p>
      </StaticSection>
      <StaticSection id="demo" title={t('pages.about.demo.title')}>
        <p className="flex gap-3">
          <FlaskConical
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-gold-ink"
            strokeWidth={1.75}
          />
          <span>{t('pages.about.demo.body')}</span>
        </p>
        <ul className="mt-4 flex list-disc flex-col gap-2 pl-8 marker:text-gold">
          {(['catalogue', 'people', 'contact', 'storage'] as const).map((key) => (
            <li key={key}>{t(`pages.about.demo.points.${key}`)}</li>
          ))}
        </ul>
      </StaticSection>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/cars">{t('pages.about.ctaCars')}</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/parts">{t('pages.about.ctaParts')}</Link>
        </Button>
      </div>
    </StaticPage>
  )
}
