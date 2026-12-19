import { ChevronLeftIcon } from 'lucide-react'
import type * as React from 'react'
import { useLocation, useNavigate } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface MobileHeaderProps {
  title?: React.ReactNode
  /**
   * Back circle on the left (default true). It goes back in history when the visitor came from
   * inside the app, otherwise to `backTo`.
   */
  back?: boolean
  /** where back goes on a fresh visit (default "/") */
  backTo?: string
  /** IconCircles on the right (share, heart…) */
  actions?: React.ReactNode
  /** title element; h1 by default because the desktop PageHeader is hidden on phones */
  titleAs?: 'h1' | 'p'
  /** stick to the top on scroll with a solid white background (glass is reserved for the bottom nav) */
  sticky?: boolean
  className?: string
}

/** Phone header (below 768px): back IconCircle, centred title, actions. */
function MobileHeader({
  title,
  back = true,
  backTo = '/',
  actions,
  titleAs: Title = 'h1',
  sticky = false,
  className,
}: MobileHeaderProps) {
  const t = useT()
  const navigate = useNavigate()
  const location = useLocation()

  const goBack = () => {
    // "default" is the key of the first entry React Router saw: nothing in-app to go back to
    if (location.key !== 'default') navigate(-1)
    else navigate(backTo)
  }

  return (
    <header
      data-slot="mobile-header"
      className={cn(
        'container-app grid h-16 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-3 md:hidden',
        sticky && 'sticky top-0 z-30 bg-canvas',
        className,
      )}
    >
      <div className="flex justify-start">
        {back ? (
          <IconCircle label={t('common.back')} onClick={goBack}>
            <ChevronLeftIcon strokeWidth={1.75} />
          </IconCircle>
        ) : null}
      </div>
      {title ? (
        <Title
          className={cn(
            'flex min-w-0 justify-center text-center text-lg font-semibold text-ink',
            // plain text truncates; elements (a wordmark link) keep their focus ring unclipped
            typeof title === 'string' && 'block truncate',
          )}
        >
          {title}
        </Title>
      ) : (
        <span />
      )}
      <div className="flex items-center justify-end gap-2">{actions}</div>
    </header>
  )
}

export { MobileHeader, type MobileHeaderProps }
