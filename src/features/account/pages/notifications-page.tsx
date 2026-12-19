import { BellIcon, CheckCheckIcon, SettingsIcon } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { FeaturedIcon } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFormat, useT } from '@/lib/i18n'
import { notificationText } from '@/lib/notifications'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useMarkNotificationsRead, useNotifications } from '@/services/queries'
import type { NotificationView } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import { RowsSkeleton } from '../components/account-card'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'
import { NOTIFICATION_KIND } from '../lib/notification-kind'
import { LINK_HIT_AREA } from '../lib/styles'

type Filter = 'all' | 'unread'

/** /account/notifications: inbox with All | Unread, mark one or all as read, a link per item. */
export default function NotificationsPage() {
  const t = useT()
  usePageTitle(t('shell.accountNav.notifications'))
  const role = useAppStore((s) => s.session.role)
  const notifications = useNotifications()
  const mark = useMarkNotificationsRead()
  const unread = notifications.data?.unreadCount ?? 0
  const visitor = role === 'visitor'

  const markAll = () =>
    mark.mutate('all', {
      onSuccess: () => toast(t('account.notifications.markedAll')),
      onError: (error) => toast.error(t(apiErrorKey(error))),
    })

  return (
    <AccountPageShell
      title={t('shell.accountNav.notifications')}
      description={t('account.notifications.intro')}
      actions={
        visitor ? undefined : (
          <>
            <Button asChild variant="tertiary">
              <Link to="/account/settings">
                <SettingsIcon aria-hidden="true" />
                {t('account.notifications.settings')}
              </Link>
            </Button>
            <Button
              variant="secondary"
              onClick={markAll}
              disabled={unread === 0}
              loading={mark.isPending && mark.variables === 'all'}
            >
              <CheckCheckIcon aria-hidden="true" />
              {t('notifications.markAllRead')}
            </Button>
          </>
        )
      }
    >
      {visitor ? (
        <SignInPrompt
          icon={BellIcon}
          title={t('account.notifications.visitorTitle')}
          body={t('account.notifications.visitorBody')}
        />
      ) : (
        <Inbox />
      )}
    </AccountPageShell>
  )
}

function Inbox() {
  const t = useT()
  const format = useFormat()
  const [params, setParams] = useSearchParams()
  const filter: Filter = params.get('show') === 'unread' ? 'unread' : 'all'
  const notifications = useNotifications()
  const items = notifications.data?.items ?? []
  const unread = notifications.data?.unreadCount ?? 0
  const shown = filter === 'unread' ? items.filter((item) => !item.read) : items

  const setFilter = (value: string) => {
    const next = new URLSearchParams(params)
    if (value === 'unread') next.set('show', 'unread')
    else next.delete('show')
    setParams(next, { replace: true })
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList
          variant="underline"
          aria-label={t('account.notifications.tabsLabel')}
          className="w-full"
        >
          <TabsTrigger value="all">
            {t('account.notifications.all')}
            {notifications.isSuccess ? (
              <Badge variant="gray" size="sm" className="tabular-nums">
                {format.number(items.length)}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="unread">
            {t('account.notifications.unread')}
            {notifications.isSuccess && unread > 0 ? (
              <Badge variant="brand" size="sm" className="tabular-nums">
                {format.number(unread)}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {notifications.isPending ? (
        <div className="overflow-hidden rounded-card border border-line bg-surface shadow-xs">
          <RowsSkeleton rows={3} thumb={false} />
        </div>
      ) : notifications.isError ? (
        <ErrorState onRetry={() => notifications.refetch()} retrying={notifications.isFetching} />
      ) : shown.length === 0 ? (
        filter === 'unread' ? (
          <EmptyState
            icon={CheckCheckIcon}
            title={t('account.notifications.emptyUnreadTitle')}
            body={t('account.notifications.emptyUnreadBody')}
            actions={
              items.length > 0 ? (
                <Button variant="secondary" onClick={() => setFilter('all')}>
                  {t('account.notifications.all')}
                </Button>
              ) : null
            }
          />
        ) : (
          <EmptyState
            icon={BellIcon}
            title={t('account.notifications.emptyTitle')}
            body={t('account.notifications.emptyBody')}
            actions={
              <Button asChild variant="secondary">
                <Link to="/account/saved-searches">{t('shell.accountNav.savedSearches')}</Link>
              </Button>
            }
          />
        )
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-xs">
          {shown.map((item) => (
            <li key={item.id}>
              <NotificationItem item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NotificationItem({ item }: { item: NotificationView }) {
  const t = useT()
  const format = useFormat()
  const mark = useMarkNotificationsRead()
  const kind = NOTIFICATION_KIND[item.type]
  const title = t(`account.notifications.types.${item.type}`)
  const markOne = () =>
    mark.mutate([item.id], { onError: (error) => toast.error(t(apiErrorKey(error))) })

  return (
    <article
      className={cn('flex min-w-0 gap-3 px-4 py-4 md:gap-4 md:px-6 md:py-5', !item.read && 'bg-gold-25')}
    >
      <FeaturedIcon icon={kind.icon} color={kind.color} size="md" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink">
            {item.read ? null : (
              <span className="size-2 shrink-0 rounded-full bg-gold-500">
                <span className="sr-only">{t('account.notifications.unreadDot')}</span>
              </span>
            )}
            <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
          </h2>
          <time dateTime={item.createdAt} className="shrink-0 text-xs text-ink-3">
            {format.relative(item.createdAt)}
          </time>
        </div>
        <p className="text-sm text-ink-3 [overflow-wrap:anywhere]">{notificationText(t, item)}</p>
        {item.href || !item.read ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
            {item.href ? (
              <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
                <Link
                  to={item.href}
                  aria-label={t('account.notifications.openLabel', { title })}
                  onClick={() => {
                    if (!item.read) markOne()
                  }}
                >
                  {t('account.notifications.open')}
                </Link>
              </Button>
            ) : null}
            {item.read ? null : (
              <Button
                variant="link-gray"
                className={cn('font-semibold', LINK_HIT_AREA)}
                onClick={markOne}
                disabled={mark.isPending}
              >
                {t('account.notifications.markRead')}
              </Button>
            )}
          </div>
        ) : null}
      </div>
    </article>
  )
}
