import { MessageCircleIcon, PhoneIcon, UserXIcon } from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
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
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { useFormat, useT } from '@/lib/i18n'
import { isSeller } from '@/lib/permissions'
import { apiErrorKey } from '@/services/api'
import {
  useBlockedSellers,
  useBlockSeller,
  usePreferences,
  useRequestDeletion,
  useSetPublicChannels,
  useUpdatePreferences,
} from '@/services/queries'
import type { CurrentUser } from '@/services/types'
import type { ContactChannel, NotificationPreferences, Role } from '@/types'
import { FormSection, FormRow } from '@/components/data'
import { ErrorState } from '@/components/feedback/error-state'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { useSellerDirectory } from '@/services/queries'

type PrefKey = keyof NotificationPreferences
const TOPICS: PrefKey[] = ['savedSearchAlerts', 'listingUpdates', 'enquiries', 'tips']
const CHANNELS: PrefKey[] = ['sms', 'email']

/** A labelled switch row (label + hint on the left, switch on the right). */
function SwitchRow({
  id,
  label,
  hint,
  checked,
  disabled,
  onCheckedChange,
  icon,
}: {
  id: string
  label: string
  hint?: string
  checked: boolean
  disabled?: boolean
  onCheckedChange: (checked: boolean) => void
  icon?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <label htmlFor={id} className="flex min-w-0 flex-1 items-start gap-3">
        {icon}
        <span className="flex min-w-0 flex-col">
          <span className="text-body font-semibold text-ink">{label}</span>
          {hint ? <span className="text-small text-muted">{hint}</span> : null}
        </span>
      </label>
      <Switch
        slim
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  )
}

/** Notification topics and delivery channels (switches, saved one at a time). */
export function NotificationsSection({ current, role }: { current: CurrentUser; role: Role }) {
  const t = useT()
  const prefs = usePreferences()
  const update = useUpdatePreferences()
  const topics = TOPICS.filter(
    (key) => isSeller(role) || (key !== 'listingUpdates' && key !== 'enquiries'),
  )
  if (prefs.isError)
    return <ErrorState onRetry={() => prefs.refetch()} retrying={prefs.isFetching} />
  const row = (key: PrefKey) => {
    const value =
      key === 'sms' ? current.user.phone : key === 'email' ? current.user.email : undefined
    const missing = CHANNELS.includes(key) && !value
    const hint = missing
      ? t(
          key === 'sms'
            ? 'account.preferences.notifications.phoneMissing'
            : 'account.preferences.notifications.emailMissing',
        )
      : t(`account.preferences.notifications.items.${key}.hint`, { value: value ?? '' })
    return (
      <SwitchRow
        key={key}
        id={'pref-' + key}
        label={t(`account.preferences.notifications.items.${key}.label`)}
        hint={hint}
        disabled={missing || update.isPending}
        checked={
          !missing &&
          (update.isPending
            ? (update.variables.notifications?.[key] ?? prefs.data?.notifications[key])
            : prefs.data?.notifications[key]) === true
        }
        onCheckedChange={(next) =>
          update.mutate(
            { notifications: { [key]: next } },
            {
              onSuccess: () => toast.success(t('account.preferences.notifications.saved')),
              onError: (error) => toast.error(t(apiErrorKey(error))),
            },
          )
        }
      />
    )
  }
  return (
    <FormSection
      id="notifications"
      title={t('account.preferences.notifications.title')}
      description={t('account.preferences.notifications.body')}
    >
      {prefs.isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <>
          <FormRow
            label={t('account.preferences.notifications.topics')}
            hint={t('account.preferences.notifications.topicsHint')}
          >
            <div className="divide-y divide-line">{topics.map(row)}</div>
          </FormRow>
          <FormRow
            label={t('account.preferences.notifications.channels')}
            hint={t('account.preferences.notifications.channelsHint')}
          >
            <div className="divide-y divide-line">
              <SwitchRow
                id="in-app"
                checked
                disabled
                label={t('account.preferences.notifications.inApp')}
                hint={t('account.preferences.notifications.inAppHint')}
                onCheckedChange={() => {}}
              />
              {CHANNELS.map(row)}
            </div>
          </FormRow>
        </>
      )}
    </FormSection>
  )
}

