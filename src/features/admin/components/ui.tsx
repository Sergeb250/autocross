import { initialsOf } from './initials'
import { ImageOffIcon, InfoIcon, LockKeyholeIcon } from 'lucide-react'
import type * as React from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { AdminListingSummary } from '@/services/admin/types'
import { useMediaSrc } from '@/services/queries'
import type {
  AccountStatus,
  Media,
  PromotionStatus,
  ReportStatus,
  Role,
  VerificationCaseStatus,
  VerificationStatus,
} from '@/types'

/** 56×40 listing photo for table rows; an image-off well when the listing has no photo. */
export function ListingThumb({ media, className }: { media?: Media; className?: string }) {
  const { src, srcSet } = useMediaSrc(media)
  if (!src) {
    return (
      <span
        className={cn(
          'flex h-10 w-14 shrink-0 items-center justify-center rounded-md bg-surface-2 ring-1 ring-line ring-inset',
          className,
        )}
      >
        <ImageOffIcon aria-hidden="true" className="size-4 text-gray-400" />
      </span>
    )
  }
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes="56px"
      alt=""
      loading="lazy"
      className={cn(
        'h-10 w-14 shrink-0 rounded-md object-cover ring-1 ring-black/8 ring-inset',
        className,
      )}
    />
  )
}

/** Photo, title and reference of a listing in a table cell or a card. */
export function ListingCell({
  listing,
  fallback,
  sub,
}: {
  listing: AdminListingSummary | null
  /** shown when the listing no longer exists */
  fallback?: string
  sub?: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingThumb media={listing?.thumbnail} />
      <div className="min-w-0">
        <p className="line-clamp-2 text-sm font-medium [overflow-wrap:anywhere] text-ink">
          {listing ? listing.title : fallback}
        </p>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-3">
          {listing ? <span className="font-mono text-xs tracking-wide">{listing.ref}</span> : null}
          {sub}
        </p>
      </div>
    </div>
  )
}

/** Initials avatar, name and a supporting line. */
export function PersonCell({
  name,
  sub,
  size = 'sm',
}: {
  name: string
  sub?: React.ReactNode
  size?: 'sm' | 'md'
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar size={size}>
        <AvatarFallback>{initialsOf(name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{name}</p>
        {sub ? <div className="truncate text-sm text-ink-3">{sub}</div> : null}
      </div>
    </div>
  )
}

const ROLE_BADGE: Record<Role, 'brand' | 'modern' | 'gray'> = {
  owner: 'brand',
  admin: 'modern',
  moderator: 'gray',
  dealer: 'gray',
  parts_shop: 'gray',
  individual_seller: 'gray',
  buyer: 'gray',
  visitor: 'gray',
}

export function RoleBadge({ role }: { role: Role }) {
  const t = useT()
  return (
    <Badge variant={ROLE_BADGE[role]} size="sm">
      {t(`enums.role.${role}`)}
    </Badge>
  )
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  const t = useT()
  return (
    <Badge variant={status === 'active' ? 'success' : 'error'} size="sm" dot>
      {t(`admin.common.accountStatus.${status}`)}
    </Badge>
  )
}

const REPORT_BADGE: Record<ReportStatus, 'warning' | 'success' | 'gray'> = {
  open: 'warning',
  reviewing: 'warning',
  actioned: 'success',
  dismissed: 'gray',
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const t = useT()
  return (
    <Badge variant={REPORT_BADGE[status]} size="sm" dot>
      {t(`enums.reportStatus.${status}`)}
    </Badge>
  )
}

const CASE_BADGE: Record<VerificationCaseStatus, 'warning' | 'success' | 'error' | 'brand'> = {
  pending: 'warning',
  more_info: 'brand',
  approved: 'success',
  rejected: 'error',
}

export function CaseStatusBadge({ status }: { status: VerificationCaseStatus }) {
  const t = useT()
  return (
    <Badge variant={CASE_BADGE[status]} size="sm" dot>
      {t(`enums.verificationCaseStatus.${status}`)}
    </Badge>
  )
}

const VERIFICATION_BADGE: Record<VerificationStatus, 'warning' | 'success' | 'error' | 'gray'> = {
  verified: 'success',
  pending: 'warning',
  unverified: 'gray',
  rejected: 'error',
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const t = useT()
  return (
    <Badge variant={VERIFICATION_BADGE[status]} size="sm" dot>
      {t(`enums.verificationStatus.${status}`)}
    </Badge>
  )
}

const PROMOTION_BADGE: Record<PromotionStatus, 'warning' | 'success' | 'error' | 'gray'> = {
  requested: 'warning',
  active: 'success',
  ended: 'gray',
  declined: 'error',
}

export function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  const t = useT()
  return (
    <Badge variant={PROMOTION_BADGE[status]} size="sm" dot>
      {t(`enums.promotionStatus.${status}`)}
    </Badge>
  )
}

/** Count badge after a table title. */
export function CountBadge({ count }: { count: number | undefined }) {
  if (count === undefined) return null
  return (
    <Badge variant="brand" size="sm" className="tabular-nums">
      {count}
    </Badge>
  )
}

/**
 * Explains why an action is unavailable: a capability the owner did not give (with "ask the
 * platform owner") or a rule such as "no decisions on your own listing" (`plain`).
 */
export function LockedNotice({
  children,
  plain = false,
  className,
}: {
  children: React.ReactNode
  plain?: boolean
  className?: string
}) {
  const t = useT()
  const Icon = plain ? InfoIcon : LockKeyholeIcon
  return (
    <div
      role="note"
      className={cn(
        'flex min-w-0 items-start gap-3 rounded-card border border-line bg-surface-2 px-4 py-3',
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gray-400" />
      <div className="min-w-0 text-sm [overflow-wrap:anywhere]">
        <p className="font-medium text-ink-2">{children}</p>
        {plain ? null : <p className="text-ink-3">{t('admin.common.lockedBody')}</p>}
      </div>
    </div>
  )
}

/** A titled block inside a slide-out panel, separated from the previous one by a rule. */
export function DetailSection({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-3 border-t border-line pt-5 first:border-t-0 first:pt-0',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {actions}
      </div>
      {description ? <p className="-mt-1 text-sm text-ink-3">{description}</p> : null}
      {children}
    </section>
  )
}

export interface StatusTabOption<V extends string> {
  value: V
  label: string
  count?: number
}

/**
 * Segmented status filter for a table toolbar (Untitled "button group"). On narrow screens the
 * group scrolls sideways inside its own box instead of widening the page.
 */
export function StatusTabs<V extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: V
  onChange: (value: V) => void
  options: readonly StatusTabOption<V>[]
  label: string
}) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as V)} className="min-w-0">
      <div className="-mx-4 min-w-0 [scrollbar-width:none] overflow-x-auto px-4 md:mx-0 md:px-0">
        <TabsList variant="segmented" aria-label={label} className="w-max">
          {options.map((option) => (
            <TabsTrigger key={option.value} value={option.value} className="flex-none">
              {option.label}
              {option.count !== undefined ? (
                <Badge variant="gray" size="sm" className="tabular-nums">
                  {option.count}
                </Badge>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  )
}
