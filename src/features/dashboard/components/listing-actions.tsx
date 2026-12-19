import {
  ArchiveIcon,
  BadgeCheckIcon,
  EllipsisVerticalIcon,
  ExternalLinkIcon,
  EyeIcon,
  PackageIcon,
  PackageXIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  RefreshCwIcon,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/data/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useFormat, useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useChangeListingStatus, usePublicSettings, useRenewListing } from '@/services/queries'
import type { SellerPartView } from '@/services/seller-types'
import {
  canEditListing,
  detailHref,
  editHref,
  isCarListing,
  listingName,
  listingTypeOf,
  publicHref,
  statusActionsOf,
  type SellerListing,
  type StatusAction,
} from '../listing-utils'

const ACTION_ICON: Record<StatusAction, LucideIcon> = {
  paused: PauseIcon,
  published: PlayIcon,
  out_of_stock: PackageXIcon,
  sold: BadgeCheckIcon,
  archived: ArchiveIcon,
}

/** Status changes that ask first (they take the listing off the marketplace for good). */
const CONFIRMED: readonly StatusAction[] = ['sold', 'archived']

type Pending = { kind: 'status'; action: StatusAction } | { kind: 'renew' } | null

/**
 * Row actions of a listing (Untitled dropdown): view details, edit, view on the marketplace,
 * update stock (parts), renew, pause or resume, mark sold, mark out of stock, archive. Selling and
 * archiving ask for confirmation; renewing explains what happens first.
 */
export function ListingActionsMenu({
  item,
  onUpdateStock,
  showDetail = true,
  trigger = 'icon',
}: {
  item: SellerListing
  /** parts: opens the stock quantity dialog */
  onUpdateStock?: (part: SellerPartView) => void
  /** hide "View details" on the detail page itself */
  showDetail?: boolean
  /** icon: ⋮ button (tables, cards); button: "Manage" secondary button (detail page) */
  trigger?: 'icon' | 'button'
}) {
  const t = useT()
  const format = useFormat()
  const settings = usePublicSettings()
  const change = useChangeListingStatus()
  const renew = useRenewListing()
  const [pending, setPending] = useState<Pending>(null)
  const type = listingTypeOf(item)
  const name = listingName(item, format.locale)
  const ref = { listingType: type, listingId: item.id }
  const actions = statusActionsOf(item)

  const runStatus = async (action: StatusAction) => {
    await change.mutateAsync({ ...ref, to: action })
    toast.success(t(`dashboard.inventory.toast.${action}`, { name }))
  }
  const runDirect = (action: StatusAction) => {
    runStatus(action).catch((error: unknown) => toast.error(t(apiErrorKey(error))))
  }

  const confirmCopy =
    pending?.kind === 'renew'
      ? {
          title: t('dashboard.inventory.confirm.renewTitle', { name }),
          description:
            item.status === 'expired'
              ? t('dashboard.inventory.confirm.renewExpiredBody')
              : t('dashboard.inventory.confirm.renewBody', {
                  days: settings.data?.listingExpiryDays ?? 60,
                }),
          label: t('dashboard.ui.renew'),
          icon: RefreshCwIcon,
          tone: 'gray' as const,
        }
      : pending?.kind === 'status'
        ? {
            title: t(
              pending.action === 'sold'
                ? 'dashboard.inventory.confirm.soldTitle'
                : 'dashboard.inventory.confirm.archiveTitle',
              { name },
            ),
            description: t(
              pending.action === 'sold'
                ? 'dashboard.inventory.confirm.soldBody'
                : 'dashboard.inventory.confirm.archiveBody',
            ),
            label: t(`dashboard.ui.${pending.action}`),
            icon: ACTION_ICON[pending.action],
            tone: pending.action === 'archived' ? ('error' as const) : ('gray' as const),
          }
        : null

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger === 'icon' ? (
            <Button
              variant="tertiary"
              size="icon-sm"
              aria-label={t('ui.table.rowActions', { name })}
            >
              <EllipsisVerticalIcon aria-hidden="true" strokeWidth={2} />
            </Button>
          ) : (
            <Button variant="secondary" trailingChevron>
              {t('dashboard.ui.actions')}
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          {showDetail ? (
            <DropdownMenuItem asChild>
              <Link to={detailHref(type, item.id)}>
                <EyeIcon aria-hidden="true" />
                {t('dashboard.common.viewDetails')}
              </Link>
            </DropdownMenuItem>
          ) : null}
          {canEditListing(item.status) ? (
            <DropdownMenuItem asChild>
              <Link to={editHref(type, item.id, item.draftId)}>
                <PencilIcon aria-hidden="true" />
                {t('common.edit')}
              </Link>
            </DropdownMenuItem>
          ) : null}
          {item.status === 'published' ? (
            <DropdownMenuItem asChild>
              <Link to={publicHref(type, item.slug)}>
                <ExternalLinkIcon aria-hidden="true" />
                {t('dashboard.common.viewPublic')}
              </Link>
            </DropdownMenuItem>
          ) : null}
          {!isCarListing(item) && onUpdateStock && canEditListing(item.status) ? (
            <DropdownMenuItem onSelect={() => onUpdateStock(item)}>
              <PackageIcon aria-hidden="true" />
              {t('dashboard.stock.update')}
            </DropdownMenuItem>
          ) : null}
          {item.renewable || actions.length > 0 ? <DropdownMenuSeparator /> : null}
          {item.renewable ? (
            <DropdownMenuItem onSelect={() => setPending({ kind: 'renew' })}>
              <RefreshCwIcon aria-hidden="true" />
              {t('dashboard.ui.renew')}
            </DropdownMenuItem>
          ) : null}
          {actions.map((action) => {
            const Icon = ACTION_ICON[action]
            return (
              <DropdownMenuItem
                key={action}
                variant={action === 'archived' ? 'destructive' : 'default'}
                onSelect={() =>
                  CONFIRMED.includes(action)
                    ? setPending({ kind: 'status', action })
                    : runDirect(action)
                }
              >
                <Icon aria-hidden="true" />
                {t(`dashboard.ui.${action}`)}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {confirmCopy ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setPending(null)
          }}
          title={confirmCopy.title}
          description={confirmCopy.description}
          icon={confirmCopy.icon}
          tone={confirmCopy.tone}
          confirmLabel={confirmCopy.label}
          confirmVariant={
            pending?.kind === 'status' && pending.action === 'archived'
              ? 'destructive-solid'
              : 'primary'
          }
          onConfirm={async () => {
            if (pending?.kind === 'renew') {
              const result = await renew.mutateAsync(ref)
              toast.success(
                t(
                  result.status === 'published'
                    ? 'dashboard.inventory.toast.renewed'
                    : 'dashboard.inventory.toast.resubmitted',
                  { name },
                ),
              )
            } else if (pending?.kind === 'status') {
              await runStatus(pending.action)
            }
          }}
        />
      ) : null}
    </>
  )
}