/** Public channels (individual sellers), blocked sellers and account deletion. */
export function PrivacySection({ current, role }: { current: CurrentUser; role: Role }) {
  const t = useT()
  return (
    <>
      {!isSeller(role) && (
        <FormSection
          id="privacy"
          title={t('account.privacy.contact.title')}
          description={t('account.privacy.contact.body')}
        >
          <FormRow label={t('account.privacy.contact.phone')}>
            {t('account.privacy.contact.phoneValue')}
          </FormRow>
          <FormRow label={t('account.privacy.contact.name')}>
            {t('account.privacy.contact.nameValue')}
          </FormRow>
        </FormSection>
      )}
      <div className="flex flex-col gap-6">
        {role === 'individual_seller' ? (
          <>
            <PublicChannels current={current} />
            <Separator />
          </>
        ) : isSeller(role) ? (
          <>
            <div>
              <h3 className="text-md font-semibold text-ink">
                {t('account.privacy.channels.title')}
              </h3>
              <p className="mt-1 text-sm text-ink-3">{t('account.privacy.channels.business')}</p>
              <Button asChild variant="text" size="sm" className="mt-2 -ml-3">
                <Link to="/dashboard/business">{t('account.privacy.channels.businessLink')}</Link>
              </Button>
            </div>
            <Separator />
          </>
        ) : null}
        <BlockedSellers />
        <Separator />
        <Deletion />
      </div>
    </>
  )
}

function PublicChannels({ current }: { current: CurrentUser }) {
  const t = useT()
  const set = useSetPublicChannels()
  const saved = current.user.publicChannels ?? ['call', 'whatsapp']
  const [channels, setChannels] = React.useState<ContactChannel[]>(saved)

  const toggle = (channel: ContactChannel, on: boolean) => {
    const next = on ? [...channels, channel] : channels.filter((c) => c !== channel)
    if (next.length === 0) return
    const previous = channels
    setChannels(next)
    set.mutate(next, {
      onSuccess: () => toast(t('account.privacy.channels.saved')),
      onError: (error) => {
        setChannels(previous)
        toast.error(t(apiErrorKey(error)))
      },
    })
  }

  const only = channels.length === 1
  const iconClass = 'mt-0.5 size-4.5 shrink-0 text-gold-ink'
  return (
    <div>
      <h3 className="text-md font-semibold text-ink">{t('account.privacy.channels.title')}</h3>
      <p className="mt-1 text-sm text-ink-3">{t('account.privacy.channels.body')}</p>
      <div className="mt-2 divide-y divide-line">
        <SwitchRow
          id="channel-call"
          icon={<PhoneIcon strokeWidth={1.75} aria-hidden="true" className={iconClass} />}
          label={t('account.privacy.channels.call')}
          checked={channels.includes('call')}
          disabled={set.isPending || (only && channels.includes('call'))}
          onCheckedChange={(v) => toggle('call', v)}
        />
        <SwitchRow
          id="channel-whatsapp"
          icon={<MessageCircleIcon strokeWidth={1.75} aria-hidden="true" className={iconClass} />}
          label={t('account.privacy.channels.whatsapp')}
          checked={channels.includes('whatsapp')}
          disabled={set.isPending || (only && channels.includes('whatsapp'))}
          onCheckedChange={(v) => toggle('whatsapp', v)}
        />
      </div>
      {only ? (
        <p className="text-small text-muted">{t('account.privacy.channels.minOne')}</p>
      ) : null}
    </div>
  )
}

