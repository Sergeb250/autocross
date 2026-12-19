import {
  CheckCircle2Icon,
  CircleAlertIcon,
  CircleDotIcon,
  CircleHelpIcon,
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  OctagonXIcon,
  ShieldCheckIcon,
  Undo2Icon,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ActivityFeed, ConfirmDialog, DescriptionList } from '@/components/data'
import { ErrorState } from '@/components/feedback/error-state'
import { StatusChip } from '@/components/listing/status-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { formatPhone } from '@/lib/contact'
import { useFormat, useT, type TKey } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type {
  ChecklistHint,
  ChecklistItem,
  ChecklistKey,
  ChecklistState,
  ModerationDecision,
  ModerationPresetKey,
  PrivateFields,
  ReviewDetail,
} from '@/services/admin/types'
import {
  useDecideListing,
  useMediaSrc,
  useModerationPresets,
  useRevealPrivateFields,
  useReviewItem,
} from '@/services/queries'
import type { ListingRef, Media } from '@/types'
import { DetailSection, LockedNotice } from './ui'
import { useAdminAccess } from './use-admin-access'

const STATE_BADGE: Record<ChecklistState, 'success' | 'warning' | 'error' | 'gray'> = {
  ok: 'success',
  warning: 'warning',
  problem: 'error',
  unknown: 'gray',
}

const STATE_ICON = {
  ok: CheckCircle2Icon,
  warning: CircleAlertIcon,
  problem: OctagonXIcon,
  unknown: CircleHelpIcon,
} as const

/**
 * The reason a moderator gives may start from a preset; the preset key is kept on the moderator
 * note (plate checks follow 'plate_mismatch'). A preset counts when the reason still starts with
 * its text, so added details keep it.
 */
function presetKeyOf(
  reason: string,
  keys: readonly ModerationPresetKey[],
  text: (key: ModerationPresetKey) => string,
): ModerationPresetKey | undefined {
  const normalized = reason.trim().toLowerCase()
  return keys.find((key) => {
    const preset = text(key)
      .trim()
      .replace(/[.\s]+$/, '')
      .toLowerCase()
    return preset.length > 0 && normalized.startsWith(preset)
  })
}

