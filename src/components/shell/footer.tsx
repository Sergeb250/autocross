import { Link } from 'react-router'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { BRAND } from '@/config/brand'
import { nowMs } from '@/lib/clock'
import { formatPhone } from '@/lib/contact'
import { kigaliDateKey } from '@/lib/dates'
import { useT, type TKey } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface FooterLink {
  to: string
  label: TKey
}

const COLUMNS: { title: TKey; links: FooterLink[] }[] = [
  {
    title: 'shell.footer.marketplace',
    links: [
      { to: '/cars', label: 'terms.carsForSale' },
      { to: '/parts', label: 'terms.spareParts' },
      { to: '/showroom', label: 'nav.showroom' },
      { to: '/sellers', label: 'shell.footer.sellers' },
      { to: '/sell', label: 'nav.sell' },
    ],
  },
  {
    title: 'shell.footer.support',
    links: [
      { to: '/help', label: 'footer.help' },
      { to: '/safety', label: 'footer.safety' },
      { to: '/trust', label: 'pages.meta.trust' },
      { to: '/listing-policy', label: 'pages.meta.listingPolicy' },
      { to: '/contact', label: 'footer.contact' },
    ],
  },
  {
    title: 'shell.footer.company',
    links: [
      { to: '/about', label: 'footer.about' },
      { to: '/terms', label: 'footer.terms' },
      { to: '/privacy', label: 'footer.privacy' },
      { to: '/cookies', label: 'pages.meta.cookies' },
      { to: '/credits', label: 'footer.credits' },
    ],
  },
]

const linkClassName = cn(
  'relative inline-flex min-h-8 items-center rounded-xs text-md font-semibold text-ink-3',
  'transition-colors duration-100 ease-linear hover:text-ink',
  'after:absolute after:inset-x-0 after:-inset-y-1.5',
)

/**
 * Site footer: wordmark and support line, three link columns (About, Contact, Help, Safety,
 * Terms, Privacy, Credits and the main sections), language switch and © year (demo clock).
 */
function Footer({ className }: { className?: string }) {
  const t = useT()
  const year = kigaliDateKey(nowMs()).slice(0, 4)

  return (
    <footer
      data-slot="footer"
      className={cn('mt-16 border-t border-line bg-surface md:mt-24', className)}
    >
      <div className="container-app grid gap-10 py-12 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] md:gap-8 md:py-16">
        <div className="flex flex-col items-start gap-4">
          <Wordmark size="md" />
          <p className="max-w-xs text-md text-ink-3">{t('brand.tagline')}</p>
          <div className="flex flex-col gap-0.5">
            <p className="text-sm text-ink-3">{t('shell.footer.supportLine')}</p>
            <Link to="/contact" className={cn(linkClassName, 'font-semibold text-gold-ink')}>
              {t('shell.footer.callOrWhatsapp', { phone: formatPhone(BRAND.supportPhone) })}
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:contents">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={t(column.title)} className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-muted">{t(column.title)}</p>
              <ul className="flex flex-col gap-1.5">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClassName}>
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-app flex flex-col items-start gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-3">
            {t('footer.rights', { year, brand: BRAND.name })}
            <span aria-hidden="true"> · </span>
            {t('footer.madeIn')}
          </p>
          <LanguageSwitch />
        </div>
      </div>
    </footer>
  )
}

export { Footer }
