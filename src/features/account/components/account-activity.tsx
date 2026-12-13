import {
  ChevronRightIcon,
  CircleHelpIcon,
  FileTextIcon,
  LifeBuoyIcon,
  LockIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  type LucideIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { canRoleSee } from '@/app/guards'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { ROLE_HOME } from '@/config/demo'
import { useFormat, useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useEnquiryHistory, useRecentlyViewed, useResetDemo, useViewAs } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import type { Role } from '@/types'
import { ListingRow } from './listing-row'
import { SectionCard } from './page-shell'

const ROLES: Role[] = [
  'visitor',
  'buyer',
  'individual_seller',
  'dealer',
  'parts_shop',
  'moderator',
  'admin',
]
const ENQUIRY_PREVIEW = 4

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex items-center gap-3.5 p-2">
          <Skeleton className="aspect-[4/3] w-20 rounded-btn sm:w-24" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Sellers the buyer contacted (newest first), with channel, seller and time. */
export function EnquiriesSection() {
  const t = useT()
  const format = useFormat()
  const history = useEnquiryHistory()
  const [expanded, setExpanded] = React.useState(false)
  const rows = history.data ?? []
  const visible = expanded ? rows : rows.slice(0, ENQUIRY_PREVIEW)

  return (
    <SectionCard
      id="enquiries"
      title={t('account.account.enquiries.title')}
      description={t('account.account.enquiries.body')}
    >
      {history.isPending ? (
        <RowsSkeleton />
      ) : history.isError ? (
        <p className="text-small text-danger">{t('errors.loadFailed')}</p>
      ) : rows.length === 0 ? (
        <p className="text-small text-muted">{t('account.account.enquiries.empty')}</p>
      ) : (
        <>
          <ul className="-mx-2 flex flex-col gap-1">
            {visible.map((row) => (
              <li key={row.id}>
                <ListingRow
                  item={row.listing}
                  fallbackTitle={row.listingTitle || t('account.account.enquiries.unavailable')}
                  meta={
                    <>
                      <span className="font-semibold text-ink-2">
                        {t(`enums.enquiryChannel.${row.channel}`)}
                      </span>
                      {' · '}
                      {row.sellerName}
                      {' · '}
                      {format.relative(row.lastTapAt)}
                      {row.listing ? null : (
                        <>
                          {' · '}
                          {t('account.account.enquiries.unavailable')}
                        </>
                      )}
                    </>
                  }
                />
              </li>
            ))}
          </ul>
          {rows.length > ENQUIRY_PREVIEW ? (
            <Button
              variant="text"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
              className="mt-2"
            >
              {expanded ? t('common.showLess') : t('common.showMore')}
            </Button>
          ) : null}
        </>
      )}
    </SectionCard>
  )
}

/** The last listings opened on this device or account. */
export function RecentSection() {
  const t = useT()
  const format = useFormat()
  const recent = useRecentlyViewed(6)
  const rows = recent.data ?? []

  return (
    <SectionCard id="recent" title={t('account.account.recent.title')}>
      {recent.isPending ? (
        <RowsSkeleton />
      ) : recent.isError ? (
        <p className="text-small text-danger">{t('errors.loadFailed')}</p>
      ) : rows.length === 0 ? (
        <p className="text-small text-muted">{t('account.account.recent.empty')}</p>
      ) : (
        <ul className="-mx-2 grid gap-1 md:grid-cols-2 md:gap-x-4">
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
    </SectionCard>
  )
}

const HELP_LINKS: {
  to: string
  key: 'help' | 'contact' | 'safety' | 'terms' | 'privacy'
  icon: LucideIcon
}[] = [
  { to: '/help', key: 'help', icon: CircleHelpIcon },
  { to: '/contact', key: 'contact', icon: LifeBuoyIcon },
  { to: '/safety', key: 'safety', icon: ShieldCheckIcon },
  { to: '/terms', key: 'terms', icon: FileTextIcon },
  { to: '/privacy', key: 'privacy', icon: LockIcon },
]

export function HelpSection() {
  const t = useT()
  return (
    <SectionCard id="help" title={t('account.account.help.title')}>
      <ul className="-mx-2 grid gap-1 sm:grid-cols-2">
        {HELP_LINKS.map(({ to, key, icon: Icon }) => (
          <li key={key}>
            <Link
              to={to}
              className="group flex min-h-12 items-center gap-3 rounded-tile px-2 py-2 text-body font-semibold text-ink transition-colors duration-200 ease-out hover:bg-surface-2"
            >
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-ink"
              >
                <Icon strokeWidth={1.75} className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">{t(`account.account.help.${key}`)}</span>
              <ChevronRightIcon
                strokeWidth={1.75}
                aria-hidden="true"
                className="size-4.5 text-muted transition-transform duration-200 ease-out group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

/** "View as" (keeps the page when the role may see it, else ROLE_HOME) and "Reset demo". */
export function DemoSection() {
  const t = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const role = useAppStore((s) => s.session.role)
  const viewAs = useViewAs()
  const reset = useResetDemo()

  const switchRole = (next: Role) => {
    if (next === role) return
    viewAs.mutate(next, {
      onSuccess: () => {
        toast(t('demo.roleSwitched', { role: t(`enums.role.${next}`) }))
        if (!canRoleSee(next, location.pathname)) navigate(ROLE_HOME[next])
      },
      onError: (error) => toast.error(t(apiErrorKey(error))),
    })
  }

  const resetDemo = () =>
    reset.mutate(undefined, {
      onSuccess: () => toast(t('demo.resetDone')),
      onError: (error) => toast.error(t(apiErrorKey(error))),
    })

  return (
    <SectionCard
      id="demo"
      title={t('account.account.demo.title')}
      description={t('account.account.demo.body')}
      className="border-gold bg-gold-soft/40"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid content-start gap-2">
          <label htmlFor="view-as" className="text-small font-semibold text-ink-2">
            {t('demo.viewAs')}
          </label>
          <Select
            value={role}
            onValueChange={(v) => switchRole(v as Role)}
            disabled={viewAs.isPending}
          >
            <SelectTrigger id="view-as" className="bg-surface">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((r) => (
                <SelectItem key={r} value={r}>
                  {t(`enums.role.${r}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-small text-muted">
            {t('demo.viewingAs', { role: t(`enums.role.${role}`) })}
          </p>
        </div>
        <div className="grid content-start gap-2">
          <p className="text-small font-semibold text-ink-2">{t('demo.resetDemo')}</p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                loading={reset.isPending}
                className="justify-self-start"
              >
                {reset.isPending ? null : <RotateCcwIcon strokeWidth={1.75} aria-hidden="true" />}
                {t('demo.resetDemo')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>{t('demo.resetTitle')}</AlertDialogTitle>
                <AlertDialogDescription>{t('demo.resetBody')}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={resetDemo}>
                  {t('demo.resetDemo')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <p className="text-small text-muted">{t('account.account.demo.resetHint')}</p>
        </div>
      </div>
    </SectionCard>
  )
}
