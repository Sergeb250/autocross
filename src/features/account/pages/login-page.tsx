import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useT, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey, isApiError } from '@/services/api'
import { useLoginWithEmail, useVerifyOtp } from '@/services/queries'
import type { SessionInfo } from '@/services/types'
import { DemoLogin, OrDivider } from '../components/demo-login'
import { AuthPageShell } from '../components/page-shell'
import { PhoneOtpForm } from '../components/phone-otp-form'
import { DEMO_BUYER_EMAIL, safeNextPath } from '../lib/next-path'

const MIN_PASSWORD = 8

function emailSchema(t: TFunction) {
  return z.object({
    email: z.string().trim().min(1, t('validation.required')).email(t('validation.email')),
    password: z.string().min(MIN_PASSWORD, t('validation.minLength', { count: MIN_PASSWORD })),
  })
}

type EmailValues = { email: string; password: string }

/** /login: Phone + OTP | E-mail + password, a one-tap demo login, then back to ?next=. */
export default function LoginPage() {
  const t = useT()
  usePageTitle(t('account.meta.login'))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const next = safeNextPath(nextParam)
  const verifyOtp = useVerifyOtp()
  const nextQuery = nextParam ? `?next=${encodeURIComponent(next)}` : ''

  const done = (session: SessionInfo) => {
    const name = session.current?.user.name
    if (name) toast(t('account.login.welcome', { name }))
    navigate(next, { replace: true })
  }

  return (
    <AuthPageShell
      title={t('account.login.title')}
      intro={t('account.login.intro')}
      footer={
        <>
          <p>
            {t('account.login.noAccount')}{' '}
            <Link
              to={`/register${nextQuery}`}
              className="font-bold text-gold-ink underline decoration-gold underline-offset-4"
            >
              {t('nav.register')}
            </Link>
          </p>
          <p>
            {t('account.login.forgot')}{' '}
            <Link
              to="/recover"
              className="font-bold text-gold-ink underline decoration-gold underline-offset-4"
            >
              {t('account.meta.recover')}
            </Link>
          </p>
        </>
      }
    >
      <Tabs defaultValue="phone">
        <TabsList className="w-full">
          <TabsTrigger value="phone">{t('account.login.tabPhone')}</TabsTrigger>
          <TabsTrigger value="email">{t('account.login.tabEmail')}</TabsTrigger>
        </TabsList>
        <TabsContent value="phone" className="pt-2">
          <PhoneOtpForm
            submitLabel={t('auth.verify')}
            onVerify={async (input) => done(await verifyOtp.mutateAsync(input))}
          />
        </TabsContent>
        <TabsContent value="email" className="pt-2">
          <EmailLoginForm onSuccess={done} />
        </TabsContent>
      </Tabs>
      <OrDivider className="my-6" />
      <DemoLogin as={next.startsWith('/sell') ? 'seller' : 'buyer'} onSuccess={done} />
    </AuthPageShell>
  )
}

function EmailLoginForm({ onSuccess }: { onSuccess: (session: SessionInfo) => void }) {
  const t = useT()
  const login = useLoginWithEmail()
  const form = useForm<EmailValues>({
    resolver: zodResolver(React.useMemo(() => emailSchema(t), [t])),
    defaultValues: { email: '', password: '' },
  })

  const submit = async (values: EmailValues) => {
    try {
      onSuccess(await login.mutateAsync(values))
    } catch (error) {
      const message =
        isApiError(error) && error.code === 'unauthorized'
          ? t('account.login.wrongCredentials')
          : isApiError(error) && error.reason === 'suspended'
            ? t('account.login.suspended')
            : t(apiErrorKey(error))
      form.setError('root', { message })
    }
  }

  const rootError = form.formState.errors.root?.message

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-5">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('account.login.email')}</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" inputMode="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('account.login.password')}</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormDescription>{t('account.login.passwordHint')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {rootError ? (
          <p role="alert" className="text-small font-medium text-danger">
            {rootError}
          </p>
        ) : null}
        <p className="rounded-tile bg-gold-soft px-4 py-3 text-small text-gold-ink">
          {t('account.login.emailDemo', { email: DEMO_BUYER_EMAIL })}
        </p>
        <Button type="submit" size="lg" loading={login.isPending} className="w-full">
          {t('account.login.submit')}
        </Button>
      </form>
    </Form>
  )
}
