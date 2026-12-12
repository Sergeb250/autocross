import { GlobeIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { nowMs } from '@/lib/clock'
import { kigaliHour } from '@/lib/dates'
import { useI18n } from '@/lib/i18n'
import { useAppStore } from '@/store/app-store'
import { HomeWordmark } from './home-sections'

/** Greeting by the Kigali time of the demo clock: morning before 12:00, evening from 18:00. */
function useGreeting() {
  const { t } = useI18n()
  const hour = kigaliHour(nowMs())
  if (hour < 12) return t('greeting.morning')
  if (hour < 18) return t('greeting.afternoon')
  return t('greeting.evening')
}

/**
 * Mobile Home header (the desktop top nav comes from the layout): wordmark or greeting,
 * EN/RW switch and Log in for visitors.
 */
export function HomeHeader() {
  const { t, locale, setLocale } = useI18n()
  const role = useAppStore((s) => s.session.role)
  const greeting = useGreeting()
  const signedIn = role !== 'visitor'

  return (
    <header className="container-app flex h-16 items-center justify-between gap-3 md:hidden">
      {signedIn ? (
        <div className="min-w-0">
          <p className="text-small text-muted">{t('discovery.home.signedInAs')}</p>
          <p className="truncate text-h3 text-ink">{greeting}</p>
        </div>
      ) : (
        <HomeWordmark />
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLocale(locale === 'en' ? 'rw' : 'en')}
          aria-label={t('a11y.selectLanguage')}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-small font-bold text-ink shadow-card transition-colors hover:border-gold active:bg-gold-soft"
        >
          <GlobeIcon aria-hidden className="size-4 text-gold-ink" strokeWidth={1.75} />
          {locale === 'en' ? t('common.languageShort.en') : t('common.languageShort.rw')}
        </button>
        {!signedIn && (
          <Button asChild variant="text" size="sm">
            <Link to="/login">{t('nav.login')}</Link>
          </Button>
        )}
      </div>
    </header>
  )
}
