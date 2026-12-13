import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import { useI18n, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey, isApiError } from '@/services/api'
import { useRegister } from '@/services/queries'
import type { Locale } from '@/types'
import { LanguageChoice } from '../components/language-choice'
import { AuthPageShell } from '../components/page-shell'
import { PhoneInput } from '../components/phone-input'
import { safeNextPath } from '../lib/next-path'

function createSchema(t: TFunction) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, t('validation.minLength', { count: 2 }))
        .max(80, t('validation.maxLength', { count: 80 })),
      phone: z
        .string()
        .trim()
        .refine((v) => v === '' || normalizeRwandaPhone(v) !== null, t('validation.phone')),
      email: z
        .string()
        .trim()
        .refine((v) => v === '' || z.email().safeParse(v).success, t('validation.email')),
      preferredLanguage: z.enum(['en', 'rw']),
      consent: z.boolean().refine((v) => v, t('account.register.consentRequired')),
    })
    .refine((v) => v.phone !== '' || v.email !== '', {
      message: t('account.register.contactRequired'),
      path: ['phone'],
    })
}

type Values = {
  name: string
  phone: string
  email: string
  preferredLanguage: Locale
  consent: boolean
}

const linkClass = 'font-bold text-gold-ink underline decoration-gold underline-offset-4'

/** /register: display name, phone or e-mail, preferred language, consent to Terms and Privacy. */
export default function RegisterPage() {
  const { t, locale, setLocale } = useI18n()
  usePageTitle(t('account.meta.register'))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const next = safeNextPath(nextParam)
  const register = useRegister()
  const schema = React.useMemo(() => createSchema(t), [t])
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', email: '', preferredLanguage: locale, consent: false },
  })

  const submit = async (values: Values) => {
    try {
      const session = await register.mutateAsync({
        name: values.name,
        phone: values.phone || null,
        email: values.email || null,
        preferredLanguage: values.preferredLanguage,
        consent: true,
      })
      setLocale(values.preferredLanguage)
      toast(t('account.register.created', { name: session.current?.user.name ?? values.name }))
      navigate(next, { replace: true })
    } catch (error) {
      if (isApiError(error) && error.reason === 'phone_taken') {
        form.setError('phone', { message: t('account.register.phoneTaken') })
      } else if (isApiError(error) && error.reason === 'email_taken') {
        form.setError('email', { message: t('account.register.emailTaken') })
      } else {
        form.setError('root', { message: t(apiErrorKey(error)) })
      }
    }
  }

  const rootError = form.formState.errors.root?.message
  const nextQuery = nextParam ? `?next=${encodeURIComponent(next)}` : ''

  return (
    <AuthPageShell
      title={t('account.register.title')}
      intro={t('account.register.intro')}
      footer={
        <p>
          {t('account.register.haveAccount')}{' '}
          <Link to={`/login${nextQuery}`} className={linkClass}>
            {t('nav.login')}
          </Link>
        </p>
      }
    >
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.register.name')}</FormLabel>
                <FormControl>
                  <Input autoComplete="name" {...field} />
                </FormControl>
                <FormDescription>{t('account.register.nameHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-3 text-small text-ink-2">
              {t('account.register.contactHint')}
            </legend>
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('account.register.phone')}</FormLabel>
                  <FormControl>
                    <PhoneInput placeholder={t('auth.phonePlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('account.register.email')}</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" inputMode="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </fieldset>
          <FormField
            control={form.control}
            name="preferredLanguage"
            render={({ field }) => (
              <FormItem>
                <p id="register-language" className="text-small font-semibold text-ink-2">
                  {t('account.register.language')}
                </p>
                <LanguageChoice
                  value={field.value}
                  onValueChange={field.onChange}
                  label={t('account.register.language')}
                  labelledBy="register-language"
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="consent"
            render={({ field }) => (
              <FormItem className="rounded-tile bg-surface-2 p-4">
                <div className="flex items-start gap-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(v) => field.onChange(v === true)}
                      className="mt-0.5"
                    />
                  </FormControl>
                  <FormLabel className="text-body font-semibold text-ink">
                    {t('account.register.consent')}
                  </FormLabel>
                </div>
                <p className="flex flex-wrap gap-x-4 gap-y-1 pl-8 text-small">
                  <Link to="/terms" target="_blank" rel="noopener" className={linkClass}>
                    {t('account.register.readTerms')}
                  </Link>
                  <Link to="/privacy" target="_blank" rel="noopener" className={linkClass}>
                    {t('account.register.readPrivacy')}
                  </Link>
                </p>
                <FormMessage className="pl-8" />
              </FormItem>
            )}
          />
          {rootError ? (
            <p role="alert" className="text-small font-medium text-danger">
              {rootError}
            </p>
          ) : null}
          <Button type="submit" size="lg" loading={register.isPending} className="w-full">
            {t('account.register.submit')}
          </Button>
        </form>
      </Form>
    </AuthPageShell>
  )
}
