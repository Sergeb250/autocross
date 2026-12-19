import { FlaskConicalIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useT } from '@/lib/i18n'

const KEY = 'autocross:demo-banner-dismissed'

/**
 * Slim notice above the public pages: everything is sample data (generated listings, sellers,
 * prices and contacts). Dismissed for the browser session; it comes back on the next visit so
 * generated records are never presented as real offers.
 */
function DemoBanner() {
  const t = useT()
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })
  if (hidden) return null
  return (
    <div
      role="region"
      aria-label={t('pages.about.demo.title')}
      className="border-b border-line bg-surface-2"
    >
      <div className="container-app flex min-h-10 items-center gap-3 py-2 text-sm text-ink-2">
        <FlaskConicalIcon aria-hidden="true" strokeWidth={2} className="size-4 shrink-0 text-gold-600" />
        <p className="min-w-0 flex-1">
          {t('ui.demo.banner')}{' '}
          <Link to="/about#demo" className="font-semibold whitespace-nowrap text-gold-ink underline-offset-4 hover:underline">
            {t('ui.demo.learnMore')}
          </Link>
        </p>
        <button
          type="button"
          aria-label={t('common.close')}
          onClick={() => {
            try {
              sessionStorage.setItem(KEY, '1')
            } catch {
              // storage unavailable: hide for this render only
            }
            setHidden(true)
          }}
          className="relative -mr-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-400 after:absolute after:-inset-1.5 hover:bg-surface-3 hover:text-gray-500"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  )
}

export { DemoBanner }
