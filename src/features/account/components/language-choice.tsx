import { CheckIcon } from 'lucide-react'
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
  disabled?: boolean
  className?: string
}

/**
 * EN/RW as two large radio cards (first-run gate, /register, /account). Each option names the
 * language in its own language. Selected: gold-soft fill, gold border, check.
 */
export function LanguageChoice({
  value,
  onValueChange,
  label,
  labelledBy,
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
      className={cn('grid gap-3 sm:grid-cols-2', className)}
    >
      {LOCALES.map((code) => {
        const selected = code === value
        return (
          <RadioGroupPrimitive.Item
            key={code}
            value={code}
            lang={code}
            className={cn(
              'group/lang relative flex min-h-18 items-center gap-4 rounded-tile border bg-surface px-4 py-3 text-left',
              'transition-[background-color,border-color] duration-200 ease-out',
              'hover:border-gold active:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-60',
              selected ? 'border-gold bg-gold-soft' : 'border-line',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-full border text-small font-bold',
                selected
                  ? 'border-gold bg-surface text-gold-ink'
                  : 'border-line bg-surface-2 text-ink-2',
              )}
            >
              {t(`common.languageShort.${code}`)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-body font-bold text-ink">
                {t(`account.languages.${code}.name`)}
              </span>
              <span className="text-small text-ink-2">{t(`account.languages.${code}.hint`)}</span>
            </span>
            <RadioGroupPrimitive.Indicator className="flex size-6 shrink-0 items-center justify-center rounded-full border border-gold bg-surface text-gold-ink">
              <CheckIcon strokeWidth={2} className="size-3.5" aria-hidden="true" />
            </RadioGroupPrimitive.Indicator>
          </RadioGroupPrimitive.Item>
        )
      })}
    </RadioGroupPrimitive.Root>
  )
}
