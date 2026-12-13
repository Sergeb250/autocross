import type { ReactNode } from 'react'
import { useT } from '@/lib/i18n'

/** id of the element that wraps the routed page in every layout; the skip link jumps there. */
const CONTENT_ID = 'content'

/** "Skip to content": hidden until focused, then a white pill in the top-left corner. */
function SkipLink() {
  const t = useT()
  return (
    <a
      href={`#${CONTENT_ID}`}
      className="fixed top-3 left-3 z-[70] -translate-y-[calc(100%+3rem)] rounded-full border border-gold bg-surface px-5 py-3 text-body font-semibold text-gold-ink transition-transform duration-200 ease-out focus-visible:translate-y-0 focus-visible:shadow-float"
    >
      {t('nav.skipToContent')}
    </a>
  )
}

/**
 * Wraps the routed page. Pages render their own <main id="main"> inside it (Home already does),
 * so the layout never nests two main landmarks. Not focusable: following the skip link moves the
 * keyboard starting point here without drawing a ring around the whole page.
 */
function PageContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div id={CONTENT_ID} className={className}>
      {children}
    </div>
  )
}

export { SkipLink, PageContent }
