import { zodResolver } from '@hookform/resolvers/zod'
import { UserPlusIcon } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { apiErrorKey, isApiError } from '@/services/api'
import { useRegister } from '@/services/queries'
import type { Locale } from '@/types'
import { LanguageChoice } from '../components/language-choice'
import { AuthFooterLine, AuthPageShell } from '../components/page-shell'
import { PhoneInput } from '../components/phone-input'
import { safeNextPath } from '../lib/next-path'
import { LINK_HIT_AREA } from '../lib/styles'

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
  const linkClass = cn('font-semibold', LINK_HIT_AREA)

  return (
    <AuthPageShell
      icon={UserPlusIcon}
      title={t('account.register.title')}
      description={t('account.register.intro')}
      footer={
        <AuthFooterLine
          text={t('account.register.haveAccount')}
          to={`/login${nextQuery}`}
          label={t('account.register.login')}
        />
      }
    >
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.register.name')}</FormLabel>
                <FormControl>
                  <Input inputSize="lg" autoComplete="name" {...field} />
                </FormControl>
                <FormDescription>{t('account.register.nameHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <fieldset className="flex min-w-0 flex-col gap-5">
            <legend className="mb-4 flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-ink">
                {t('account.register.contactLegend')}
              </span>
              <span className="text-sm text-ink-3">{t('account.register.contactHint')}</span>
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
                    <Input
                      type="email"
                      inputSize="lg"
                      autoComplete="email"
                      inputMode="email"
                      placeholder={t('account.login.emailPlaceholder')}
                      {...field}
                    />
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
              <FormItem className="gap-2">
                <p id="register-language" className="text-sm font-medium text-ink-2">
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
              <FormItem className="gap-2">
                <div className="flex items-start gap-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(v) => field.onChange(v === true)}
                      className="mt-0.5"
                    />
                  </FormControl>
                  <FormLabel className="text-sm font-medium text-ink-2">
                    {t('account.register.consent')}
                  </FormLabel>
                </div>
                <p className="flex flex-wrap gap-x-5 gap-y-2 pl-8 text-sm">
                  <Button asChild variant="link" className={linkClass}>
                    <Link to="/terms" target="_blank" rel="noopener">
                      {t('account.register.readTerms')}
                      <span className="sr-only"> ({t('account.gate.terms.newTab')})</span>
                    </Link>
                  </Button>
                  <Button asChild variant="link" className={linkClass}>
                    <Link to="/privacy" target="_blank" rel="noopener">
                      {t('account.register.readPrivacy')}
                      <span className="sr-only"> ({t('account.gate.terms.newTab')})</span>
                    </Link>
                  </Button>
                </p>
                <FormMessage className="pl-8" />
              </FormItem>
            )}
          />

          {rootError ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {rootError}
            </p>
          ) : null}
          <div className="flex flex-col gap-3">
            <Button type="submit" size="lg" loading={register.isPending} className="w-full">
              {t('account.register.submit')}
            </Button>
            <p className="text-center text-sm text-ink-3">{t('account.register.demoNote')}</p>
          </div>
        </form>
      </Form>
    </AuthPageShell>
  )
}
