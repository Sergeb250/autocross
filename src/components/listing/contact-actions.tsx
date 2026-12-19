import { ChevronRightIcon, PhoneIcon } from 'lucide-react'
import type * as React from 'react'
import { SiWhatsapp } from 'react-icons/si'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatPhone } from '@/lib/contact'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { SellerContact } from '@/services/types'
import type { ContactChannel, ListingType } from '@/types'
import { useSellerContact, type ContactTap } from './use-seller-contact'

interface ContactActionsProps {
  listingType: ListingType
  listingId: string
  /** "AX-1042" */
  listingRef: string
  /** "Toyota RAV4 2019", used in the prefilled WhatsApp message */
  contactTitle: string
  /** seller.publicChannels; a channel the seller keeps private is not offered */
  channels?: readonly ContactChannel[]
  /**
   * bar: Call (secondary icon button) + "WhatsApp seller" (black primary), the sticky phone bar
   * reveal: black "Show contacts" that reveals phone and WhatsApp inline (phone cards)
   * pill: small black "Show contacts", contacts open in a popover (desktop grid card, ref 05)
   * panel: WhatsApp, Call and Show contacts stacked for the desktop contact card; the numbers
   *   appear under the buttons once revealed
   */
  variant?: 'bar' | 'reveal' | 'pill' | 'panel'
  /** lg: 48px buttons; md: 44px */
  size?: 'md' | 'lg'
  /** contact details already released (starts revealed) */
  revealedContact?: SellerContact | null
  disabled?: boolean
  className?: string
}

/**
 * ContactActions: the only way buyers reach a seller. Every tap (Call, WhatsApp, Show contacts)
 * records an enquiry through useContactSeller, and only the seller's public channels are shown.
 * In DEMO_MODE tel: and wa.me links never open: a toast shows the number.
 */
function ContactActions({
  listingType,
  listingId,
  listingRef,
  contactTitle,
  channels = ['call', 'whatsapp'],
  variant = 'bar',
  size = 'md',
  revealedContact,
  disabled = false,
  className,
}: ContactActionsProps) {
  const t = useT()
  const { tap, pending, contact } = useSellerContact({
    listingType,
    listingId,
    listingRef,
    contactTitle,
    initialContact: revealedContact,
  })
  const canCall = channels.includes('call')
  const canWhatsapp = channels.includes('whatsapp')
  const none = !canCall && !canWhatsapp
  const buttonSize = size === 'lg' ? 'xl' : 'lg'

  if (none) {
    return (
      <p data-slot="contact-actions" className={cn('text-sm text-ink-3', className)}>
        {t('contact.noPublicChannels')}
      </p>
    )
  }

  const onTap = (channel: ContactTap) => (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    void tap(channel)
  }
  const busy = (channel: ContactTap) => pending !== null && pending !== channel

  if (variant === 'bar') {
    return (
      <div
        data-slot="contact-actions"
        data-variant="bar"
        className={cn('flex items-center gap-3', className)}
      >
        {canCall && canWhatsapp ? (
          <Button
            variant="secondary"
            size="icon-lg"
            aria-label={t('listing.contact.callSeller')}
            loading={pending === 'call'}
            disabled={disabled || busy('call')}
            onClick={onTap('call')}
            className={cn('shrink-0', size === 'lg' && 'size-12')}
          >
            <PhoneIcon aria-hidden="true" strokeWidth={1.75} />
          </Button>
        ) : null}
        {canWhatsapp ? (
          <Button
            size={buttonSize}
            loading={pending === 'whatsapp'}
            disabled={disabled || busy('whatsapp')}
            onClick={onTap('whatsapp')}
            className="min-w-0 flex-1"
          >
            <SiWhatsapp aria-hidden="true" className="size-4.5" />
            <span className="truncate">{t('contact.whatsappSeller')}</span>
          </Button>
        ) : (
          <Button
            size={buttonSize}
            loading={pending === 'call'}
            disabled={disabled || busy('call')}
            onClick={onTap('call')}
            className="min-w-0 flex-1"
          >
            <PhoneIcon aria-hidden="true" strokeWidth={1.75} />
            <span className="truncate">{t('listing.contact.callSeller')}</span>
          </Button>
        )}
      </div>
    )
  }

  if (variant === 'panel') {
    return (
      <div
        data-slot="contact-actions"
        data-variant="panel"
        className={cn('flex flex-col gap-3', className)}
      >
        {canWhatsapp ? (
          <Button
            size={buttonSize}
            loading={pending === 'whatsapp'}
            disabled={disabled || busy('whatsapp')}
            onClick={onTap('whatsapp')}
            className="w-full"
          >
            <SiWhatsapp aria-hidden="true" className="size-4.5" />
            <span className="truncate">{t('contact.whatsappSeller')}</span>
          </Button>
        ) : null}
        <div className={cn('grid gap-3', canCall ? 'grid-cols-2' : 'grid-cols-1')}>
          {canCall ? (
            <Button
              variant={canWhatsapp ? 'secondary' : 'primary'}
              size={buttonSize}
              loading={pending === 'call'}
              disabled={disabled || busy('call')}
              onClick={onTap('call')}
              className="min-w-0"
            >
              <PhoneIcon aria-hidden="true" strokeWidth={1.75} />
              <span className="truncate">{t('contact.call')}</span>
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size={buttonSize}
            loading={pending === 'show_contacts'}
            disabled={disabled || busy('show_contacts') || Boolean(contact)}
            onClick={onTap('show_contacts')}
            className="min-w-0"
          >
            <span className="truncate">{t('contact.showContacts')}</span>
          </Button>
        </div>
        {contact ? <ContactDetails contact={contact} /> : null}
      </div>
    )
  }

  const revealed = contact ? (
    <RevealedContacts
      contact={contact}
      pending={pending}
      disabled={disabled}
      onTap={onTap}
      layout={variant === 'pill' ? 'stack' : 'row'}
    />
  ) : null

  if (variant === 'pill') {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            data-slot="contact-actions"
            data-variant="pill"
            loading={pending === 'show_contacts'}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation()
              if (!contact) void tap('show_contacts')
            }}
            className={cn('relative z-10 shrink-0', className)}
          >
            {t('contact.showContacts')}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72">
          {revealed ?? (
            <p aria-live="polite" className="text-sm text-ink-3">
              {t('common.loading')}
            </p>
          )}
        </PopoverContent>
      </Popover>
    )
  }

  // reveal
  return (
    <div data-slot="contact-actions" data-variant="reveal" className={cn('min-w-0', className)}>
      {revealed ?? (
        <Button
          size={buttonSize}
          loading={pending === 'show_contacts'}
          disabled={disabled}
          onClick={onTap('show_contacts')}
          className="relative z-10 w-full"
        >
          <span className="truncate">{t('contact.showContacts')}</span>
          <ChevronRightIcon aria-hidden="true" strokeWidth={2} className="-mr-1 size-4.5" />
        </Button>
      )}
    </div>
  )
}

