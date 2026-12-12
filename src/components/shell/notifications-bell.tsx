import { BellIcon } from 'lucide-react'
import type * as React from 'react'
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
function NotificationsBell({ unread = 0, content, compact }: NotificationsBellProps) {
  const t = useT()
  const role = useAppStore((s) => s.session.role)
  const label =
    unread > 0
      ? `${t('nav.notifications')}, ${t('notifications.unread', { count: unread })}`
      : t('nav.notifications')

  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconCircle label={label} dot={unread > 0} compact={compact}>
          <BellIcon strokeWidth={1.75} />
        </IconCircle>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="text-body font-bold text-ink">{t('nav.notifications')}</p>
          {unread > 0 ? (
            <span className="text-small font-semibold text-gold-ink">
              {t('notifications.unread', { count: unread })}
            </span>
          ) : null}
        </div>
        {content ?? (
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
