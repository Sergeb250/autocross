import { CheckIcon, CopyIcon } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface OemNumberProps {
  /** never translated, shown as written: "04465-42180" */
  number: string
  /** prefix with a small "OEM" label (default true) */
  label?: boolean
  className?: string
}

/** OemNumber: a part number in monospace with a copy button (toast on copy). */
function OemNumber({ number, label = true, className }: OemNumberProps) {
  const t = useT()
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(number)
      setCopied(true)
      toast.success(t('listing.part.numberCopied', { number }))
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error(t('listing.part.copyFailed'))
    }
  }

  return (
    <span
      data-slot="oem-number"
      className={cn('inline-flex max-w-full min-w-0 items-center gap-1.5', className)}
    >
      {label ? (
        <span className="shrink-0 text-xs font-medium text-ink-3">{t('listing.part.oem')}</span>
      ) : null}
      <span className="truncate font-mono text-sm text-ink">{number}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={t('listing.part.copyNumber', { number })}
        className={cn(
          'relative inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-400',
          'transition-colors duration-100 ease-linear after:absolute after:-inset-2',
          'hover:bg-surface-2 hover:text-gray-500 active:bg-surface-3',
          copied && 'text-success-600 hover:text-success-600',
        )}
      >
        {copied ? (
          <CheckIcon aria-hidden="true" strokeWidth={2} className="size-4" />
        ) : (
          <CopyIcon aria-hidden="true" strokeWidth={1.75} className="size-4" />
        )}
      </button>
    </span>
  )
}

export { OemNumber, type OemNumberProps }
