import { EyeIcon, MessageCircleIcon, PhoneIcon, type LucideIcon } from 'lucide-react'
import type { EnquiryChannel, EnquiryStatus } from '@/types'

/** Icon of each contact channel (Call, WhatsApp, Show contacts). */
export const CHANNEL_ICON: Record<EnquiryChannel, LucideIcon> = {
  call: PhoneIcon,
  whatsapp: MessageCircleIcon,
  show_contacts: EyeIcon,
}

/** Badge colour of the status the seller sets on an enquiry. */
export const ENQUIRY_STATUS_BADGE: Record<EnquiryStatus, 'brand' | 'success' | 'gray'> = {
  new: 'brand',
  contacted: 'success',
  closed: 'gray',
}
