import { BadgeCheck, Banknote, Flag, Hash, MapPin, ScanSearch, Wrench } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { StaticPage, StaticSection, SupportCard } from './static/static-layout'

const TIPS = [
  { key: 'meet', icon: MapPin },
  { key: 'vin', icon: ScanSearch },
  { key: 'deposit', icon: Banknote },
  { key: 'inspect', icon: Wrench },
  { key: 'parts', icon: Hash },
  { key: 'verified', icon: BadgeCheck },
] as const

export default function SafetyPage() {
  const t = useT()
  usePageTitle(t('pages.meta.safety'))
  return (
    <StaticPage
      eyebrow={t('pages.safety.eyebrow')}
      title={t('pages.safety.title')}
      intro={t('pages.safety.intro')}
      aside={<SupportCard showSafety={false} />}
    >
      <ol className="grid gap-4 md:grid-cols-2">
        {TIPS.map(({ key, icon: Icon }, index) => (
          <li key={key} className="rounded-card border border-line bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-full border border-gold bg-surface text-gold-ink">
                <Icon aria-hidden className="size-4.5" strokeWidth={1.75} />
              </span>
              <span className="text-small font-bold text-muted tabular-nums">0{index + 1}</span>
            </div>
            <h2 className="mt-4 text-h3 text-ink">{t(`pages.safety.tips.${key}.title`)}</h2>
            <p className="mt-1.5 text-small text-ink-2">{t(`pages.safety.tips.${key}.body`)}</p>
          </li>
        ))}
      </ol>
      <StaticSection id="report" title={t('pages.safety.report.title')}>
        <p className="flex gap-3">
          <Flag aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-ink" strokeWidth={1.75} />
          <span>{t('pages.safety.report.body')}</span>
        </p>
        <p className="mt-4 rounded-tile bg-surface-2 p-4 text-small font-semibold text-ink">
          {t('pages.safety.emergency')}
        </p>
      </StaticSection>
    </StaticPage>
  )
}
