import type { LucideIcon } from 'lucide-react'
import { useId, useState, type ReactElement, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { FeaturedIcon, type FeaturedIconColor } from './featured-icon'

interface ReasonOptions {
  /** default true when `reason` is given */
  required?: boolean
  /** default 5 */
  minLength?: number
  label?: string
  placeholder?: string
  /** quick picks that fill the field */
  presets?: readonly string[]
}

interface ConfirmDialogProps {
  /** the button that opens the dialog (rendered with asChild); omit when controlled */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title: string
  description?: ReactNode
  icon?: LucideIcon
  /** featured icon colour, default gray (error for destructive actions) */
  tone?: FeaturedIconColor
  confirmLabel: string
  /** primary (black) or destructive-solid (red) */
  confirmVariant?: 'primary' | 'destructive-solid'
  /** ask for a reason, recorded with the action (audited decisions) */
  reason?: ReasonOptions | boolean
  /** extra fields between the description and the reason */
  children?: ReactNode
  onConfirm: (input: { reason: string }) => unknown | Promise<unknown>
}

/**
 * Confirmation modal (Untitled UI modal with a featured icon). Sensitive actions ask for a reason
 * that is validated here and passed to `onConfirm`; the services record it in the audit log.
 * Failures stay in the dialog with a readable message.
 */
function ConfirmDialog({
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  description,
  icon,
  tone = 'gray',
  confirmLabel,
  confirmVariant = 'primary',
  reason,
  children,
  onConfirm,
}: ConfirmDialogProps) {
  const t = useT()
  const id = useId()
  const [ownOpen, setOwnOpen] = useState(false)
  const open = controlledOpen ?? ownOpen
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const options: ReasonOptions | null = reason ? (reason === true ? {} : reason) : null
  const min = options?.minLength ?? 5
  const required = options ? (options.required ?? true) : false

  const setOpen = (next: boolean) => {
    if (busy) return
    if (!next) {
      setText('')
      setError('')
    }
    if (onOpenChange) onOpenChange(next)
    else setOwnOpen(next)
  }

  const submit = async () => {
    if (required && text.trim().length < min) {
      setError(t('ui.confirm.reasonRequired', { min }))
      return
    }
    setBusy(true)
    setError('')
    try {
      await onConfirm({ reason: text.trim() })
      setBusy(false)
      setText('')
      if (onOpenChange) onOpenChange(false)
      else setOwnOpen(false)
    } catch (err) {
      setBusy(false)
      setError(t(apiErrorKey(err)))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="max-w-md">
        <DialogHeader>
          {icon ? <FeaturedIcon icon={icon} color={tone} size="lg" className="mb-3" /> : null}
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          {children}
          {options ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-reason`} className="text-sm font-medium text-ink-2">
                {options.label ?? t('ui.confirm.reason')}
                {required ? <span className="ml-0.5 text-gold-ink">*</span> : null}
              </label>
              {options.presets?.length ? (
                <div className="flex flex-wrap gap-2">
                  {options.presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setText(preset)}
                      className="cursor-pointer rounded-full bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 ring-1 ring-gray-200 ring-inset hover:bg-gray-100"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              ) : null}
              <Textarea
                id={`${id}-reason`}
                name="reason"
                required={required}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={options.placeholder}
                maxLength={500}
                aria-invalid={error && required && text.trim().length < min ? true : undefined}
                aria-describedby={`${id}-hint`}
                className="min-h-24"
              />
              <p id={`${id}-hint`} className="text-sm text-ink-3">
                {t('ui.confirm.reasonHint')}
              </p>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              {t('ui.confirm.cancel')}
            </Button>
            <Button type="submit" variant={confirmVariant} loading={busy}>
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export { ConfirmDialog, type ConfirmDialogProps }
