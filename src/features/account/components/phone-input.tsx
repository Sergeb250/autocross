import type * as React from 'react'
import { fieldClassName } from '@/components/ui/input'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Rwandan mobile number field (Untitled input with leading text): a fixed "+250" and the
 * national number, 44px tall. Props (id, aria-*, ref) go to the <input>, so it works inside
 * FormControl.
 */
export function PhoneInput({ className, ...props }: React.ComponentProps<'input'>) {
  const t = useT()
  return (
    <div
      className={cn(
        fieldClassName,
        'flex h-11 items-stretch overflow-hidden',
        'has-[input:focus-visible]:border-focus-ring has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-focus-ring',
        'has-[input[aria-invalid=true]]:border-danger-300 has-[input[aria-invalid=true]]:has-[input:focus-visible]:border-danger-500 has-[input[aria-invalid=true]]:has-[input:focus-visible]:ring-danger-500',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex shrink-0 items-center border-r border-line-strong pr-3 pl-3.5 text-ink-3 tabular-nums"
      >
        {t('account.otp.countryCode')}
      </span>
      <input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        className="min-w-0 flex-1 bg-transparent px-3 text-md text-ink tabular-nums outline-none placeholder:text-muted"
        {...props}
      />
    </div>
  )
}
