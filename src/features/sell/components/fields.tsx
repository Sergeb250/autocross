import type * as React from 'react'
import { useId } from 'react'
import { Lock } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** Small controlled form fields for the sell wizards (labels, hints and inline errors). */

export type Errors = Record<string, string | undefined>

interface FieldShellProps {
  label: string
  hint?: string
  error?: string | undefined
  optional?: boolean
  private?: boolean
  className?: string
  children: (id: string, describedBy: string | undefined) => React.ReactNode
}

export function FieldShell({
  label,
  hint,
  error,
  optional,
  private: isPrivate,
  className,
  children,
}: FieldShellProps) {
  const t = useT()
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Label
          htmlFor={id}
          className={cn('text-small font-semibold', error ? 'text-danger' : 'text-ink')}
        >
          {label}
        </Label>
        {optional ? (
          <span className="text-small text-muted">{t('sell.wizard.optional')}</span>
        ) : null}
        {isPrivate ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-gold bg-gold-soft px-2 py-0.5 text-badge text-gold-ink uppercase">
            <Lock aria-hidden className="size-3" strokeWidth={2} />
            {t('sell.wizard.private')}
          </span>
        ) : null}
      </div>
      {children(id, describedBy)}
      {hint ? (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-small font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}

type Base = Omit<FieldShellProps, 'children'>

export function TextField({
  value,
  onChange,
  placeholder,
  inputMode,
  mono,
  ...shell
}: Base & {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  mono?: boolean
}) {
  return (
    <FieldShell {...shell}>
      {(id, describedBy) => (
        <Input
          id={id}
          value={value}
          placeholder={placeholder}
          inputMode={inputMode}
          aria-invalid={shell.error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(mono && 'font-mono')}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </FieldShell>
  )
}

/** Integer input; empty string means "not set". */
export function NumberField({
  value,
  onChange,
  placeholder,
  ...shell
}: Base & {
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
}) {
  return (
    <FieldShell {...shell}>
      {(id, describedBy) => (
        <Input
          id={id}
          inputMode="numeric"
          value={value === null ? '' : String(value)}
          placeholder={placeholder}
          aria-invalid={shell.error ? true : undefined}
          aria-describedby={describedBy}
          className="tabular-nums"
          onChange={(e) => {
            const digits = e.target.value.replace(/[^\d]/g, '')
            onChange(digits === '' ? null : Number(digits))
          }}
        />
      )}
    </FieldShell>
  )
}

export function TextAreaField({
  value,
  onChange,
  placeholder,
  rows = 4,
  ...shell
}: Base & {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <FieldShell {...shell}>
      {(id, describedBy) => (
        <Textarea
          id={id}
          rows={rows}
          value={value}
          placeholder={placeholder}
          aria-invalid={shell.error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </FieldShell>
  )
}

export interface Option {
  value: string
  label: string
}

export function SelectField({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  ...shell
}: Base & {
  value: string
  onChange: (value: string) => void
  options: readonly Option[]
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <FieldShell {...shell}>
      {(id, describedBy) => (
        <Select value={value || undefined} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger
            id={id}
            className="w-full [&>[data-slot=select-value]]:block [&>[data-slot=select-value]]:truncate"
            aria-invalid={shell.error ? true : undefined}
            aria-describedby={describedBy}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent className="max-w-(--radix-select-content-available-width)">
            {options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FieldShell>
  )
}

export function SwitchRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 rounded-tile border border-line bg-surface px-4 py-3">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-body font-semibold text-ink">
          {label}
        </Label>
        {hint ? <p className="text-small text-muted">{hint}</p> : null}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

/** Pill choices for short enums (condition, currency). */
export function ChoicePills({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly Option[]
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-small font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={cn(
                'h-11 rounded-full border px-5 text-body transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
                active
                  ? 'border-gold bg-gold-soft font-bold text-gold-ink'
                  : 'border-line bg-surface text-ink-2 hover:border-gold',
              )}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Two-column responsive grid for fields. */
export function FieldGrid({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={cn('grid grid-cols-1 gap-5 md:grid-cols-2', className)}>{children}</div>
}
