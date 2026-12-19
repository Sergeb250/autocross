import { EyeIcon, MessageCircleIcon, PhoneIcon, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useUpdateEnquiryStatus } from '@/services/queries'
import type { EnquiryChannel, EnquiryStatus } from '@/types'

const CHANNEL_ICON: Record<EnquiryChannel, LucideIcon> = {
  call: PhoneIcon,
  whatsapp: MessageCircleIcon,
  show_contacts: EyeIcon,
}

const STATUS_BADGE = { new: 'warning', contacted: 'brand', closed: 'gray' } as const

const STATUSES: readonly EnquiryStatus[] = ['new', 'contacted', 'closed']

/** Channel with its icon: "☏ Call", "WhatsApp", "Show contacts". */
export function ChannelLabel({
  channel,
  taps,
  className,
}: {
  channel: EnquiryChannel
  /** repeat taps merged into this enquiry */
  taps?: number
  className?: string
}) {
  const t = useT()
  const Icon = CHANNEL_ICON[channel]
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2 text-sm text-ink-2', className)}>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-3 ring-1 ring-line ring-inset">
        <Icon aria-hidden="true" strokeWidth={2} className="size-3.5" />
      </span>
      <span className="min-w-0">
        {t(`enums.enquiryChannel.${channel}`)}
        {taps && taps > 1 ? (
          <span className="ml-1 text-ink-3 tabular-nums">
            {t('dashboard.enquiries.taps', { count: taps })}
          </span>
        ) : null}
      </span>
    </span>
  )
}

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const t = useT()
  return (
    <Badge variant={STATUS_BADGE[status]} size="md" dot>
      {t(`enums.enquiryStatus.${status}`)}
    </Badge>
  )
}

/** Inline status select of an enquiry (new · contacted · closed); saves on change. */
export function EnquiryStatusSelect({
  id,
  status,
  listingTitle,
  className,
}: {
  id: string
  status: EnquiryStatus
  listingTitle: string
  className?: string
}) {
  const t = useT()
  const update = useUpdateEnquiryStatus()
  const pending = update.isPending ? update.variables?.status : undefined
  const value = pending ?? status
  return (
    <Select
      value={value}
      disabled={update.isPending}
      onValueChange={(next) => {
        const target = next as EnquiryStatus
        if (target === status) return
        update.mutate(
          { id, status: target },
          {
            onSuccess: () =>
              toast.success(
                t('dashboard.enquiries.statusSaved', {
                  status: t(`enums.enquiryStatus.${target}`),
                }),
              ),
            onError: (error) => toast.error(t(apiErrorKey(error))),
          },
        )
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label={t('dashboard.enquiries.statusAria', { name: listingTitle })}
        className={cn('w-full min-w-36 sm:w-40', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((option) => (
          <SelectItem key={option} value={option}>
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'size-2 rounded-full',
                  option === 'new'
                    ? 'bg-warning-500'
                    : option === 'contacted'
                      ? 'bg-gold-500'
                      : 'bg-gray-400',
                )}
              />
              {t(`enums.enquiryStatus.${option}`)}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
