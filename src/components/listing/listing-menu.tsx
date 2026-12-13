import { EllipsisIcon, FlagIcon, Share2Icon } from 'lucide-react'
import * as React from 'react'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { IconCircle } from '@/components/brand/icon-circle'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useT } from '@/lib/i18n'
import type { ListingType } from '@/types'
import { PhotoIconButton } from './photo-icon-button'
import { ReportDialog } from './report-dialog'
import { absoluteUrl, shareLink } from './share'

interface ListingMenuProps {
  listingType: ListingType
  listingId: string
  title: string
  /** listing path, e.g. "/cars/toyota-rav4-2019-ax-1042" */
  href: string
  /** circle: 44px IconCircle · square: on photos */
  variant?: 'circle' | 'square'
  className?: string
}

/** ListingMenu: the ⋯ menu on cards and detail headers with Share and Report. */
function ListingMenu({
  listingType,
  listingId,
  title,
  href,
  variant = 'square',
  className,
}: ListingMenuProps) {
  const t = useT()
  const requireAuth = useRequireAuth()
  const [reportOpen, setReportOpen] = React.useState(false)
  const label = t('listing.menu.label', { title })
  const icon = <EllipsisIcon aria-hidden="true" strokeWidth={1.75} />

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          {variant === 'circle' ? (
            <IconCircle label={label} className={className} onClick={(e) => e.stopPropagation()}>
              {icon}
            </IconCircle>
          ) : (
            <PhotoIconButton
              label={label}
              className={className}
              onClick={(e) => e.stopPropagation()}
            >
              {icon}
            </PhotoIconButton>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem onSelect={() => void shareLink(t, { title, url: absoluteUrl(href) })}>
            <Share2Icon aria-hidden="true" strokeWidth={1.75} />
            {t('common.share')}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => requireAuth('report', () => setReportOpen(true))}>
            <FlagIcon aria-hidden="true" strokeWidth={1.75} />
            {t('common.report')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ReportDialog
        listingType={listingType}
        listingId={listingId}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </>
  )
}

export { ListingMenu, type ListingMenuProps }