/** Slide-out review panel for one listing (review queue and plate checks). */
export function ReviewSheet({
  listingRef,
  onClose,
}: {
  listingRef: ListingRef | null
  onClose: () => void
}) {
  return (
    <Sheet open={Boolean(listingRef)} onOpenChange={(next) => (next ? null : onClose())}>
      <SheetContent side="right" className="sm:max-w-xl lg:max-w-2xl" aria-describedby={undefined}>
        {listingRef ? (
          <ReviewPanel
            key={`${listingRef.listingType}:${listingRef.listingId}`}
            listingRef={listingRef}
            onDone={onClose}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

function ReviewPanel({ listingRef, onDone }: { listingRef: ListingRef; onDone: () => void }) {
  const t = useT()
  const query = useReviewItem(listingRef)

  if (query.isPending) {
    return (
      <>
        <SheetHeader>
          <SheetTitle>{t('admin.common.loadingPanel')}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <div role="status" aria-label={t('common.loading')} className="flex flex-col gap-4">
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-32 w-full rounded-card" />
          </div>
        </SheetBody>
      </>
    )
  }
  if (query.isError) {
    return (
      <>
        <SheetHeader>
          <SheetTitle>{t('errors.generic')}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <ErrorState
            variant="plain"
            titleAs="p"
            onRetry={() => void query.refetch()}
            retrying={query.isFetching}
          />
        </SheetBody>
      </>
    )
  }
  return <ReviewContent data={query.data} listingRef={listingRef} onDone={onDone} />
}

function ReviewContent({
  data,
  listingRef,
  onDone,
}: {
  data: ReviewDetail
  listingRef: ListingRef
  onDone: () => void
}) {
  const t = useT()
  const f = useFormat()
  const access = useAdminAccess()
  const decideMutation = useDecideListing()
  const presets = useModerationPresets()
  const [confirmed, setConfirmed] = useState<ReadonlySet<ChecklistKey>>(new Set())
  const [decision, setDecision] = useState<ModerationDecision>('approve')
  const [confirmOpen, setConfirmOpen] = useState(false)

  const l = data.listing
  const canModerate = access.can('listings.moderate')
  const canDecide = data.canDecide && canModerate
  const allConfirmed = data.checklist.every((item) => confirmed.has(item.key))
  const description = l.description[f.locale] ?? l.description.en ?? l.description.rw

  const presetKeys = (presets.data ?? [])
    .filter((p) => decision !== 'approve' && p.decisions.includes(decision))
    .filter((p) => data.listingType === 'car' || p.key !== 'plate_mismatch')
    .map((p) => p.key)
  const presetText = (key: ModerationPresetKey) => t(`admin.review.presets.${key}`)

  const open = (next: ModerationDecision) => {
    setDecision(next)
    setConfirmOpen(true)
  }

  const confirm = async ({ reason }: { reason: string }) => {
    const presetKey =
      decision === 'approve' ? undefined : presetKeyOf(reason, presetKeys, presetText)
    await decideMutation.mutateAsync({
      ...listingRef,
      decision,
      ...(reason ? { reason } : {}),
      ...(presetKey ? { presetKey } : {}),
    })
    toast.success(
      t(
        decision === 'approve'
          ? 'admin.review.toasts.approved'
          : decision === 'return'
            ? 'admin.review.toasts.returned'
            : 'admin.review.toasts.rejected',
      ),
    )
    onDone()
  }

  const blocked: TKey | null = !data.canDecide
    ? data.blockedReason === 'self_approval'
      ? 'admin.review.blocked.self_approval'
      : 'admin.review.blocked.not_submitted'
    : !canModerate
      ? 'admin.review.blocked.capability'
      : null

  const facts =
    data.listingType === 'car'
      ? [
          { label: t('admin.review.sheet.price'), value: f.money(l.price) },
          { label: t('admin.review.sheet.location'), value: l.location.district },
          {
            label: t('admin.review.sheet.yearMileage'),
            value: `${data.listing.year} · ${f.km(data.listing.mileageKm)}`,
          },
          {
            label: t('admin.review.sheet.condition'),
            value: t(`enums.condition.${data.listing.condition}`),
          },
        ]
      : [
          { label: t('admin.review.sheet.price'), value: f.money(l.price) },
          { label: t('admin.review.sheet.location'), value: l.location.district },
          {
            label: t('admin.review.sheet.brandOem'),
            value: (
              <span>
                {data.listing.brand} ·{' '}
                <span className="font-mono text-xs tracking-wide">{data.listing.oemNumber}</span>
              </span>
            ),
          },
          {
            label: t('admin.review.sheet.condition'),
            value: t(`enums.partCondition.${data.listing.condition}`),
          },
          {
            label: t('admin.review.sheet.stock'),
            value: t('stock.quantity', { count: data.listing.quantity }),
          },
        ]

  const history = data.sellerHistory

  return (
    <>
      <SheetHeader>
        <SheetTitle className="[overflow-wrap:anywhere]">{data.summary.title}</SheetTitle>
        <SheetDescription asChild>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-xs tracking-wide text-ink-2">{data.summary.ref}</span>
            <StatusChip status={data.summary.status} />
            <span>
              {t('admin.review.sheet.submittedBy', {
                name: data.submittedBy.name || t('admin.common.removedAccount'),
                when: f.relative(data.submittedAt),
              })}
            </span>
          </div>
        </SheetDescription>
      </SheetHeader>

      <SheetBody className="flex flex-col gap-6">
        <PhotoStrip media={l.media} />

        <DetailSection title={t('admin.review.sheet.details')}>
          <DescriptionList items={facts} />
        </DetailSection>

        <DetailSection title={t('admin.review.sheet.seller')}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-ink">{data.contact.name}</p>
            <Badge variant="gray" size="sm">
              {data.summary.seller.kind === 'business' && data.summary.seller.businessType
                ? t(`enums.businessType.${data.summary.seller.businessType}`)
                : t('admin.common.individualSeller')}
            </Badge>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label={t('admin.review.sheet.history')}>
            <li>
              <Badge variant="modern" size="sm">
                {t('admin.review.sheet.live', { count: history.publishedCount })}
              </Badge>
            </li>
            <li>
              <Badge variant="modern" size="sm">
                {t('admin.review.sheet.ageDays', { count: history.accountAgeDays })}
              </Badge>
            </li>
            {history.rejectedCount > 0 ? (
              <li>
                <Badge variant="error" size="sm">
                  {t('admin.review.sheet.rejectedBefore', { count: history.rejectedCount })}
                </Badge>
              </li>
            ) : null}
            {history.changesRequestedCount > 0 ? (
              <li>
                <Badge variant="warning" size="sm">
                  {t('admin.review.sheet.returnedBefore', { count: history.changesRequestedCount })}
                </Badge>
              </li>
            ) : null}
            {history.isNewSeller ? (
              <li>
                <Badge variant="brand" size="sm">
                  {t('admin.review.sheet.firstListing')}
                </Badge>
              </li>
            ) : null}
          </ul>
          <DescriptionList
            items={[
              {
                label: t('admin.review.sheet.phone'),
                value: data.contact.phone
                  ? formatPhone(data.contact.phone)
                  : t('common.notProvided'),
              },
              {
                label: t('admin.review.sheet.whatsapp'),
                value: data.contact.whatsapp
                  ? formatPhone(data.contact.whatsapp)
                  : t('common.notProvided'),
              },
              {
                label: t('admin.review.sheet.publicChannels'),
                value: data.contact.channels.length
                  ? data.contact.channels.map((c) => t(`enums.enquiryChannel.${c}`)).join(', ')
                  : t('admin.review.sheet.noChannels'),
                wide: true,
              },
            ]}
          />
        </DetailSection>

        {data.listingType === 'car' ? (
          <PrivateFieldsSection
            listingRef={listingRef}
            vinProvided={data.listing.vinProvided}
            plateProvided={data.listing.plateProvided}
            allowed={canModerate}
          />
        ) : null}

        <DetailSection
          title={t('admin.review.checklist.title')}
          description={t('admin.review.checklist.description')}
        >
          <ul className="flex flex-col divide-y divide-line rounded-card border border-line">
            {data.checklist.map((item) => (
              <ChecklistRow
                key={item.key}
                item={item}
                confirmable={canDecide}
                checked={confirmed.has(item.key)}
                onCheckedChange={(checked) => {
                  const next = new Set(confirmed)
                  if (checked) next.add(item.key)
                  else next.delete(item.key)
                  setConfirmed(next)
                }}
              />
            ))}
          </ul>
        </DetailSection>

        {l.moderation ? (
          <DetailSection title={t('admin.review.sheet.moderatorNote')}>
            <p className="text-sm [overflow-wrap:anywhere] text-ink-2">{l.moderation.reason}</p>
            <p className="text-sm text-ink-3">{f.dateTime(l.moderation.at)}</p>
          </DetailSection>
        ) : null}

        <DetailSection title={t('admin.review.sheet.statusHistory')}>
          <ActivityFeed
            items={data.history
              .slice()
              .reverse()
              .map((change, index) => ({
                id: `${change.at}-${index}`,
                leading: (
                  <span className="flex size-8 items-center justify-center rounded-full bg-surface-2 ring-1 ring-line ring-inset">
                    <CircleDotIcon aria-hidden="true" className="size-4 text-gray-400" />
                  </span>
                ),
                title: t(`enums.listingStatus.${change.to}`),
                time: f.dateTime(change.at),
                body: (
                  <>
                    <span>
                      {change.by
                        ? change.by.name || t('admin.common.removedAccount')
                        : t('admin.common.system')}
                    </span>
                    {change.reason ? (
                      <span className="block [overflow-wrap:anywhere] text-ink-2">
                        {change.reason}
                      </span>
                    ) : null}
                  </>
                ),
              }))}
          />
        </DetailSection>

        <DetailSection title={t('admin.review.sheet.description')}>
          <p className="text-sm [overflow-wrap:anywhere] whitespace-pre-line text-ink-2">
            {description || t('admin.review.sheet.noDescription')}
          </p>
        </DetailSection>
      </SheetBody>

      <SheetFooter className="flex-col! items-stretch gap-3 md:flex-col!">
        {blocked ? (
          <LockedNotice plain={blocked !== 'admin.review.blocked.capability'}>
            {t(blocked)}
          </LockedNotice>
        ) : (
          <>
            {!allConfirmed ? (
              <p className="text-sm text-ink-3">{t('admin.review.checklist.allNeeded')}</p>
            ) : null}
            <div className="flex flex-col-reverse gap-3 *:w-full sm:flex-row sm:justify-end sm:*:w-auto">
              <Button variant="destructive" onClick={() => open('reject')}>
                {t('admin.review.decisions.reject')}
              </Button>
              <Button variant="secondary" onClick={() => open('return')}>
                {t('admin.review.decisions.return')}
              </Button>
              <Button onClick={() => open('approve')} disabled={!allConfirmed}>
                {t('admin.review.decisions.approve')}
              </Button>
            </div>
          </>
        )}
      </SheetFooter>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t(
          decision === 'approve'
            ? 'admin.review.decisions.approve'
            : decision === 'return'
              ? 'admin.review.decisions.return'
              : 'admin.review.decisions.rejectTitle',
        )}
        description={
          decision === 'approve'
            ? t('admin.review.decisions.approveBody', { title: data.summary.title })
            : decision === 'return'
              ? t('admin.review.decisions.returnBody')
              : t('admin.review.decisions.rejectBody')
        }
        icon={
          decision === 'approve'
            ? ShieldCheckIcon
            : decision === 'return'
              ? Undo2Icon
              : OctagonXIcon
        }
        tone={decision === 'approve' ? 'success' : decision === 'return' ? 'warning' : 'error'}
        confirmLabel={t('common.confirm')}
        confirmVariant={decision === 'reject' ? 'destructive-solid' : 'primary'}
        reason={
          decision === 'approve'
            ? { required: false, label: t('admin.common.noteOptional') }
            : { presets: presetKeys.map(presetText) }
        }
        onConfirm={confirm}
      />
    </>
  )
}

function ChecklistRow({
  item,
  confirmable,
  checked,
  onCheckedChange,
}: {
  item: ChecklistItem
  confirmable: boolean
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const t = useT()
  const label = t(`admin.review.checklist.items.${item.key}`)
  const Icon = STATE_ICON[item.state]
  const id = `check-${item.key}`
  return (
    <li className="flex min-w-0 flex-col gap-2 px-4 py-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Icon
            aria-hidden="true"
            className={cn(
              'size-4 shrink-0',
              item.state === 'ok' && 'text-success-500',
              item.state === 'warning' && 'text-warning-500',
              item.state === 'problem' && 'text-danger-500',
              item.state === 'unknown' && 'text-gray-400',
            )}
          />
          <p className="min-w-0 text-sm font-medium [overflow-wrap:anywhere] text-ink">{label}</p>
        </div>
        <Badge variant={STATE_BADGE[item.state]} size="sm">
          {t(`admin.review.checklist.states.${item.state}`)}
        </Badge>
      </div>
      {item.hints.length > 0 ? (
        <ul className="flex flex-col gap-1 pl-6 text-sm text-ink-3">
          {item.hints.map((hint, index) => (
            <li key={index} className="[overflow-wrap:anywhere]">
              <HintText hint={hint} />
            </li>
          ))}
        </ul>
      ) : null}
      {confirmable ? (
        <label
          htmlFor={id}
          className="flex min-h-11 cursor-pointer items-center gap-2 pl-6 text-sm text-ink-2"
        >
          <Checkbox
            id={id}
            checked={checked}
            onCheckedChange={(value) => onCheckedChange(value === true)}
            aria-label={t('admin.review.checklist.confirmItem', { item: label })}
          />
          {t('admin.review.checklist.confirm')}
        </label>
      ) : null}
    </li>
  )
}

function HintText({ hint }: { hint: ChecklistHint }) {
  const t = useT()
  const f = useFormat()
  switch (hint.code) {
    case 'photo_count':
      return (
        <>
          {t('admin.review.checklist.hints.photo_count', {
            count: hint.count,
            min: hint.min,
            max: hint.max,
          })}
        </>
      )
    case 'missing_photo_kinds':
      return (
        <>
          {t('admin.review.checklist.hints.missing_photo_kinds', {
            kinds: hint.kinds.map((kind) => t(`enums.mediaKind.${kind}`).toLowerCase()).join(', '),
          })}
        </>
      )
    case 'price_vs_median':
      return (
        <>
          {t('admin.review.checklist.hints.price_vs_median', {
            ratio: f.number(hint.ratio, 2),
            sample: hint.sample,
            median: f.money(hint.median),
            basis: t(`admin.review.checklist.hints.basis_${hint.basis}`),
          })}
        </>
      )
    case 'duplicate_listing':
      return (
        <>
          {t('admin.review.checklist.hints.duplicate_listing', {
            field: t(`admin.review.checklist.hints.field_${hint.field}`),
            ref: hint.ref,
          })}
        </>
      )
    case 'phone_invalid':
    case 'whatsapp_invalid':
      return <>{t(`admin.review.checklist.hints.${hint.code}`)}</>
    default:
      return <>{t(`admin.review.checklist.hints.${hint.code}`)}</>
  }
}

function PrivateFieldsSection({
  listingRef,
  vinProvided,
  plateProvided,
  allowed,
}: {
  listingRef: ListingRef
  vinProvided: boolean
  plateProvided: boolean
  allowed: boolean
}) {
  const t = useT()
  const f = useFormat()
  const reveal = useRevealPrivateFields()
  const [fields, setFields] = useState<PrivateFields | null>(null)

  return (
    <DetailSection
      title={
        <span className="flex items-center gap-2">
          <KeyRoundIcon aria-hidden="true" className="size-4 text-gray-400" />
          {t('admin.review.private.title')}
        </span>
      }
      description={t('admin.review.private.body')}
    >
      {!allowed ? (
        <LockedNotice>{t('admin.review.private.locked')}</LockedNotice>
      ) : fields ? (
        <div className="flex flex-col gap-3 rounded-card border border-line bg-surface-2 p-4">
          <DescriptionList
            items={[
              {
                label: t('admin.review.private.vin'),
                value: fields.vin ? (
                  <span className="font-mono tracking-wide">{fields.vin}</span>
                ) : (
                  t('admin.review.private.notProvided')
                ),
              },
              {
                label: t('admin.review.private.plate'),
                value: fields.plate ? (
                  <span className="font-mono tracking-wide">{fields.plate}</span>
                ) : (
                  t('admin.review.private.notProvided')
                ),
              },
            ]}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-ink-3">
              {t('admin.review.private.recorded', { time: f.time(fields.viewedAt) })}
            </p>
            <Button variant="secondary" size="sm" onClick={() => setFields(null)}>
              <EyeOffIcon aria-hidden="true" />
              {t('admin.review.private.hide')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line p-4">
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-ink-3">{t('admin.review.private.vin')}</dt>
              <dd className="text-ink-2">
                {vinProvided ? '•••••••••••••••••' : t('admin.review.private.notProvided')}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-ink-3">{t('admin.review.private.plate')}</dt>
              <dd className="text-ink-2">
                {plateProvided ? '••• ••• •' : t('admin.review.private.notProvided')}
              </dd>
            </div>
          </dl>
          <Button
            variant="secondary"
            size="sm"
            loading={reveal.isPending}
            disabled={!vinProvided && !plateProvided}
            onClick={() =>
              reveal.mutate(listingRef, {
                onSuccess: (data) => setFields(data),
                onError: () => toast.error(t('errors.generic')),
              })
            }
          >
            {reveal.isPending ? null : <EyeIcon aria-hidden="true" />}
            {t('admin.review.private.reveal')}
          </Button>
        </div>
      )}
    </DetailSection>
  )
}

function PhotoStrip({ media }: { media: Media[] }) {
  const t = useT()
  if (media.length === 0) {
    return <LockedNotice plain>{t('admin.review.sheet.noPhotos')}</LockedNotice>
  }
  return (
    <section
      aria-label={t('admin.review.sheet.photos', { count: media.length })}
      className="min-w-0"
    >
      <p className="mb-2 text-sm font-medium text-ink-3">
        {t('admin.review.sheet.photos', { count: media.length })}
      </p>
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
        {media.map((item) => (
          <PhotoTile key={item.id} item={item} />
        ))}
      </ul>
    </section>
  )
}

function PhotoTile({ item }: { item: Media }) {
  const t = useT()
  const { src, srcSet } = useMediaSrc(item)
  return (
    <li className="relative w-56 shrink-0 snap-start">
      {src ? (
        <img
          src={src}
          srcSet={srcSet}
          sizes="224px"
          alt={item.alt}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-lg bg-surface-2 object-cover ring-1 ring-black/8 ring-inset"
        />
      ) : (
        <Skeleton className="aspect-[4/3] w-full rounded-lg" />
      )}
      <Badge variant="modern" size="sm" className="absolute bottom-2 left-2">
        {t(`enums.mediaKind.${item.kind}`)}
      </Badge>
    </li>
  )
}