/** The released numbers as text (panel variant): phone and WhatsApp with the "recorded" note. */
function ContactDetails({ contact }: { contact: SellerContact }) {
  const t = useT()
  if (!contact.phone && !contact.whatsapp) {
    return <p className="text-sm text-ink-3">{t('contact.noPublicChannels')}</p>
  }
  return (
    <div
      role="group"
      aria-label={t('listing.contact.sellerContacts', { name: contact.name })}
      aria-live="polite"
      className="flex flex-col gap-2 rounded-lg bg-surface-2 px-4 py-3 ring-1 ring-line ring-inset"
    >
      <dl className="flex flex-col gap-1.5 text-sm">
        {contact.phone ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <dt className="text-ink-3">{t('contact.phone')}</dt>
            <dd className="font-semibold text-ink tabular-nums">{formatPhone(contact.phone)}</dd>
          </div>
        ) : null}
        {contact.whatsapp ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <dt className="text-ink-3">{t('contact.whatsappNumber')}</dt>
            <dd className="font-semibold text-ink tabular-nums">
              {formatPhone(contact.whatsapp)}
            </dd>
          </div>
        ) : null}
      </dl>
      <p className="text-xs text-ink-3">{t('contact.recorded')}</p>
    </div>
  )
}

function RevealedContacts({
  contact,
  pending,
  disabled,
  onTap,
  layout,
}: {
  contact: SellerContact
  pending: ContactTap | null
  disabled: boolean
  onTap: (channel: ContactTap) => (event: React.MouseEvent) => void
  layout: 'row' | 'stack'
}) {
  const t = useT()
  if (!contact.phone && !contact.whatsapp) {
    return <p className="text-sm text-ink-3">{t('contact.noPublicChannels')}</p>
  }
  return (
    <div
      role="group"
      aria-label={t('listing.contact.sellerContacts', { name: contact.name })}
      aria-live="polite"
      className="relative z-10 flex flex-col gap-2"
    >
      <div className={cn('flex gap-2', layout === 'stack' ? 'flex-col' : 'flex-wrap')}>
        {contact.phone ? (
          <Button
            variant="secondary"
            size="lg"
            loading={pending === 'call'}
            disabled={disabled}
            onClick={onTap('call')}
            aria-label={t('listing.contact.callNumber', { number: formatPhone(contact.phone) })}
            className="min-w-0 flex-1 tabular-nums"
          >
            <PhoneIcon aria-hidden="true" strokeWidth={1.75} />
            <span className="truncate">{formatPhone(contact.phone)}</span>
          </Button>
        ) : null}
        {contact.whatsapp ? (
          <Button
            size="lg"
            loading={pending === 'whatsapp'}
            disabled={disabled}
            onClick={onTap('whatsapp')}
            aria-label={t('listing.contact.whatsappNumber', {
              number: formatPhone(contact.whatsapp),
            })}
            className="min-w-0 flex-1"
          >
            <SiWhatsapp aria-hidden="true" className="size-4.5" />
            <span className="truncate">{t('contact.whatsapp')}</span>
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-ink-3">{t('contact.recorded')}</p>
    </div>
  )
}

export { ContactActions, type ContactActionsProps }
