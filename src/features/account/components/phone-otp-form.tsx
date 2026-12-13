import { zodResolver } from '@hookform/resolvers/zod'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { PencilIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { DEMO_OTP } from '@/config/demo'
import { formatPhone, normalizeRwandaPhone } from '@/lib/contact'
import { useT, type TFunction } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { apiErrorKey, isApiError } from '@/services/api'
import { useRequestOtp } from '@/services/queries'
import { PhoneInput } from './phone-input'

function phoneSchema(t: TFunction) {
  return z.object({
    phone: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .refine((value) => normalizeRwandaPhone(value) !== null, t('validation.phone')),
  })
}

function codeSchema(t: TFunction) {
  return z.object({ code: z.string().regex(/^\d{6}$/, t('validation.otp')) })
}

type PhoneValues = { phone: string }
type CodeValues = { code: string }

export interface PhoneOtpFormProps {
  /** label of the final button, e.g. "Verify and continue" or "Agree and continue" */
  submitLabel: string
  /** runs with the E.164 phone and the code; throw the ApiError to show it on the form */
  onVerify: (input: { phone: string; code: string }) => Promise<void>
  /** small print above the final button */
  footnote?: React.ReactNode
  /** focus the phone field on mount (sheets and the gate) */
  autoFocus?: boolean
  /** called when the step changes, so a parent can update its title */
  onStepChange?: (step: 'phone' | 'code') => void
  className?: string
}

/**
 * Phone (+250) → 6-digit one-time code. The demo code is shown under the code field. Used by the
 * first-run gate, the login sheet and /login.
 */
export function PhoneOtpForm({
  submitLabel,
  onVerify,
  footnote,
  autoFocus = false,
  onStepChange,
  className,
}: PhoneOtpFormProps) {
  const t = useT()
  const requestOtp = useRequestOtp()
  const [challenge, setChallenge] = React.useState<{ phone: string; demoCode: string } | null>(null)

  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(React.useMemo(() => phoneSchema(t), [t])),
    defaultValues: { phone: '' },
  })
  const codeForm = useForm<CodeValues>({
    resolver: zodResolver(React.useMemo(() => codeSchema(t), [t])),
    defaultValues: { code: '' },
  })

  const sendCode = async ({ phone }: PhoneValues) => {
    try {
      const result = await requestOtp.mutateAsync(phone)
      setChallenge({ phone: result.phone, demoCode: result.demoCode })
      codeForm.reset({ code: '' })
      onStepChange?.('code')
    } catch (error) {
      phoneForm.setError('phone', {
        message:
          isApiError(error) && error.code === 'validation_error'
            ? t('validation.phone')
            : t(apiErrorKey(error)),
      })
    }
  }

  const resend = async () => {
    if (!challenge) return
    try {
      await requestOtp.mutateAsync(challenge.phone)
      codeForm.reset({ code: '' })
      toast(t('account.otp.codeResent'))
    } catch (error) {
      toast.error(t(apiErrorKey(error)))
    }
  }

  const changeNumber = () => {
    setChallenge(null)
    onStepChange?.('phone')
  }

  const verify = async ({ code }: CodeValues) => {
    if (!challenge) return
    try {
      await onVerify({ phone: challenge.phone, code })
    } catch (error) {
      if (isApiError(error) && error.reason === 'invalid_code') {
        codeForm.setError('code', { message: t('validation.otpWrong', { code: DEMO_OTP }) })
      } else if (isApiError(error) && error.reason === 'suspended') {
        codeForm.setError('root', { message: t('account.login.suspended') })
      } else {
        codeForm.setError('root', { message: t(apiErrorKey(error)) })
      }
    }
  }

  if (!challenge) {
    return (
      <Form {...phoneForm}>
        <form
          noValidate
          onSubmit={phoneForm.handleSubmit(sendCode)}
          className={cn('flex flex-col gap-5', className)}
        >
          <FormField
            control={phoneForm.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.phoneLabel')}</FormLabel>
                <FormControl>
                  <PhoneInput
                    placeholder={t('auth.phonePlaceholder')}
                    autoFocus={autoFocus}
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('account.otp.phoneHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" loading={requestOtp.isPending} className="w-full">
            {t('auth.sendCode')}
          </Button>
        </form>
      </Form>
    )
  }

  const rootError = codeForm.formState.errors.root?.message

  return (
    <Form {...codeForm}>
      <form
        noValidate
        onSubmit={codeForm.handleSubmit(verify)}
        className={cn('flex flex-col gap-5', className)}
      >
        <div className="flex items-center justify-between gap-3 rounded-tile bg-surface-2 px-4 py-3">
          <p className="min-w-0 text-small text-ink-2">
            {t('auth.codeSentTo', { phone: formatPhone(challenge.phone) })}
          </p>
          <Button type="button" variant="text" size="sm" onClick={changeNumber}>
            <PencilIcon strokeWidth={1.75} aria-hidden="true" />
            {t('account.otp.changeNumber')}
          </Button>
        </div>
        <FormField
          control={codeForm.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('auth.codeLabel')}</FormLabel>
              <FormControl>
                <InputOTP
                  maxLength={6}
                  pattern={REGEXP_ONLY_DIGITS}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  {...field}
                >
                  <InputOTPGroup>
                    {Array.from({ length: 6 }, (_, index) => (
                      <InputOTPSlot key={index} index={index} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </FormControl>
              <FormDescription className="font-semibold text-gold-ink">
                {t('auth.demoCode', { code: challenge.demoCode })}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="button"
          variant="text"
          size="sm"
          onClick={resend}
          disabled={requestOtp.isPending}
          className="self-start"
        >
          {t('account.otp.resend')}
        </Button>
        {rootError ? (
          <p role="alert" className="text-small font-medium text-danger">
            {rootError}
          </p>
        ) : null}
        {footnote}
        <Button
          type="submit"
          size="lg"
          loading={codeForm.formState.isSubmitting}
          className="w-full"
        >
          {submitLabel}
        </Button>
      </form>
    </Form>
  )
}
