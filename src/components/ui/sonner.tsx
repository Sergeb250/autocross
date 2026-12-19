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
    'group/toast flex w-(--width) items-center gap-3 rounded-card border border-line bg-surface p-4 font-sans text-sm text-ink shadow-lg',
    'has-data-description:items-start',
    // toasts stacked behind the front one keep only their frame
    'data-[expanded=false]:data-[front=false]:*:opacity-0',
  ),
  // relative: sonner centres its loading spinner (.sonner-loader) inside this box
  icon: 'relative flex size-5 shrink-0 items-center justify-center group-has-data-description/toast:mt-px [&_svg]:size-5',
  content: 'flex min-w-0 flex-1 flex-col gap-0.5',
  title: 'font-semibold text-ink',
  description: 'text-sm text-ink-3',
  actionButton: cn(
    'relative inline-flex h-9 shrink-0 cursor-pointer items-center self-center rounded-btn bg-solid px-3 text-sm font-semibold whitespace-nowrap text-white shadow-xs-skeuomorphic',
    'transition-colors duration-100 ease-linear after:absolute after:-inset-1 hover:bg-solid-hover',
  ),
  cancelButton: cn(
    'relative inline-flex h-9 shrink-0 cursor-pointer items-center self-center rounded-btn bg-surface px-3 text-sm font-semibold whitespace-nowrap text-ink-2 shadow-xs-skeuomorphic ring-1 ring-line-strong ring-inset',
    'transition-colors duration-100 ease-linear after:absolute after:-inset-1 hover:bg-surface-2',
  ),
  closeButton: cn(
    'relative order-last -my-1 -mr-1 flex size-8 shrink-0 cursor-pointer items-center justify-center self-start rounded-btn text-gray-400',
    'transition-colors duration-100 ease-linear after:absolute after:-inset-1.5 hover:bg-surface-2 hover:text-gray-500',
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
        success: <CircleCheckIcon strokeWidth={2} className="text-success-600" />,
        info: <InfoIcon strokeWidth={2} className="text-gold-600" />,
        warning: <TriangleAlertIcon strokeWidth={2} className="text-warning-600" />,
        error: <CircleXIcon strokeWidth={2} className="text-danger-600" />,
        loading: <LoaderCircleIcon strokeWidth={2} className="animate-spin text-ink-3" />,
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
