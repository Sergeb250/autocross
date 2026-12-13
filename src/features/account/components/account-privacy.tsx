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
import { SectionCard } from './page-shell'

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
      <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
    </div>
  )
}

/** Notification topics and delivery channels (switches, saved one at a time). */
export function NotificationsSection({ role }: { role: Role }) {
  const t = useT()
  const prefs = usePreferences()
  const update = useUpdatePreferences()
  const [overrides, setOverrides] = React.useState<Partial<NotificationPreferences>>({})
  const seller = isSeller(role)
  const topics = TOPICS.filter((key) => seller || (key !== 'listingUpdates' && key !== 'enquiries'))

  const change = (key: PrefKey, value: boolean) => {
    setOverrides((prev) => ({ ...prev, [key]: value }))
    update.mutate(
      { notifications: { [key]: value } },
      {
        onSuccess: () => toast(t('account.account.notifications.saved')),
        onError: (error) => {
          setOverrides((prev) => {
            const next = { ...prev }
            delete next[key]
            return next
          })
          toast.error(t(apiErrorKey(error)))
        },
      },
    )
  }

  const row = (key: PrefKey) => (
    <SwitchRow
      key={key}
      id={`pref-${key}`}
      label={t(`account.account.notifications.items.${key}.label`)}
      hint={t(`account.account.notifications.items.${key}.hint`)}
      checked={overrides[key] ?? prefs.data?.notifications[key] ?? false}
      onCheckedChange={(v) => change(key, v)}
    />
  )

  return (
    <SectionCard
      id="notifications"
      title={t('account.account.notifications.title')}
      description={t('account.account.notifications.body')}
    >
      {prefs.isPending ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <div className="grid gap-x-10 md:grid-cols-2">
          <div role="group" aria-labelledby="pref-topics" className="divide-y divide-line">
            <h3 id="pref-topics" className="pb-1 text-badge tracking-badge text-muted uppercase">
              {t('account.account.notifications.topics')}
            </h3>
            {topics.map(row)}
          </div>
          <div role="group" aria-labelledby="pref-channels" className="divide-y divide-line">
            <h3
              id="pref-channels"
              className="pt-4 pb-1 text-badge tracking-badge text-muted uppercase md:pt-0"
            >
              {t('account.account.notifications.channels')}
            </h3>
            {CHANNELS.map(row)}
          </div>
        </div>
      )}
    </SectionCard>
  )
}

/** Public channels (individual sellers), blocked sellers and account deletion. */
export function PrivacySection({ current, role }: { current: CurrentUser; role: Role }) {
  const t = useT()
  return (
    <SectionCard id="privacy" title={t('account.account.privacy.title')}>
      <div className="flex flex-col gap-6">
        {role === 'individual_seller' ? (
          <>
            <PublicChannels current={current} />
            <Separator />
          </>
        ) : isSeller(role) ? (
          <>
            <div>
              <h3 className="text-body font-bold text-ink">
                {t('account.account.privacy.channels.title')}
              </h3>
              <p className="mt-1 text-small text-ink-2">
                {t('account.account.privacy.channels.business')}
              </p>
              <Button asChild variant="text" size="sm" className="mt-2 -ml-3">
                <Link to="/dashboard/business">
                  {t('account.account.privacy.channels.businessLink')}
                </Link>
              </Button>
            </div>
            <Separator />
          </>
        ) : null}
        <BlockedSellers />
        <Separator />
        <Deletion />
      </div>
    </SectionCard>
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
      onSuccess: () => toast(t('account.account.privacy.channels.saved')),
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
      <h3 className="text-body font-bold text-ink">
        {t('account.account.privacy.channels.title')}
      </h3>
      <p className="mt-1 text-small text-ink-2">{t('account.account.privacy.channels.body')}</p>
      <div className="mt-2 divide-y divide-line">
        <SwitchRow
          id="channel-call"
          icon={<PhoneIcon strokeWidth={1.75} aria-hidden="true" className={iconClass} />}
          label={t('account.account.privacy.channels.call')}
          checked={channels.includes('call')}
          disabled={only && channels.includes('call')}
          onCheckedChange={(v) => toggle('call', v)}
        />
        <SwitchRow
          id="channel-whatsapp"
          icon={<MessageCircleIcon strokeWidth={1.75} aria-hidden="true" className={iconClass} />}
          label={t('account.account.privacy.channels.whatsapp')}
          checked={channels.includes('whatsapp')}
          disabled={only && channels.includes('whatsapp')}
          onCheckedChange={(v) => toggle('whatsapp', v)}
        />
      </div>
      {only ? (
        <p className="text-small text-muted">{t('account.account.privacy.channels.minOne')}</p>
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
      <h3 className="text-body font-bold text-ink">{t('account.account.privacy.blocked.title')}</h3>
      <p className="mt-1 text-small text-ink-2">{t('account.account.privacy.blocked.body')}</p>
      {blocked.isPending ? (
        <Skeleton className="mt-4 h-12 w-full" />
      ) : blocked.isError ? (
        <p className="mt-3 text-small text-danger">{t('errors.loadFailed')}</p>
      ) : blocked.data.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-small text-muted">
          <UserXIcon strokeWidth={1.75} aria-hidden="true" className="size-4" />
          {t('account.account.privacy.blocked.empty')}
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
                aria-label={t('account.account.privacy.blocked.unblockLabel', {
                  name: seller.name,
                })}
                onClick={() =>
                  block.mutate(
                    { sellerId: seller.id, blocked: false },
                    {
                      onSuccess: () =>
                        toast(
                          t('account.account.privacy.blocked.unblocked', { name: seller.name }),
                        ),
                      onError: (error) => toast.error(t(apiErrorKey(error))),
                    },
                  )
                }
              >
                {t('account.account.privacy.blocked.unblock')}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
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
        <h3 className="text-body font-bold text-ink">
          {t('account.account.privacy.deletion.title')}
        </h3>
        <p className="mt-1 text-small text-ink-2">
          {requestedAt && reference
            ? t('account.account.privacy.deletion.requested', {
                date: format.date(requestedAt),
                reference,
              })
            : t('account.account.privacy.deletion.body')}
        </p>
      </div>
      {requestedAt ? null : (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              size="sm"
              loading={request.isPending}
              className="self-start"
            >
              {t('account.account.privacy.deletion.request')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t('account.account.privacy.deletion.confirmTitle')}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t('account.account.privacy.deletion.confirmBody')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() =>
                  request.mutate(undefined, {
                    onSuccess: (result) =>
                      toast(
                        t('account.account.privacy.deletion.requested', {
                          date: format.date(result.requestedAt),
                          reference: result.reference,
                        }),
                      ),
                    onError: (error) => toast.error(t(apiErrorKey(error))),
                  })
                }
              >
                {t('account.account.privacy.deletion.request')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}
