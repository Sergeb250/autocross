import { Link } from 'react-router'
import { CircleCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'

/** Shown after a wizard submits (or saves changes). */
export function DoneScreen({
  title,
  body,
  href,
}: {
  title: string
  body: string
  /** public page of the listing, when it is live */
  href?: string | undefined
}) {
  const t = useT()
  return (
    <main id="main" className="container-app max-w-[640px] py-12 md:py-20">
      <div className="rounded-sheet border border-line bg-surface p-6 text-center shadow-card md:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold bg-gold-soft text-gold-ink">
          <CircleCheck aria-hidden className="size-6" strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 text-h2 text-ink">{title}</h1>
        <p className="mx-auto mt-2 max-w-[44ch] text-body text-ink-2">{body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {href ? (
            <Button asChild>
              <Link to={href}>{t('sell.wizard.viewListing')}</Link>
            </Button>
          ) : null}
          <Button asChild variant={href ? 'secondary' : 'primary'}>
            <Link to="/dashboard/inventory">{t('sell.wizard.goDashboard')}</Link>
          </Button>
          <Button asChild variant="text">
            <Link to="/sell">{t('sell.wizard.sellAnother')}</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
