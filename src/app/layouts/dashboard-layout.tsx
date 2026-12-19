import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react'
import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorState } from '@/components/feedback/error-state'
import { NewListingMenu } from '@/components/shell/new-listing-menu'
import { PortalShell } from '@/components/shell/portal-shell'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import {
  useDrafts,
  useMyBusinesses,
  useSellerEnquiries,
  useSellerOverview,
} from '@/services/queries'
import type { SellerBusiness } from '@/services/seller-types'
import { useAppStore } from '@/store/app-store'
import { RequireRole, SELLER_ROLES } from '../guards'
import { DASHBOARD_NAV } from './portal-nav'

/** Pages that only make sense for a business (individual sellers do not see them). */
const BUSINESS_ONLY = ['/dashboard/business', '/dashboard/team']

export default function DashboardLayout() {
  return (
    <RequireRole allow={SELLER_ROLES}>
      <SellerPortal />
    </RequireRole>
  )
}

function Monogram({ business, className }: { business: SellerBusiness; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full bg-gold-50 text-sm font-semibold text-gold-700 ring-1 ring-gold-200 ring-inset',
        className,
      )}
    >
      {business.monogram}
    </span>
  )
}

/** Untitled workspace switcher: the current business with its role; a menu when there are several. */
function BusinessSwitcher({
  businesses,
  current,
  onChange,
}: {
  businesses: SellerBusiness[]
  current: SellerBusiness
  onChange: (id: string) => void
}) {
  const t = useT()
  const summary = (
    <>
      <Monogram business={current} />
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="truncate text-sm font-semibold text-ink">{current.name}</span>
        <span className="truncate text-xs text-ink-3">
          {t(`enums.memberRole.${current.role}`)} · {t(`enums.businessType.${current.type}`)}
        </span>
      </span>
    </>
  )
  const frame =
    'flex w-full min-w-0 items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2.5 shadow-xs'
  if (businesses.length < 2) return <div className={frame}>{summary}</div>
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${t('dashboard.layout.switchBusiness')}: ${current.name}`}
          className={cn(
            frame,
            'cursor-pointer transition-colors duration-100 hover:bg-surface-2 data-[state=open]:border-focus-ring',
          )}
        >
          {summary}
          <ChevronsUpDownIcon
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 shrink-0 text-gray-400"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-(--radix-dropdown-menu-trigger-width) min-w-60"
      >
        <DropdownMenuLabel>{t('dashboard.layout.switchBusiness')}</DropdownMenuLabel>
        {businesses.map((business) => (
          <DropdownMenuItem
            key={business.id}
            onSelect={() => onChange(business.id)}
            className="gap-3"
          >
            <Monogram business={business} className="size-8 text-xs" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium text-ink">{business.name}</span>
              <span className="truncate text-xs text-ink-3">
                {t(`enums.memberRole.${business.role}`)}
              </span>
            </span>
            {business.id === current.id ? (
              <CheckIcon aria-hidden="true" strokeWidth={2} className="size-4 text-gold-600" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SellerPortal() {
  const t = useT()
  const userId = useAppStore((s) => s.session.userId)
  const businesses = useMyBusinesses()
  const storageKey = `autocross-business-${userId ?? 'none'}`
  const [chosen, setChosen] = useState(() => sessionStorage.getItem(storageKey) ?? '')
  const list = businesses.data ?? []
  const current = list.find((b) => b.id === chosen) ?? list[0] ?? null
  const overview = useSellerOverview(current?.id)
  const enquiries = useSellerEnquiries({ businessId: current?.id, status: 'new' })
  const drafts = useDrafts()

  const attention = overview.data?.needsAttention ?? []
  const counts = {
    inventory: attention.filter(
      (item) =>
        item.kind === 'changes_requested' || item.kind === 'expired' || item.kind === 'expiring',
    ).length,
    drafts: drafts.data?.length,
    stock: attention.filter((item) => item.kind === 'low_stock' || item.kind === 'stale_stock')
      .length,
    enquiries: enquiries.data?.length,
  }
  const { pathname } = useLocation()
  if (
    businesses.isSuccess &&
    !current &&
    BUSINESS_ONLY.includes(pathname.toLowerCase().replace(/\/$/, ''))
  )
    return <Navigate replace to="/dashboard" />
  const nav = current
    ? DASHBOARD_NAV
    : DASHBOARD_NAV.filter((link) => !BUSINESS_ONLY.includes(link.to))

  return (
    <PortalShell
      title={t('nav.dashboard')}
      nav={nav}
      primaryAction={<NewListingMenu businessId={current?.id} />}
      counts={counts}
      switcher={
        current ? (
          <BusinessSwitcher
            businesses={list}
            current={current}
            onChange={(id) => {
              setChosen(id)
              sessionStorage.setItem(storageKey, id)
            }}
          />
        ) : null
      }
    >
      {businesses.isPending ? (
        <main
          id="main"
          aria-busy="true"
          className="mx-auto flex w-full max-w-[90rem] flex-col gap-6 px-4 pt-8 md:px-8"
        >
          <span role="status" className="sr-only">
            {t('common.loading')}
          </span>
          <Skeleton className="h-9 w-56" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-36 rounded-card" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-card" />
        </main>
      ) : businesses.isError ? (
        <main id="main" className="mx-auto w-full max-w-[90rem] px-4 pt-8 md:px-8">
          <h1 className="sr-only">{t('nav.dashboard')}</h1>
          <ErrorState
            title={t('dashboard.layout.loadFailed')}
            onRetry={() => void businesses.refetch()}
            retrying={businesses.isFetching}
          />
        </main>
      ) : (
        <Outlet key={current?.id ?? 'personal'} context={current} />
      )}
    </PortalShell>
  )
}
