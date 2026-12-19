import { OTPInput, OTPInputContext } from 'input-otp'
import { MinusIcon } from 'lucide-react'
import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * One-time code: separate 48px slots in the field look. The active slot shows the gold focus
 * ring; an invalid code (aria-invalid on InputOTP) tints every slot danger.
 */
function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        'group/otp flex items-center gap-2 has-disabled:opacity-60',
        containerClassName,
      )}
      className={cn('disabled:cursor-not-allowed', className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn('flex items-center gap-2', className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-filled={char ? true : undefined}
      className={cn(
        'relative flex h-14 w-11 items-center justify-center rounded-lg border border-line-strong bg-surface shadow-xs xs:w-12 sm:h-16 sm:w-14',
        'text-display-xs font-medium text-ink tabular-nums transition-[border-color,box-shadow] duration-100 ease-linear sm:text-display-md',
        'group-hover/otp:border-gray-400',
        'data-[active=true]:z-10 data-[active=true]:border-focus-ring data-[active=true]:ring-1 data-[active=true]:ring-focus-ring',
        'group-has-[[aria-invalid=true]]/otp:border-danger-300',
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-6 w-px animate-caret-blink bg-ink" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-otp-separator"
      role="separator"
      className={cn('flex items-center text-muted', className)}
      {...props}
    >
      <MinusIcon strokeWidth={1.75} aria-hidden="true" className="size-4" />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
