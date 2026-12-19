import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheckIcon, UserRoundIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { FormRow, FormSection } from '@/components/data'
import { ErrorState } from '@/components/feedback/error-state'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { fieldClassName, Input } from '@/components/ui/input'
import { formatPhone } from '@/lib/contact'
import { useFormat, useI18n, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey, isApiError } from '@/services/api'
import { useSession, useUpdateProfile } from '@/services/queries'
import type { CurrentUser } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import type { Locale, Role } from '@/types'
import { LanguageChoice } from '../components/language-choice'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'
import { SettingsSkeleton } from '../components/settings-skeleton'
import { initials } from '../lib/initials'
import { LINK_HIT_AREA } from '../lib/styles'

function profileSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t('validation.minLength', { count: 2 }))
      .max(80, t('validation.maxLength', { count: 80 })),
    email: z
      .string()
      .trim()
      .refine((v) => v === '' || z.email().safeParse(v).success, t('validation.email')),
    preferredLanguage: z.enum(['en', 'rw']),
  })
}

type ProfileValues = { name: string; email: string; preferredLanguage: Locale }

/** /account/profile: display name, e-mail, phone (read-only, verified) and preferred language. */
export default function ProfilePage() {
  const { t } = useI18n()
  usePageTitle(t('shell.accountNav.profile'))
  const role = useAppStore((s) => s.session.role)
  const session = useSession()
  const current = session.data?.current

  return (
    <AccountPageShell title={t('shell.accountNav.profile')} description={t('account.profile.intro')}>
      {role === 'visitor' ? (
        <SignInPrompt
          icon={UserRoundIcon}
          title={t('account.profile.visitorTitle')}
          body={t('account.profile.visitorBody')}
        />
      ) : session.isPending ? (
        <SettingsSkeleton />
      ) : session.isError || !current ? (
        <ErrorState onRetry={() => session.refetch()} retrying={session.isFetching} />
      ) : (
        <ProfileSettings key={current.user.id} current={current} role={role} />
      )}
    </AccountPageShell>
  )
}

function ProfileSettings({ current, role }: { current: CurrentUser; role: Role }) {
  const { t } = useI18n()
  const format = useFormat()
  const terms = useAppStore((s) => s.termsAcceptance)
  const { user } = current

  return (
    <div className="flex min-w-0 flex-col gap-10">
      <div className="flex min-w-0 items-center gap-4">
        <Avatar size="lg">
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-lg font-semibold text-ink">{user.name}</p>
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-ink-3">
            <Badge variant="brand" size="sm">
              {t(`enums.role.${role}`)}
            </Badge>
            <span className="min-w-0 truncate">{user.email ?? (user.phone ? formatPhone(user.phone) : '')}</span>
          </div>
        </div>
      </div>

      <PersonalForm current={current} />

      <FormSection
        id="profile-account"
        title={t('account.profile.accountSection.title')}
        description={t('account.profile.accountSection.body')}
      >
        <FormRow label={t('account.profile.memberSince')}>
          <p className="text-md text-ink">{format.monthYear(user.createdAt)}</p>
        </FormRow>
        <FormRow label={t('account.profile.role')}>
          <p className="text-md text-ink">{t(`enums.role.${role}`)}</p>
        </FormRow>
        <FormRow label={t('account.profile.terms')}>
          <p className="text-md text-ink">
            {terms
              ? t('account.profile.termsValue', {
                  version: terms.version,
                  date: format.date(terms.acceptedAt),
                })
              : t('account.profile.termsNone')}
          </p>
        </FormRow>
      </FormSection>
    </div>
  )
}

