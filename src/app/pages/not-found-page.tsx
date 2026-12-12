import { Link } from 'react-router'
import { Car, Cog, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

export default function NotFoundPage() {
  const t = useT()
  usePageTitle(t('pages.meta.notFound'))
  return (
    <main id="main" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-glow" />
      <div className="relative container-app flex min-h-[60dvh] flex-col items-start justify-center gap-4 py-16 md:items-center md:text-center">
        <p
          aria-hidden
          className="text-[96px] leading-none font-extrabold tracking-[-0.04em] text-gold-ink/10 select-none md:text-[160px]"
        >
          {t('pages.notFound.code')}
        </p>
        <h1 className="text-h1 text-ink">{t('pages.notFound.title')}</h1>
        <p className="max-w-[48ch] text-body text-ink-2">{t('pages.notFound.body')}</p>
        <div className="mt-2 flex flex-wrap gap-3 md:justify-center">
          <Button asChild>
            <Link to="/">
              <Home aria-hidden strokeWidth={1.75} />
              {t('pages.notFound.home')}
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/cars">
              <Car aria-hidden strokeWidth={1.75} />
              {t('pages.notFound.cars')}
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/parts">
              <Cog aria-hidden strokeWidth={1.75} />
              {t('pages.notFound.parts')}
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
