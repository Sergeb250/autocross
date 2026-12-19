import { notificationText } from '@/lib/notifications'
import { BellIcon } from 'lucide-react'
import type * as React from 'react'
import { useState } from 'react'
import { useFormat } from '@/lib/i18n'
import { useNotifications, useMarkNotificationsRead } from '@/services/queries'
import { Link } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { EmptyState } from '@/components/feedback/empty-state'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useT } from '@/lib/i18n'
import { useAppStore } from '@/store/app-store'

interface NotificationsBellProps {
  /** unread count; any value above 0 shows the gold dot */
  unread?: number
  /**
   * The popover body: the notifications list with "Mark all as read". Filled by the services
   * wiring; without it the popover shows the empty state (or a log-in prompt for visitors).
   */
  content?: React.ReactNode
  compact?: boolean
}

/** Bell IconCircle with a gold unread dot that opens the notifications popover. */
function NotificationsBell({ unread: given, content, compact }: NotificationsBellProps) {
  const t = useT(),
    f = useFormat()
  const [open, setOpen] = useState(false)
  const query = useNotifications(),
    mark = useMarkNotificationsRead()
  const unread = given ?? query.data?.unreadCount ?? 0
  const items = query.data?.items ?? []
  const list = items.length ? (
    <div className="max-h-96 divide-y overflow-y-auto">
      {unread > 0 && (
        <Button
          size="sm"
          variant="text"
          loading={mark.isPending}
          onClick={() => mark.mutate('all')}
        >
          {t('notifications.markAllRead')}
        </Button>
      )}
      {items.map((item) => {
        const handle = () => {
          if (!item.read) mark.mutate([item.id])
          if (item.href) setOpen(false)
        }
        const label = (
          <span className={item.read ? 'font-medium' : 'font-bold'}>
            {notificationText(t, item)}
            <span className="mt-1 block text-xs text-ink-3">
              {f.relative(item.createdAt)}
            </span>
          </span>
        )
        const cls = 'block w-full px-4 py-3 text-left text-sm text-ink-2 hover:bg-surface-2'
        return item.href ? (
          <Link key={item.id} to={item.href} onClick={handle} className={cls}>
            {label}
          </Link>
        ) : (
          <button key={item.id} onClick={handle} className={cls}>
            {label}
          </button>
        )
      })}
    </div>
  ) : null
  const role = useAppStore((s) => s.session.role)
  const label =
    unread > 0
      ? `${t('nav.notifications')}, ${t('notifications.unread', { count: unread })}`
      : t('nav.notifications')

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconCircle label={label} dot={unread > 0} compact={compact}>
          <BellIcon strokeWidth={1.75} />
        </IconCircle>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="text-md font-semibold text-ink">{t('nav.notifications')}</p>
          {unread > 0 ? (
            <span className="text-sm font-semibold text-gold-ink">
              {t('notifications.unread', { count: unread })}
            </span>
          ) : null}
        </div>
        {content ?? list ?? (
          <EmptyState
            variant="plain"
            titleAs="p"
            icon={BellIcon}
            title={t('notifications.empty')}
            body={
              role === 'visitor'
                ? t('shell.notifications.visitorBody')
                : t('shell.notifications.emptyBody')
            }
            actions={
              role === 'visitor' ? (
                <Button asChild variant="secondary" size="sm">
                  <Link to="/login">{t('nav.login')}</Link>
                </Button>
              ) : null
            }
            className="py-8"
          />
        )}
      </PopoverContent>
    </Popover>
  )
}

export { NotificationsBell, type NotificationsBellProps }
