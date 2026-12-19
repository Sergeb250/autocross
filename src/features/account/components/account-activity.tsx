import { useFormat, useT } from '@/lib/i18n'
import { useRecentlyViewed } from '@/services/queries'
import { AccountCard, RowsSkeleton } from './account-card'
import { ListingRow } from './listing-row'

/** The last listings opened on this device or account. */
export function RecentSection() {
  const t = useT()
  const format = useFormat()
  const recent = useRecentlyViewed(6)
  const rows = recent.data ?? []

  return (
    <AccountCard title={t('shell.accountNav.recentlyViewed')}>
      {recent.isPending ? (
        <RowsSkeleton />
      ) : recent.isError ? (
        <p className="text-small text-danger">{t('errors.loadFailed')}</p>
      ) : rows.length === 0 ? (
        <p className="text-small text-muted">{t('account.recent.emptyBody')}</p>
      ) : (
        <ul className="-mx-2 grid grid-cols-1 gap-1 md:grid-cols-2 md:gap-x-4">
          {rows.map((row) => (
            <li key={`${row.listingType}:${row.listingId}`}>
              <ListingRow
                item={row.listing}
                fallbackTitle=""
                meta={format.relative(row.viewedAt)}
              />
            </li>
          ))}
        </ul>
      )}
    </AccountCard>
  )
}
