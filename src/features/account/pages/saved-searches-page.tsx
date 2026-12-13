import { BellRingIcon, BookmarkIcon, CarFrontIcon, Trash2Icon, WrenchIcon } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { useSearchNames } from '@/components/filters'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import {
  useDeleteSavedSearch,
  useMarkSavedSearchViewed,
  useSavedSearches,
  useUpdateSavedSearch,
} from '@/services/queries'
import type { SavedSearchView } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'
import { searchFilterLabels } from '../lib/search-summary'

/** /saved-searches: label, filter summary, new matches, alerts switch, run and delete. */
export default function SavedSearchesPage() {
  const t = useT()
  usePageTitle(t('account.meta.savedSearches'))
  const role = useAppStore((s) => s.session.role)

  return (
    <AccountPageShell
      title={t('account.savedSearches.title')}
      description={t('account.savedSearches.intro')}
    >
      {role === 'visitor' ? (
        <SignInPrompt
          icon={BookmarkIcon}
          intent="savedSearch"
          title={t('account.savedSearches.visitorTitle')}
          body={t('account.savedSearches.visitorBody')}
          className="mt-2"
        />
      ) : (
        <SavedSearchList />
      )}
    </AccountPageShell>
  )
}

function SavedSearchList() {
  const t = useT()
  const searches = useSavedSearches()

  if (searches.isPending) {
    return (
      <div
        role="status"
        aria-label={t('a11y.loadingContent')}
        className="flex flex-col gap-4 pt-2 md:pt-0"
      >
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5 shadow-card"
          >
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-2 h-11 w-full" />
          </div>
        ))}
      </div>
    )
  }
  if (searches.isError) {
    return <ErrorState onRetry={() => searches.refetch()} retrying={searches.isFetching} />
  }
  if (searches.data.length === 0) {
    return (
      <EmptyState
        icon={BookmarkIcon}
        title={t('account.savedSearches.emptyTitle')}
        body={t('account.savedSearches.emptyBody')}
        actions={
          <>
            <Button asChild>
              <Link to="/cars">{t('account.favorites.browseCars')}</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/parts">{t('account.favorites.browseParts')}</Link>
            </Button>
          </>
        }
      />
    )
  }
  return (
    <ul className="grid gap-4 pt-2 md:pt-0 lg:grid-cols-2">
      {searches.data.map((search) => (
        <li key={search.id} className="flex">
          <SavedSearchCard search={search} />
        </li>
      ))}
    </ul>
  )
}

function SavedSearchCard({ search }: { search: SavedSearchView }) {
  const t = useT()
  const format = useFormat()
  const names = useSearchNames()
  const update = useUpdateSavedSearch()
  const markViewed = useMarkSavedSearchViewed()
  const remove = useDeleteSavedSearch()
  const filters = searchFilterLabels(search.category, search.query, names, t, format)
  const isCar = search.category === 'car'
  const alertEnabled = update.isPending
    ? (update.variables?.alertEnabled ?? search.alertEnabled)
    : search.alertEnabled
  const titleId = `saved-search-${search.id}`
  const switchId = `saved-search-alerts-${search.id}`

  const toggleAlerts = (next: boolean) =>
    update.mutate(
      { id: search.id, alertEnabled: next },
      {
        onSuccess: () =>
          toast(
            t(next ? 'account.savedSearches.alertsOn' : 'account.savedSearches.alertsOff', {
              label: search.label,
            }),
          ),
        onError: (error) => toast.error(t(apiErrorKey(error))),
      },
    )

  const del = () =>
    remove.mutate(search.id, {
      onSuccess: () => toast(t('account.savedSearches.deleted')),
      onError: (error) => toast.error(t(apiErrorKey(error))),
    })

  return (
    <article
      aria-labelledby={titleId}
      className="flex min-w-0 flex-1 flex-col rounded-card border border-line bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line px-2.5 text-small font-semibold text-ink-2">
          {isCar ? (
            <CarFrontIcon strokeWidth={1.75} aria-hidden="true" className="size-4" />
          ) : (
            <WrenchIcon strokeWidth={1.75} aria-hidden="true" className="size-4" />
          )}
          {isCar ? t('nav.cars') : t('nav.parts')}
        </span>
        <span
          className={cn(
            'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-small font-bold tabular-nums',
            search.newMatchCount > 0
              ? 'border border-gold bg-gold-soft text-gold-ink'
              : 'text-muted',
          )}
        >
          {search.newMatchCount > 0 ? (
            <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
          ) : null}
          {search.newMatchCount > 0
            ? t('account.savedSearches.newMatches', { count: search.newMatchCount })
            : t('account.savedSearches.noNew')}
        </span>
      </div>

      <h2 id={titleId} className="mt-4 text-h3 text-ink">
        {search.label}
      </h2>
      <p className="mt-1.5 text-body text-ink-2">
        {filters.length > 0 ? filters.join(' · ') : t('account.savedSearches.noFilters')}
      </p>
      <p className="mt-2 text-small text-muted">
        {t('account.savedSearches.total', { count: search.totalCount })}
        {' · '}
        {t('account.savedSearches.savedOn', { date: format.date(search.createdAt) })}
      </p>

      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex items-center gap-3">
            <Switch
              id={switchId}
              checked={alertEnabled}
              onCheckedChange={toggleAlerts}
              disabled={update.isPending}
              aria-label={t('account.savedSearches.alertsFor', { label: search.label })}
            />
            <label
              htmlFor={switchId}
              className="flex items-center gap-1.5 text-body font-semibold text-ink"
            >
              <BellRingIcon
                strokeWidth={1.75}
                aria-hidden="true"
                className="size-4 text-gold-ink"
              />
              {t('account.savedSearches.alerts')}
            </label>
          </div>
          <div className="flex items-center gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="icon-sm"
                  loading={remove.isPending}
                  aria-label={t('account.savedSearches.deleteLabel', { label: search.label })}
                >
                  <Trash2Icon strokeWidth={1.75} />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('account.savedSearches.deleteTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('account.savedSearches.deleteBody', { label: search.label })}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={del}>
                    {t('account.savedSearches.delete')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button asChild size="sm" trailingChevron>
              <Link to={search.href} onClick={() => markViewed.mutate(search.id)}>
                {t('account.savedSearches.run')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}
