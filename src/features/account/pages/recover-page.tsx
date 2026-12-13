import { zodResolver } from '@hookform/resolvers/zod'
import { LifeBuoyIcon, MailCheckIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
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
import { apiErrorKey, isApiError } from '@/services/api'
import { useRecover } from '@/services/queries'
import type { RecoveryRequest } from '@/services/seller-types'
import { AuthPageShell } from '../components/page-shell'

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

const linkClass = 'font-bold text-gold-ink underline decoration-gold underline-offset-4'

/** /recover: phone or e-mail → a support reference, with a link to /contact. */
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
      <Link to="/contact" className={linkClass}>
        {t('account.recover.contactSupport')}
      </Link>
    </>
  )

  if (result) {
    return (
      <AuthPageShell title={t('account.recover.sentTitle')} footer={footer}>
        <div className="flex flex-col gap-5" role="status">
          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-full bg-gold-soft text-gold-ink"
          >
            <MailCheckIcon strokeWidth={1.75} className="size-6" />
          </span>
          <p className="text-body text-ink-2">
            {result.channel === 'phone'
              ? t('account.recover.sentPhone')
              : t('account.recover.sentEmail')}
          </p>
          <div className="rounded-tile bg-surface-2 p-4">
            <p className="text-badge tracking-badge text-muted uppercase">
              {t('account.recover.reference')}
            </p>
            <p className="mt-1 font-mono text-h3 text-ink">{result.reference}</p>
            <p className="mt-1 text-small text-ink-2">{t('account.recover.referenceHint')}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild className="flex-1">
              <Link to="/login">{t('account.recover.backToLogin')}</Link>
            </Button>
            <Button asChild variant="secondary" className="flex-1">
              <Link to="/contact">
                <LifeBuoyIcon strokeWidth={1.75} aria-hidden="true" />
                {t('account.recover.contactSupport')}
              </Link>
            </Button>
          </div>
          <Button
            variant="text"
            size="sm"
            className="self-center"
            onClick={() => {
              setResult(null)
              form.reset({ phoneOrEmail: '' })
            }}
          >
            {t('account.recover.tryAgain')}
          </Button>
        </div>
      </AuthPageShell>
    )
  }

  return (
    <AuthPageShell
      title={t('account.recover.title')}
      intro={t('account.recover.intro')}
      footer={footer}
    >
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-5">
          <FormField
            control={form.control}
            name="phoneOrEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.recover.field')}</FormLabel>
                <FormControl>
                  <Input autoComplete="username" {...field} />
                </FormControl>
                <FormDescription>{t('account.recover.fieldHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" loading={recover.isPending} className="w-full">
            {t('account.recover.submit')}
          </Button>
          <Button asChild variant="text" size="sm" className="self-center">
            <Link to="/login">{t('account.recover.backToLogin')}</Link>
          </Button>
        </form>
      </Form>
    </AuthPageShell>
  )
}
