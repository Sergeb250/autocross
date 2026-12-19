import { Link } from 'react-router'
import { ArrowUpRight, Camera, Car, Cog, FileText, Tag, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useDeleteDraft, useDrafts } from '@/services/queries'
import type { ListingDraft } from '@/types'
import { SellerGate } from '../components/seller-gate'

function draftTitle(draft: ListingDraft, fallback: string): string {
  const v = draft.values as { title?: unknown; nameEn?: unknown }
  const title = typeof v.title === 'string' ? v.title : typeof v.nameEn === 'string' ? v.nameEn : ''
  return title.trim() || fallback
}

function Drafts() {
  const t = useT()
  const format = useFormat()
  const drafts = useDrafts()
  const remove = useDeleteDraft()
  if (drafts.isPending) return <Skeleton className="h-20 w-full rounded-card" />
  const list = drafts.data ?? []
  if (list.length === 0) return null
  return (
    <section className="mt-10">
      <h2 className="text-h3 text-ink">{t('sell.hub.drafts')}</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {list.map((draft) => {
          const isCar = draft.listingType === 'car'
          return (
            <li
              key={draft.id}
              className="flex items-center gap-3 rounded-card border border-line bg-surface p-3 pl-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-2 text-gold-ink">
                {isCar ? (
                  <Car aria-hidden className="size-4.5" strokeWidth={1.75} />
                ) : (
                  <Cog aria-hidden className="size-4.5" strokeWidth={1.75} />
                )}
              </span>
              <Link
                to={`/sell/${draft.listingType}${draft.listingId ? '/' + draft.listingId + '/edit' : ''}?draft=${draft.id}`}
                className="min-w-0 flex-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <p className="truncate text-body font-semibold text-ink">
                  {draftTitle(
                    draft,
                    isCar ? t('sell.hub.untitledCar') : t('sell.hub.untitledPart'),
                  )}
                </p>
                <p className="text-small text-muted">
                  {t('sell.hub.draftUpdated', { time: format.relative(draft.updatedAt) })}
                </p>
              </Link>
              <Button
                size="icon"
                variant="ghost"
                aria-label={t('sell.hub.deleteDraft')}
                loading={remove.isPending && remove.variables === draft.id}
                onClick={() => remove.mutate(draft.id)}
              >
                <Trash2 aria-hidden strokeWidth={1.75} />
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const CHOICES = [
  { to: '/sell/car', key: 'car', icon: Car, image: '/images/toyota-rav4-xa50-01-960.webp' },
  { to: '/sell/part', key: 'part', icon: Cog, image: '/images/part-brakes-01-960.webp' },
] as const

export default function SellPage() {
  const t = useT()
  usePageTitle(t('sell.meta.sell'))
  return (
    <SellerGate>
      <main id="main" className="relative overflow-hidden pb-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-glow"
        />
        <div className="relative container-app max-w-[960px] pt-6 md:pt-14">
          <p className="text-badge text-gold-ink uppercase">{t('sell.hub.eyebrow')}</p>
          <h1 className="mt-2 text-h1 text-ink md:text-[40px] md:leading-[46px]">
            {t('sell.hub.title')}
          </h1>
          <p className="mt-3 max-w-[60ch] text-body text-ink-2">{t('sell.hub.body')}</p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {CHOICES.map(({ to, key, icon: Icon, image }) => (
              <Link
                key={key}
                to={to}
                className="group overflow-hidden rounded-sheet border border-line bg-surface shadow-card transition-shadow hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                  <img
                    src={image}
                    alt=""
                    width={960}
                    height={540}
                    decoding="async"
                    className="size-full object-cover transition-transform duration-250 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                </div>
                <div className="flex items-center gap-4 p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold bg-surface text-gold-ink">
                    <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-h3 text-ink">{t(`sell.hub.${key}.title`)}</h2>
                    <p className="text-small text-muted">{t(`sell.hub.${key}.body`)}</p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold bg-surface text-gold-ink transition-colors group-hover:bg-gold-soft">
                    <ArrowUpRight aria-hidden className="size-5" strokeWidth={1.75} />
                    <span className="sr-only">{t('sell.hub.start')}</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <Drafts />

          <section className="mt-10 rounded-card border border-line bg-surface-2 p-5 md:p-6">
            <h2 className="text-h3 text-ink">{t('sell.hub.tips.title')}</h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-3">
              {[
                { key: 'photos', icon: Camera },
                { key: 'papers', icon: FileText },
                { key: 'price', icon: Tag },
              ].map(({ key, icon: Icon }) => (
                <li key={key} className="flex gap-3 text-small text-ink-2">
                  <Icon
                    aria-hidden
                    className="mt-0.5 size-4.5 shrink-0 text-gold-ink"
                    strokeWidth={1.75}
                  />
                  {t(`sell.hub.tips.${key as 'photos' | 'papers' | 'price'}`)}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </SellerGate>
  )
}
