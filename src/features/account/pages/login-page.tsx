import { zodResolver } from '@hookform/resolvers/zod'
import { LogInIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { canRoleSee } from '@/app/guards'
import { Choice } from '@/components/data/portal'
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
import { DEMO_MODE, ROLE_HOME } from '@/config/demo'
import { useT, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey, isApiError } from '@/services/api'
import { useLoginWithEmail, useVerifyOtp, useViewAs } from '@/services/queries'
import type { SessionInfo } from '@/services/types'
import { ROLES, type Role } from '@/types'
import { DemoLogin, OrDivider } from '../components/demo-login'
import { AuthFooterLine, AuthPageShell } from '../components/page-shell'
import { PhoneOtpForm } from '../components/phone-otp-form'
import { DEMO_BUYER_EMAIL, safeNextPath } from '../lib/next-path'
import { LINK_HIT_AREA } from '../lib/styles'

const MIN_PASSWORD = 8

function emailSchema(t: TFunction) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .refine((v) => z.email().safeParse(v).success, t('validation.email')),
    password: z.string().min(MIN_PASSWORD, t('validation.minLength', { count: MIN_PASSWORD })),
  })
}

type EmailValues = { email: string; password: string }

/**
 * /login (Untitled log-in page): Phone + OTP | E-mail + password, then the demo shortcuts (one-tap
 * demo login and the "View as" select used by the e2e tests), then back to ?next=.
 */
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
      icon={LogInIcon}
      title={t('account.login.title')}
      description={t('account.login.intro')}
      footer={
        <AuthFooterLine
          text={t('account.login.noAccount')}
          to={`/register${nextQuery}`}
          label={t('account.login.createAccount')}
        />
      }
    >
      <Tabs defaultValue="phone" className="gap-6">
        <TabsList aria-label={t('account.login.methods')} className="w-full">
          <TabsTrigger value="phone">{t('account.login.tabPhone')}</TabsTrigger>
          <TabsTrigger value="email">{t('account.login.tabEmail')}</TabsTrigger>
        </TabsList>
        <TabsContent value="phone">
          <PhoneOtpForm
            submitLabel={t('auth.verify')}
            onVerify={async (input) => done(await verifyOtp.mutateAsync(input))}
          />
        </TabsContent>
        <TabsContent value="email">
          <EmailLoginForm onSuccess={done} />
        </TabsContent>
      </Tabs>

      <OrDivider />

      <section
        aria-labelledby="login-demo-title"
        className="flex flex-col gap-4 rounded-xl bg-surface-2 p-4 ring-1 ring-line ring-inset"
      >
        <div className="flex flex-col gap-0.5">
          <h2 id="login-demo-title" className="text-sm font-semibold text-ink">
            {t('account.login.demoTitle')}
          </h2>
          <p className="text-sm text-ink-3">{t('account.login.demoBody')}</p>
        </div>
        <DemoLogin as={next.startsWith('/sell') ? 'seller' : 'buyer'} onSuccess={done} hideHint />
        {DEMO_MODE ? <ViewAsSelect next={nextParam ? next : null} /> : null}
      </section>
    </AuthPageShell>
  )
}

/**
 * "View as": a native select (e2e: getByRole('combobox', { name: 'View as' }).selectOption(role)).
 * Goes to ?next= when the role may see it, otherwise to the role's home.
 */
function ViewAsSelect({ next }: { next: string | null }) {
  const t = useT()
  const navigate = useNavigate()
  const viewAs = useViewAs()

  const change = (role: Role) => {
    viewAs.mutate(role, {
      onSuccess: () => {
        toast(t('demo.roleSwitched', { role: t(`enums.role.${role}`) }))
        const target = next && canRoleSee(role, next) ? next : ROLE_HOME[role]
        navigate(target, { replace: true })
      },
      onError: (error) => toast.error(t(apiErrorKey(error))),
    })
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor="login-view-as" className="text-sm font-medium text-ink-2">
        {t('demo.viewAs')}
      </label>
      <Choice
        id="login-view-as"
        label={t('demo.viewAs')}
        disabled={viewAs.isPending}
        value=""
        className="w-full [&>select]:h-11 [&>select]:bg-surface"
        options={[
          ['', t('account.login.viewAsPlaceholder')],
          ...ROLES.filter((r) => r !== 'visitor').map((r) => [r, t(`enums.role.${r}`)] as const),
        ]}
        onChange={(event) => {
          const role = event.target.value as Role
          if (role) change(role)
        }}
      />
    </div>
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
      <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
        <div className="flex flex-col gap-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.login.email')}</FormLabel>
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
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.login.password')}</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    inputSize="lg"
                    autoComplete="current-password"
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('account.login.passwordHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end">
          <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
            <Link to="/recover">{t('account.login.forgot')}</Link>
          </Button>
        </div>
        {rootError ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {rootError}
          </p>
        ) : null}
        <p className="rounded-lg bg-gold-50 px-3.5 py-2.5 text-sm text-gold-700 ring-1 ring-gold-200 ring-inset [overflow-wrap:anywhere]">
          {t('account.login.emailDemo', { email: DEMO_BUYER_EMAIL })}
        </p>
        <Button type="submit" size="lg" loading={login.isPending} className="w-full">
          {t('account.login.submit')}
        </Button>
      </form>
    </Form>
  )
}
