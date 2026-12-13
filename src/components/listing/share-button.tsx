import { Share2Icon } from 'lucide-react'
import * as React from 'react'
import { IconCircle } from '@/components/brand/icon-circle'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { absoluteUrl, shareLink } from './share'
import { PhotoIconButton } from './photo-icon-button'

interface ShareButtonProps {
  /** listing title, used in the share text */
  title: string
  /** path or URL to share; defaults to the current page */
  url?: string
  /** circle: 44px IconCircle · square: on photos · button: secondary pill with a label */
  variant?: 'circle' | 'square' | 'button'
  className?: string
}

/** ShareButton: navigator.share when available, otherwise copies the link with a toast. */
function ShareButton({ title, url, variant = 'circle', className }: ShareButtonProps) {
  const t = useT()
  const [busy, setBusy] = React.useState(false)

  const onClick = async (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setBusy(true)
    try {
      await shareLink(t, {
        title,
        url: absoluteUrl(url ?? window.location.pathname + window.location.search),
      })
    } finally {
      setBusy(false)
    }
  }

  const icon = <Share2Icon aria-hidden="true" strokeWidth={1.75} />
  if (variant === 'button') {
    return (
      <Button variant="secondary" loading={busy} onClick={onClick} className={className}>
        {icon}
        {t('common.share')}
      </Button>
    )
  }
  if (variant === 'square') {
    return (
      <PhotoIconButton
        label={t('common.share')}
        disabled={busy}
        onClick={onClick}
        className={className}
      >
        {icon}
      </PhotoIconButton>
    )
  }
  return (
    <IconCircle label={t('common.share')} disabled={busy} onClick={onClick} className={className}>
      {icon}
    </IconCircle>
  )
}

export { ShareButton, type ShareButtonProps }
