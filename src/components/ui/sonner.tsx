import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Toasts (sonner), light theme only. Sonner's own look is switched off (`unstyled`) so every
 * part is drawn with the tokens: white panel, hairline border, radius 16, float shadow, 15/22
 * ink title and 13/18 ink-2 description. Icons carry the meaning: success in success green,
 * error in danger, warning in warning, info and loading in gold-ink. Action buttons are small
 * white pills with a gold border; cancel is a hairline pill. Labels come from the dictionaries.
 * The focus ring override lives in src/index.css because sonner injects unlayered styles.
 */
const toastClassNames = {
  toast: cn(
    'group/toast flex w-(--width) items-center gap-3 rounded-tile border border-line bg-surface p-4 font-sans text-body text-ink shadow-float',
    'has-data-description:items-start',
    // toasts stacked behind the front one keep only their frame
    'data-[expanded=false]:data-[front=false]:*:opacity-0',
  ),
  // relative: sonner centres its loading spinner (.sonner-loader) inside this box
  icon: 'relative flex size-5 shrink-0 items-center justify-center group-has-data-description/toast:mt-px [&_svg]:size-5',
  content: 'flex min-w-0 flex-1 flex-col gap-0.5',
  title: 'font-semibold text-ink',
  description: 'text-small text-ink-2',
  actionButton: cn(
    'relative inline-flex h-9 shrink-0 cursor-pointer items-center self-center rounded-full border border-gold bg-surface px-4 text-small font-semibold whitespace-nowrap text-gold-ink shadow-card',
    'transition-colors duration-200 ease-out after:absolute after:-inset-1 hover:bg-gold-soft active:bg-gold-press',
  ),
  cancelButton: cn(
    'relative inline-flex h-9 shrink-0 cursor-pointer items-center self-center rounded-full border border-line bg-surface px-4 text-small font-semibold whitespace-nowrap text-ink',
    'transition-colors duration-200 ease-out after:absolute after:-inset-1 hover:border-gold active:bg-gold-soft',
  ),
  closeButton: cn(
    'relative order-last -my-1 -mr-1 flex size-8 shrink-0 cursor-pointer items-center justify-center self-start rounded-full text-muted',
    'transition-colors duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-surface-2 hover:text-ink active:bg-gold-soft',
  ),
}

const Toaster = ({ toastOptions, ...props }: ToasterProps) => {
  const t = useT()
  return (
    <Sonner
      theme="light"
      className="toaster group"
      customAriaLabel={t('nav.notifications')}
      icons={{
        success: <CircleCheckIcon strokeWidth={1.75} className="text-success" />,
        info: <InfoIcon strokeWidth={1.75} className="text-gold-ink" />,
        warning: <TriangleAlertIcon strokeWidth={1.75} className="text-warning" />,
        error: <CircleXIcon strokeWidth={1.75} className="text-danger" />,
        loading: <LoaderCircleIcon strokeWidth={1.75} className="animate-spin text-gold-ink" />,
        close: <XIcon strokeWidth={1.75} className="size-4" />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: t('common.close'),
        ...toastOptions,
        classNames: { ...toastClassNames, ...toastOptions?.classNames },
      }}
      {...props}
    />
  )
}

export { Toaster }