function PersonalForm({ current }: { current: CurrentUser }) {
  const { t, setLocale } = useI18n()
  const update = useUpdateProfile()
  const { user } = current
  const defaults = React.useMemo<ProfileValues>(
    () => ({ name: user.name, email: user.email ?? '', preferredLanguage: user.preferredLanguage }),
    [user.name, user.email, user.preferredLanguage],
  )
  const form = useForm<ProfileValues>({
    resolver: zodResolver(React.useMemo(() => profileSchema(t), [t])),
    defaultValues: defaults,
  })
  const dirty = form.formState.isDirty

  const submit = async (values: ProfileValues) => {
    const emailChanged = values.email.toLowerCase() !== (user.email ?? '').toLowerCase()
    const languageChanged = values.preferredLanguage !== user.preferredLanguage
    try {
      const next = await update.mutateAsync({
        name: values.name,
        ...(emailChanged ? { email: values.email || null } : {}),
        ...(languageChanged ? { preferredLanguage: values.preferredLanguage } : {}),
      })
      if (languageChanged) setLocale(values.preferredLanguage)
      form.reset({
        name: next.user.name,
        email: next.user.email ?? '',
        preferredLanguage: next.user.preferredLanguage,
      })
      toast.success(t('account.profile.saved'))
    } catch (error) {
      if (isApiError(error) && error.reason === 'email_taken') {
        form.setError('email', { message: t('account.profile.emailTaken') })
      } else if (isApiError(error) && error.reason === 'email_required') {
        form.setError('email', { message: t('account.profile.emailRequired') })
      } else {
        toast.error(t(apiErrorKey(error)))
      }
    }
  }

  const verified = Boolean(user.phone) && user.signInMethod === 'phone_otp'

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(submit)}>
        <FormSection
          id="profile-personal"
          title={t('account.profile.personal.title')}
          description={t('account.profile.personal.body')}
          footer={
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={!dirty || update.isPending}
                onClick={() => form.reset(defaults)}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" loading={update.isPending} disabled={!dirty}>
                {t('common.saveChanges')}
              </Button>
            </>
          }
        >
          <FormRow
            label={t('account.profile.name')}
            hint={t('account.profile.nameHint')}
            htmlFor="profile-name"
            required
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input id="profile-name" inputSize="lg" autoComplete="name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </FormRow>
          <FormRow
            label={t('account.profile.email')}
            hint={t('account.profile.emailHint')}
            htmlFor="profile-email"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      id="profile-email"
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
          </FormRow>
          <FormRow
            label={<span id="profile-phone-label">{t('account.profile.phone')}</span>}
            hint={user.phone ? t('account.profile.phoneHint') : t('account.profile.noPhoneHint')}
          >
            <div className="flex flex-col gap-2">
              <div
                aria-labelledby="profile-phone-label"
                role="group"
                className={cn(
                  fieldClassName,
                  'flex min-h-11 flex-wrap items-center justify-between gap-2 bg-surface-2 px-3.5 py-2 text-ink-2',
                )}
              >
                <span className="tabular-nums">
                  {user.phone ? formatPhone(user.phone) : t('account.profile.noPhone')}
                </span>
                {verified ? (
                  <Badge variant="success" size="sm">
                    <CircleCheckIcon aria-hidden="true" />
                    {t('account.profile.verified')}
                  </Badge>
                ) : null}
              </div>
              {user.phone ? (
                <Button
                  asChild
                  variant="link"
                  className={cn('self-start font-semibold', LINK_HIT_AREA)}
                >
                  <Link to="/contact">{t('account.recover.contactSupport')}</Link>
                </Button>
              ) : null}
            </div>
          </FormRow>
          <FormRow
            label={<span id="profile-language-label">{t('account.profile.language')}</span>}
            hint={t('account.profile.languageHint')}
          >
            <FormField
              control={form.control}
              name="preferredLanguage"
              render={({ field }) => (
                <FormItem>
                  <LanguageChoice
                    value={field.value}
                    onValueChange={field.onChange}
                    label={t('account.profile.language')}
                    labelledBy="profile-language-label"
                    columns={2}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          </FormRow>
        </FormSection>
      </form>
    </Form>
  )
}
