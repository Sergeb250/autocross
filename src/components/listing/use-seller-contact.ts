import * as React from 'react'
import { toast } from 'sonner'
import { DEMO_MODE } from '@/config/demo'
import { formatPhone, telHref, whatsappHref, whatsappMessage } from '@/lib/contact'
import { useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useContactSeller } from '@/services/queries'
import type { SellerContact } from '@/services/types'
import type { ContactChannel, ListingType } from '@/types'

export type ContactTap = ContactChannel | 'show_contacts'

export interface SellerContactInput {
  listingType: ListingType
  listingId: string
  /** public reference, "AX-1042", for the WhatsApp message */
  listingRef: string
  /** "Toyota RAV4 2019" (lib/contact carContactTitle / partContactTitle) */
  contactTitle: string
  /** details already released earlier in this session (shows the revealed state) */
  initialContact?: SellerContact | null
}

/**
 * Contact taps for ContactActions. Every tap records an enquiry through useContactSeller (which
 * also returns the seller's PUBLIC channels only). Call opens tel:, WhatsApp opens wa.me with the
 * prefilled message; in DEMO_MODE neither link is opened and a toast shows the number instead.
 */
export function useSellerContact(input: SellerContactInput) {
  const t = useT()
  const contactSeller = useContactSeller()
  const [pending, setPending] = React.useState<ContactTap | null>(null)
  const [contact, setContact] = React.useState<SellerContact | null>(input.initialContact ?? null)

  const tap = React.useCallback(
    async (channel: ContactTap): Promise<SellerContact | null> => {
      setPending(channel)
      try {
        const result = await contactSeller.mutateAsync({
          listingType: input.listingType,
          listingId: input.listingId,
          channel,
        })
        setContact(result)
        if (channel === 'call' && result.phone) {
          if (DEMO_MODE) {
            toast(t('contact.demoCall', { number: formatPhone(result.phone) }), {
              description: t('contact.demoNote'),
            })
          } else {
            window.location.href = telHref(result.phone)
          }
        }
        if (channel === 'whatsapp' && result.whatsapp) {
          const href = whatsappHref(
            result.whatsapp,
            whatsappMessage(t, { title: input.contactTitle, ref: input.listingRef }),
          )
          if (DEMO_MODE) {
            toast(t('contact.demoWhatsapp', { number: formatPhone(result.whatsapp) }), {
              description: t('contact.demoNote'),
            })
          } else {
            window.open(href, '_blank', 'noopener,noreferrer')
          }
        }
        return result
      } catch (error) {
        toast.error(t('listing.contact.failed'), { description: t(apiErrorKey(error)) })
        return null
      } finally {
        setPending(null)
      }
    },
    [contactSeller, input.listingType, input.listingId, input.contactTitle, input.listingRef, t],
  )

  return { tap, pending, contact }
}
