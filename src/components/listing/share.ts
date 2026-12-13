import { toast } from 'sonner'
import type { TFunction } from '@/lib/i18n'

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed'

/** "/cars/toyota-rav4-2019-ax-1042" → absolute URL on this origin. */
export function absoluteUrl(path: string): string {
  return new URL(path, window.location.origin).href
}

/**
 * Shares a link with the system share sheet (navigator.share) when there is one, otherwise copies
 * it and shows "Link copied". Cancelling the share sheet is not an error.
 */
export async function shareLink(
  t: TFunction,
  input: { url: string; title: string },
): Promise<ShareOutcome> {
  const data = {
    url: input.url,
    title: input.title,
    text: t('listing.share.text', { title: input.title }),
  }
  if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // fall through to copying
    }
  }
  try {
    await navigator.clipboard.writeText(input.url)
    toast.success(t('common.linkCopied'))
    return 'copied'
  } catch {
    toast.error(t('listing.share.failed'))
    return 'failed'
  }
}
