import {
  BadgeCheckIcon,
  BellRingIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  FilePenLineIcon,
  FileTextIcon,
  FlagIcon,
  MegaphoneIcon,
  MessageSquareIcon,
  PackageMinusIcon,
  ShieldCheckIcon,
  type LucideIcon,
} from 'lucide-react'
import type { FeaturedIconColor } from '@/components/data'
import type { NotificationType } from '@/types'

/** Featured icon and colour of each notification type (inbox and overview). */
export const NOTIFICATION_KIND: Record<NotificationType, { icon: LucideIcon; color: FeaturedIconColor }> =
  {
    saved_search_match: { icon: BellRingIcon, color: 'brand' },
    listing_approved: { icon: CircleCheckIcon, color: 'success' },
    listing_changes_requested: { icon: FilePenLineIcon, color: 'warning' },
    listing_rejected: { icon: CircleXIcon, color: 'error' },
    listing_expiring: { icon: ClockIcon, color: 'warning' },
    new_enquiry: { icon: MessageSquareIcon, color: 'brand' },
    low_stock: { icon: PackageMinusIcon, color: 'warning' },
    report_received: { icon: FlagIcon, color: 'error' },
    report_resolved: { icon: ShieldCheckIcon, color: 'success' },
    verification_submitted: { icon: FileTextIcon, color: 'gray' },
    verification_decided: { icon: BadgeCheckIcon, color: 'brand' },
    promotion_requested: { icon: MegaphoneIcon, color: 'gray' },
    promotion_decided: { icon: MegaphoneIcon, color: 'brand' },
  }
