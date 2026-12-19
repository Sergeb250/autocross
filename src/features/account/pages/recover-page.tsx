import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeftIcon, CopyIcon, KeyRoundIcon, LifeBuoyIcon, MailCheckIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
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
import { Input } from '@/components/ui/input'
import { normalizeRwandaPhone } from '@/lib/contact'
import { useT, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey, isApiError } from '@/services/api'
import { useRecover } from '@/services/queries'
import type { RecoveryRequest } from '@/services/seller-types'
import { AuthPageShell } from '../components/page-shell'
import { LINK_HIT_AREA } from '../lib/styles'

function createSchema(t: TFunction) {
  return z.object({
    phoneOrEmail: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .refine(
        (v) =>
          v.includes('@') ? z.email().safeParse(v).success : normalizeRwandaPhone(v) !== null,
        t('account.recover.invalid'),
      ),
  })
}

type Values = { phoneOrEmail: string }

/** /recover (Untitled "forgot password" page): phone or e-mail → a support reference. */
export default function RecoverPage() {
  const t = useT()
  usePageTitle(t('account.meta.recover'))
  const recover = useRecover()
  const [result, setResult] = React.useState<RecoveryRequest | null>(null)
  const form = useForm<Values>({
    resolver: zodResolver(React.useMemo(() => createSchema(t), [t])),
    defaultValues: { phoneOrEmail: '' },
  })

  const submit = async (values: Values) => {
    try {
      setResult(await recover.mutateAsync(values))
    } catch (error) {
      form.setError('phoneOrEmail', {
        message:
          isApiError(error) && error.reason === 'invalid_contact'
            ? t('account.recover.invalid')
            : t(apiErrorKey(error)),
      })
    }
  }

  const footer = (
    <>
      <p>{t('account.recover.stuck')}</p>
      <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
        <Link to="/contact">{t('account.recover.contactSupport')}</Link>
      </Button>
    </>
  )

  const backToLogin = (
    <Button asChild variant="tertiary" size="lg" className="w-full">
      <Link to="/login">
        <ArrowLeftIcon aria-hidden="true" />
        {t('account.recover.backToLogin')}
      </Link>
    </Button>
  )

  if (result) {
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(result.reference)
        toast(t('common.copied'))
      } catch {
        toast.error(t('errors.generic'))
      }
    }
    return (
      <AuthPageShell
        icon={MailCheckIcon}
        title={t('account.recover.sentTitle')}
        description={
          result.channel === 'phone' ? t('account.recover.sentPhone') : t('account.recover.sentEmail')
        }
        footer={footer}
      >
        <div className="flex flex-col gap-6" role="status">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-4 ring-1 ring-line ring-inset">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-medium text-ink-3">{t('account.recover.reference')}</p>
              <p className="font-mono text-lg font-semibold text-ink [overflow-wrap:anywhere]">
                {result.reference}
              </p>
              <p className="text-sm text-ink-3">{t('account.recover.referenceHint')}</p>
            </div>
            <Button
              variant="secondary"
              size="icon"
              onClick={copy}
              aria-label={t('account.recover.copyReference')}
            >
              <CopyIcon aria-hidden="true" />
            </Button>
          </div>
          <p className="text-center text-sm text-ink-3">{t('account.recover.demoNote')}</p>
          <div className="flex flex-col gap-3">
            <Button asChild size="lg" className="w-full">
              <Link to="/contact">
                <LifeBuoyIcon aria-hidden="true" />
                {t('account.recover.contactSupport')}
              </Link>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => {
                setResult(null)
                form.reset({ phoneOrEmail: '' })
              }}
            >
              {t('account.recover.tryAgain')}
            </Button>
            {backToLogin}
          </div>
        </div>
      </AuthPageShell>
    )
  }

  return (
    <AuthPageShell
      icon={KeyRoundIcon}
      title={t('account.recover.title')}
      description={t('account.recover.intro')}
      footer={footer}
    >
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
          <FormField
            control={form.control}
            name="phoneOrEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.recover.field')}</FormLabel>
                <FormControl>
                  <Input inputSize="lg" autoComplete="username" {...field} />
                </FormControl>
                <FormDescription>{t('account.recover.fieldHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex flex-col gap-3">
            <Button type="submit" size="lg" loading={recover.isPending} className="w-full">
              {t('account.recover.submit')}
            </Button>
            {backToLogin}
          </div>
        </form>
      </Form>
    </AuthPageShell>
  )
}
