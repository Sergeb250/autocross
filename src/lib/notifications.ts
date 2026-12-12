import type { TFunction, TKey } from '@/lib/i18n'
import {
  REPORT_REASONS,
  type EnquiryChannel,
  type Notification,
  type PromotionStatus,
  type VerificationCaseStatus,
} from '@/types'

/**
 * Notification text. Notifications are stored as a type plus a payload; the text comes from the
 * dictionary key `notifications.<type>` with the payload interpolated. Payload values that are
 * enum codes are stored raw and translated here:
 * - new_enquiry: `channel` (call | whatsapp | show_contacts) → enums.enquiryChannel.*
 * - report_received: `reason` (a ReportReason) → enums.reportReason.*
 * - verification_decided: `status` (a VerificationCaseStatus) → enums.verificationCaseStatus.*
 * - promotion_decided: `status` (a PromotionStatus) → enums.promotionStatus.*
 * Every other value (titles, names, free-text reasons, counts) is inserted as stored.
 */

const ENQUIRY_CHANNELS: readonly EnquiryChannel[] = ['call', 'whatsapp', 'show_contacts']
const VERIFICATION_STATUSES: readonly VerificationCaseStatus[] = [
  'pending',
  'approved',
  'rejected',
  'more_info',
]
const PROMOTION_STATUSES: readonly PromotionStatus[] = ['requested', 'active', 'ended', 'declined']

function isOneOf<T extends string>(value: unknown, list: readonly T[]): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value)
}

/** The payload with enum codes replaced by their translated labels. */
export function notificationVars(
  t: TFunction,
  notification: Pick<Notification, 'type' | 'payload'>,
): Record<string, string | number> {
  const vars: Record<string, string | number> = { ...notification.payload }
  const { channel, reason, status } = notification.payload
  switch (notification.type) {
    case 'new_enquiry':
      if (isOneOf(channel, ENQUIRY_CHANNELS)) vars.channel = t(`enums.enquiryChannel.${channel}`)
      break
    case 'report_received':
      if (isOneOf(reason, REPORT_REASONS)) vars.reason = t(`enums.reportReason.${reason}`)
      break
    case 'verification_decided':
      if (isOneOf(status, VERIFICATION_STATUSES)) {
        vars.status = t(`enums.verificationCaseStatus.${status}`)
      }
      break
    case 'promotion_decided':
      if (isOneOf(status, PROMOTION_STATUSES)) vars.status = t(`enums.promotionStatus.${status}`)
      break
    default:
      break
  }
  return vars
}

/** "New WhatsApp enquiry on Toyota RAV4 2019", in the interface language. */
export function notificationText(
  t: TFunction,
  notification: Pick<Notification, 'type' | 'payload'>,
): string {
  const key: TKey = `notifications.${notification.type}`
  return t(key, notificationVars(t, notification))
}
