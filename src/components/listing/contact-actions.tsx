import { PhoneIcon } from 'lucide-react'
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
   * bar: Call outline circle + "WhatsApp seller" primary pill (sticky detail bar, ref 03)
   * reveal: "Show contacts" primary pill that reveals phone and WhatsApp inline (mobile cards)
   * pill: small outline "Show contacts" pill, contacts open in a popover (desktop grid card, ref 05)
   */
  variant?: 'bar' | 'reveal' | 'pill'
  /** lg: 52px phone CTAs; md: 44px */
  size?: 'md' | 'lg'
  /** contact details already released (starts revealed) */
  revealedContact?: SellerContact | null
  disabled?: boolean
  className?: string
}

/**
 * ContactActions: the only way buyers reach a seller. Every tap records an enquiry
 * (useContactSeller) and only the seller's public channels are shown. In DEMO_MODE tel: and
 * wa.me links never open: a toast shows the number.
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
  const height = size === 'lg' ? 'lg' : 'md'

  if (none) {
    return (
      <p data-slot="contact-actions" className={cn('text-small text-muted', className)}>
        {t('contact.noPublicChannels')}
      </p>
    )
  }

  const onTap = (channel: ContactTap) => (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    void tap(channel)
  }

  if (variant === 'bar') {
    return (
      <div
        data-slot="contact-actions"
        data-variant="bar"
        className={cn('flex items-center gap-3', className)}
      >
        {canCall ? (
          <Button
            variant="secondary"
            size="icon"
            aria-label={t('listing.contact.callSeller')}
            loading={pending === 'call'}
            disabled={disabled || (pending !== null && pending !== 'call')}
            onClick={onTap('call')}
            className={cn('border-gold text-gold-ink', size === 'lg' && 'size-13')}
          >
            <PhoneIcon aria-hidden="true" strokeWidth={1.75} className="size-5" />
          </Button>
        ) : null}
        {canWhatsapp ? (
          <Button
            size={height}
            loading={pending === 'whatsapp'}
            disabled={disabled || (pending !== null && pending !== 'whatsapp')}
            onClick={onTap('whatsapp')}
            className="flex-1"
          >
            <SiWhatsapp aria-hidden="true" className="size-4.5" />
            {t('contact.whatsappSeller')}
          </Button>
        ) : (
          <Button
            size={height}
            loading={pending === 'call'}
            disabled={disabled}
            onClick={onTap('call')}
            className="flex-1"
          >
            <PhoneIcon aria-hidden="true" strokeWidth={1.75} />
            {t('contact.call')}
          </Button>
        )}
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
          <button
            type="button"
            data-slot="contact-actions"
            data-variant="pill"
            disabled={disabled || pending === 'show_contacts'}
            aria-busy={pending === 'show_contacts' || undefined}
            onClick={(event) => {
              event.stopPropagation()
              if (!contact) void tap('show_contacts')
            }}
            className={cn(
              'relative z-10 inline-flex h-8 shrink-0 items-center rounded-full border border-line bg-surface px-3 text-small font-semibold whitespace-nowrap text-ink-2',
              'transition-[color,background-color,border-color] duration-200 ease-out after:absolute after:inset-x-0 after:-inset-y-1.5',
              'hover:border-gold hover:text-ink active:bg-gold-soft data-[state=open]:border-gold data-[state=open]:bg-gold-soft data-[state=open]:text-gold-ink',
              'disabled:cursor-not-allowed disabled:text-muted',
              className,
            )}
          >
            {t('contact.showContacts')}
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72">
          {revealed ?? (
            <p aria-live="polite" className="text-small text-muted">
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
          size={height}
          trailingChevron
          loading={pending === 'show_contacts'}
          disabled={disabled}
          onClick={onTap('show_contacts')}
          className="relative z-10 w-full"
        >
          {t('contact.showContacts')}
        </Button>
      )}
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
    return <p className="text-small text-muted">{t('contact.noPublicChannels')}</p>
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
            size="md"
            loading={pending === 'call'}
            disabled={disabled}
            onClick={onTap('call')}
            aria-label={t('listing.contact.callNumber', { number: formatPhone(contact.phone) })}
            className="min-w-0 flex-1 tabular-nums"
          >
            <PhoneIcon aria-hidden="true" strokeWidth={1.75} className="text-gold-ink" />
            {formatPhone(contact.phone)}
          </Button>
        ) : null}
        {contact.whatsapp ? (
          <Button
            size="md"
            loading={pending === 'whatsapp'}
            disabled={disabled}
            onClick={onTap('whatsapp')}
            aria-label={t('listing.contact.whatsappNumber', {
              number: formatPhone(contact.whatsapp),
            })}
            className="min-w-0 flex-1"
          >
            <SiWhatsapp aria-hidden="true" className="size-4.5" />
            {t('contact.whatsapp')}
          </Button>
        ) : null}
      </div>
      <p className="text-small text-muted">{t('contact.recorded')}</p>
    </div>
  )
}

export { ContactActions, type ContactActionsProps }