function BlockedSellers() {
  const t = useT()
  const blocked = useBlockedSellers()
  const block = useBlockSeller()

  return (
    <div>
      <h3 className="text-md font-semibold text-ink">{t('account.privacy.blocked.title')}</h3>
      <p className="mt-1 text-sm text-ink-3">{t('account.privacy.blocked.body')}</p>
      <BlockDialog blocked={blocked.data?.map((s) => s.id) ?? []} />
      {blocked.isPending ? (
        <Skeleton className="mt-4 h-12 w-full" />
      ) : blocked.isError ? (
        <p className="mt-3 text-small text-danger">{t('errors.loadFailed')}</p>
      ) : blocked.data.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-small text-muted">
          <UserXIcon strokeWidth={1.75} aria-hidden="true" className="size-4" />
          {t('account.privacy.blocked.empty')}
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {blocked.data.map((seller) => (
            <li key={seller.id} className="flex items-center gap-3 py-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 text-small font-bold text-ink-2"
              >
                {seller.monogram}
              </span>
              <Link
                to={`/sellers/${seller.slug}`}
                className="min-w-0 flex-1 truncate text-body font-semibold text-ink hover:text-gold-ink"
              >
                {seller.name}
              </Link>
              <Button
                variant="secondary"
                size="sm"
                loading={block.isPending && block.variables?.sellerId === seller.id}
                aria-label={t('account.privacy.blocked.unblockLabel', {
                  name: seller.name,
                })}
                onClick={() =>
                  block.mutate(
                    { sellerId: seller.id, blocked: false },
                    {
                      onSuccess: () =>
                        toast(t('account.privacy.blocked.unblocked', { name: seller.name })),
                      onError: (error) => toast.error(t(apiErrorKey(error))),
                    },
                  )
                }
              >
                {t('account.privacy.blocked.unblock')}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function BlockDialog({ blocked }: { blocked: string[] }) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const [q, setQ] = React.useState('')
  const block = useBlockSeller()
  const sellers = useSellerDirectory({ q: React.useDeferredValue(q.trim()), pageSize: 6 }, open)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="mt-3" variant="secondary">
          {t('account.privacy.blocked.add')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t('account.privacy.blocked.dialogTitle')}</DialogTitle>
        <DialogDescription>{t('account.privacy.blocked.dialogBody')}</DialogDescription>
        <Input
          type="search"
          maxLength={80}
          aria-label={t('account.privacy.blocked.search')}
          placeholder={t('account.privacy.blocked.search')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {sellers.isPending ? (
          <Skeleton className="h-40" />
        ) : sellers.isError ? (
          <ErrorState onRetry={() => sellers.refetch()} />
        ) : sellers.data.data.length === 0 ? (
          <p>{t('account.privacy.blocked.noResults', { q })}</p>
        ) : (
          <ul className="divide-y divide-line">
            {sellers.data.data.map((seller) => (
              <li className="flex items-center justify-between gap-3 py-3 text-sm" key={seller.id}>
                {seller.name}
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={
                    block.isPending || blocked.includes(seller.id) || sellers.isPlaceholderData
                  }
                  onClick={() =>
                    block.mutate(
                      { sellerId: seller.id },
                      {
                        onSuccess: () => {
                          toast.success(
                            t('account.privacy.blocked.blockedToast', { name: seller.name }),
                          )
                          setOpen(false)
                          setQ('')
                        },
                        onError: (e) => toast.error(t(apiErrorKey(e))),
                      },
                    )
                  }
                >
                  {t(
                    blocked.includes(seller.id)
                      ? 'account.privacy.blocked.isBlocked'
                      : 'account.privacy.blocked.block',
                  )}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Deletion() {
  const t = useT()
  const format = useFormat()
  const prefs = usePreferences()
  const request = useRequestDeletion()
  const requestedAt = prefs.data?.deletionRequestedAt
  const reference = prefs.data?.deletionReference

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h3 className="text-md font-semibold text-ink">{t('account.privacy.deletion.title')}</h3>
        <p className="mt-1 text-sm text-ink-3">
          {requestedAt && reference
            ? t('account.privacy.deletion.requested', {
                date: format.date(requestedAt),
                reference,
              })
            : t('account.privacy.deletion.body')}
        </p>
      </div>
      {requestedAt ? null : (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              size="sm"
              loading={request.isPending || prefs.isPending}
              disabled={!prefs.data}
              className="self-start"
            >
              {t('account.privacy.deletion.request')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>{t('account.privacy.deletion.confirmTitle')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('account.privacy.deletion.confirmBody')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <ul className="list-disc space-y-2 pl-5 text-sm text-ink-3">
              {(['data', 'listings', 'grace'] as const).map((key) => (
                <li key={key}>
                  {t(`account.privacy.deletion.consequences.${key}`, {
                    days: prefs.data?.deletionGraceDays ?? '',
                  })}
                </li>
              ))}
            </ul>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() =>
                  request.mutate(undefined, {
                    onSuccess: (result) =>
                      toast(
                        t('account.privacy.deletion.requested', {
                          date: format.date(result.requestedAt),
                          reference: result.reference,
                        }),
                      ),
                    onError: (error) => toast.error(t(apiErrorKey(error))),
                  })
                }
              >
                {t('account.privacy.deletion.request')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}
