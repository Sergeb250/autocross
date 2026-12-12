import { z } from 'zod'
import { normalizeRwandaPhone } from '@/lib/contact'
import type { ApiResponse, ImageCredit } from '@/types'
import { call, fail, ok, parseInput, supportReference } from './api'
import { getDb } from './db'

/** Static-page data: image credits and the support contact form. */

/** GET /api/v1/credits — every credited photo, grouped by subject order (car models, then parts). */
export function imageCredits(): Promise<ApiResponse<ImageCredit[]>> {
  return call('support.imageCredits', async () => {
    const db = await getDb()
    return ok(db.imageCredits.slice().sort((a, b) => a.subject.localeCompare(b.subject)))
  })
}

export const SUPPORT_TOPICS = ['account', 'listing', 'report', 'verification', 'other'] as const
export type SupportTopic = (typeof SUPPORT_TOPICS)[number]

const messageSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(9).max(20),
  topic: z.enum(SUPPORT_TOPICS),
  message: z.string().trim().min(20).max(2000),
})

export type SupportMessageInput = z.input<typeof messageSchema>

/** POST /api/v1/support/messages — returns a support reference such as "SUP-4K7Q2M". */
export function sendMessage(
  input: SupportMessageInput,
): Promise<ApiResponse<{ reference: string }>> {
  return call('support.sendMessage', () => {
    const value = parseInput(messageSchema, input)
    if (!normalizeRwandaPhone(value.phone)) {
      throw fail.validation('Enter a Rwandan mobile number.', { reason: 'phone' })
    }
    return ok({ reference: supportReference('SUP') })
  })
}
