import type * as React from 'react'
import { cn } from '@/lib/utils'
import { SectionHeader } from './section-header'

interface FormSectionProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** buttons on the right of the header (e.g. Cancel / Save) */
  actions?: React.ReactNode
  children: React.ReactNode
  /** buttons under the rows, right-aligned */
  footer?: React.ReactNode
  id?: string
  className?: string
}

/**
 * Settings section (Untitled UI settings page): header with a divider, then label | field rows
 * separated by rules, then an optional footer with the save buttons.
 */
function FormSection({
  title,
  description,
  actions,
  children,
  footer,
  id,
  className,
}: FormSectionProps) {
  return (
    <section aria-labelledby={id} className={cn('flex min-w-0 flex-col gap-5', className)}>
      <SectionHeader id={id} title={title} description={description} actions={actions} divider />
      <div className="flex flex-col divide-y divide-line">{children}</div>
      {footer ? (
        <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:justify-end">
          {footer}
        </div>
      ) : null}
    </section>
  )
}

interface FormRowProps {
  label: React.ReactNode
  hint?: React.ReactNode
  /** id of the control, so the label is clickable */
  htmlFor?: string
  required?: boolean
  children: React.ReactNode
  className?: string
}

/** One settings row: label and hint on the left (312px from 768px), the control on the right. */
function FormRow({ label, hint, htmlFor, required = false, children, className }: FormRowProps) {
  const Label = htmlFor ? 'label' : 'p'
  return (
    <div
      className={cn(
        'grid min-w-0 gap-x-8 gap-y-1.5 py-5 first:pt-0 md:grid-cols-[minmax(0,var(--settings-label))_minmax(0,1fr)] lg:grid-cols-[minmax(0,var(--settings-label))_minmax(0,32rem)]',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col">
        <Label htmlFor={htmlFor} className="text-sm font-semibold text-ink-2">
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-gold-ink">
              *
            </span>
          ) : null}
        </Label>
        {hint ? <p className="text-sm text-ink-3">{hint}</p> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export { FormRow, FormSection, type FormRowProps, type FormSectionProps }
