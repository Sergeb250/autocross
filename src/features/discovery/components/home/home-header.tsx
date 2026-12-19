import { GlobeIcon } from 'lucide-react'
import { Link } from 'react-router'
import { DistrictSelector } from '@/components/shell/district-selector'
import { Button } from '@/components/ui/button'
import { nowMs } from '@/lib/clock'
import { kigaliHour } from '@/lib/dates'
import { useI18n } from '@/lib/i18n'
import { useSession } from '@/services/queries'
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
 * Phone Home header (the desktop top nav comes from the layout). Visitors: the wordmark, the
 * EN/RW switch and Log in. Signed-in users: "Good evening, Aline" with their district selector.
 */
export function HomeHeader() {
  const { t, locale, setLocale } = useI18n()
  const role = useAppStore((s) => s.session.role)
  const session = useSession()
  const greeting = useGreeting()
  const signedIn = role !== 'visitor'
  const firstName = session.data?.current?.user.name.split(' ')[0]

  return (
    <header className="container-app flex min-h-16 items-center justify-between gap-3 py-2 md:hidden">
      {signedIn ? (
        <div className="flex min-w-0 flex-col items-start">
          <p className="truncate text-lg font-semibold text-ink">
            {firstName ? t('greeting.withName', { greeting, name: firstName }) : greeting}
          </p>
          <DistrictSelector className="-ml-3 h-8" />
        </div>
      ) : (
        <HomeWordmark />
      )}
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setLocale(locale === 'en' ? 'rw' : 'en')}
          aria-label={t('a11y.selectLanguage')}
        >
          <GlobeIcon aria-hidden="true" strokeWidth={1.75} />
          {locale === 'en' ? t('common.languageShort.en') : t('common.languageShort.rw')}
        </Button>
        {!signedIn ? (
          <Button asChild variant="secondary" size="sm">
            <Link to="/login">{t('nav.login')}</Link>
          </Button>
        ) : null}
      </div>
    </header>
  )
}
