import type * as React from 'react'
import { fieldClassName } from '@/components/ui/input'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Rwandan mobile number field: a fixed "+250" prefix and the national number. Props (id,
 * aria-*) go to the <input>, so it works inside FormControl.
 */
export function PhoneInput({ className, ...props }: React.ComponentProps<'input'>) {
  const t = useT()
  return (
    <div
      className={cn(
        fieldClassName,
        'flex h-12 items-center gap-3 px-4 has-[input:focus-visible]:border-gold has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-gold',
        'has-[input[aria-invalid=true]]:border-danger has-[input[aria-invalid=true]]:bg-danger-soft',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="border-r border-line pr-3 font-bold text-ink-2 tabular-nums"
      >
        {t('account.otp.countryCode')}
      </span>
      <input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        className="h-full min-w-0 flex-1 bg-transparent text-body text-ink tabular-nums outline-none placeholder:text-muted"
        {...props}
      />
    </div>
  )
}
