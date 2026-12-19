import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Locale } from '@/types'

const LOCALES: Locale[] = ['en', 'rw']

interface LanguageChoiceProps {
  value: Locale
  onValueChange: (locale: Locale) => void
  /** accessible name of the group */
  label: string
  /** id of a visible label, used instead of aria-label */
  labelledBy?: string
  /** side by side from 640px (forms) instead of stacked (first-run gate) */
  columns?: 1 | 2
  disabled?: boolean
  className?: string
}

/**
 * EN/RW as Untitled radio cards (first-run gate, /register, preferences, profile). Each option
 * names the language in its own language. Selected: a 2px champagne ring and a black radio.
 */
export function LanguageChoice({
  value,
  onValueChange,
  label,
  labelledBy,
  columns = 1,
  disabled,
  className,
}: LanguageChoiceProps) {
  const t = useT()
  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={(next) => onValueChange(next as Locale)}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      disabled={disabled}
      className={cn('grid min-w-0 gap-3', columns === 2 && 'sm:grid-cols-2', className)}
    >
      {LOCALES.map((code) => (
        <RadioGroupPrimitive.Item
          key={code}
          value={code}
          lang={code}
          className={cn(
            'group/lang relative flex min-h-16 w-full min-w-0 cursor-pointer items-center gap-3 rounded-xl bg-surface p-3.5 text-left ring-1 ring-line ring-inset',
            'transition-[box-shadow,background-color] duration-100 ease-linear hover:bg-surface-2',
            'data-[state=checked]:ring-2 data-[state=checked]:ring-gold-500 data-[state=checked]:hover:bg-surface',
            'disabled:cursor-not-allowed disabled:opacity-60',
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-sm font-semibold text-ink-2 shadow-xs-skeuomorphic ring-1 ring-line-strong ring-inset"
          >
            {t(`common.languageShort.${code}`)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-semibold text-ink">
              {t(`account.languages.${code}.name`)}
            </span>
            <span className="text-sm text-ink-3">{t(`account.languages.${code}.hint`)}</span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line-strong ring-inset group-data-[state=checked]/lang:bg-solid group-data-[state=checked]/lang:ring-solid"
          >
            <span className="size-2 rounded-full bg-surface opacity-0 group-data-[state=checked]/lang:opacity-100" />
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  )
}
