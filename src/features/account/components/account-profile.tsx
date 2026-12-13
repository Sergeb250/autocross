import { zodResolver } from '@hookform/resolvers/zod'
import { LogOutIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import { formatPhone } from '@/lib/contact'
import { useFormat, useI18n, useT, type TFunction } from '@/lib/i18n'
import { apiErrorKey, isApiError } from '@/services/api'
import { useLogout, useUpdateProfile } from '@/services/queries'
import type { CurrentUser } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import type { Locale, Role } from '@/types'
import { LanguageChoice } from './language-choice'
import { SectionCard } from './page-shell'

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

/** Avatar, name, role, member since, terms acceptance and Log out. */
export function AccountHeaderCard({ current, role }: { current: CurrentUser; role: Role }) {
  const t = useT()
  const format = useFormat()
  const logout = useLogout()
  const terms = useAppStore((s) => s.termsAcceptance)
  const { user } = current

  return (
    <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-center md:p-7">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <Avatar size="lg">
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-h2 text-ink">{user.name}</p>
          <p className="text-small text-ink-2">
            <span className="font-bold text-gold-ink">{t(`enums.role.${role}`)}</span>
            {' · '}
            {t('account.account.memberSince', { date: format.monthYear(user.createdAt) })}
          </p>
          {terms ? (
            <p className="text-small text-muted">
              {t('account.account.termsAccepted', {
                version: terms.version,
                date: format.date(terms.acceptedAt),
              })}
            </p>
          ) : null}
        </div>
      </div>
      <Button
        variant="secondary"
        loading={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onSuccess: () => toast(t('auth.loggedOut')),
            onError: (error) => toast.error(t(apiErrorKey(error))),
          })
        }
        className="sm:self-center"
      >
        {logout.isPending ? null : <LogOutIcon strokeWidth={1.75} aria-hidden="true" />}
        {t('nav.logout')}
      </Button>
    </div>
  )
}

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
  })
}

type ProfileValues = { name: string; email: string }

/** Display name and e-mail (editable), phone (read-only). */
export function ProfileSection({ current }: { current: CurrentUser }) {
  const t = useT()
  const update = useUpdateProfile()
  const { user } = current
  const form = useForm<ProfileValues>({
    resolver: zodResolver(React.useMemo(() => profileSchema(t), [t])),
    defaultValues: { name: user.name, email: user.email ?? '' },
  })

  const submit = async (values: ProfileValues) => {
    const emailChanged = values.email.toLowerCase() !== (user.email ?? '').toLowerCase()
    try {
      const next = await update.mutateAsync({
        name: values.name,
        ...(emailChanged ? { email: values.email || null } : {}),
      })
      form.reset({ name: next.user.name, email: next.user.email ?? '' })
      toast(t('account.account.profile.saved'))
    } catch (error) {
      if (isApiError(error) && error.reason === 'email_taken') {
        form.setError('email', { message: t('account.account.profile.emailTaken') })
      } else if (isApiError(error) && error.reason === 'email_required') {
        form.setError('email', { message: t('account.account.profile.emailRequired') })
      } else {
        toast.error(t(apiErrorKey(error)))
      }
    }
  }

  return (
    <SectionCard id="profile" title={t('account.account.profile.title')}>
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-5 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('account.account.profile.name')}</FormLabel>
                <FormControl>
                  <Input autoComplete="name" {...field} />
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
                <FormLabel>{t('account.account.profile.email')}</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" inputMode="email" {...field} />
                </FormControl>
                <FormDescription>{t('account.account.profile.emailHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-2 md:col-span-2">
            <p className="text-small font-semibold text-ink-2">
              {t('account.account.profile.phone')}
            </p>
            <p className="flex h-12 items-center rounded-tile border border-line px-4 text-body font-semibold text-ink tabular-nums">
              {user.phone ? formatPhone(user.phone) : t('account.account.profile.noPhone')}
            </p>
            <p className="text-small text-muted">
              {t('account.account.profile.phoneHint')}{' '}
              <Link
                to="/contact"
                className="font-semibold text-gold-ink underline decoration-gold underline-offset-4"
              >
                {t('account.account.help.contact')}
              </Link>
            </p>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" loading={update.isPending} disabled={!form.formState.isDirty}>
              {t('common.saveChanges')}
            </Button>
          </div>
        </form>
      </Form>
    </SectionCard>
  )
}

/** EN/RW; saved to the profile too when signed in. */
export function LanguageSection({ signedIn }: { signedIn: boolean }) {
  const { t, locale, setLocale } = useI18n()
  const update = useUpdateProfile()

  const change = (next: Locale) => {
    setLocale(next)
    if (!signedIn) return
    update.mutate(
      { preferredLanguage: next },
      { onError: (error) => toast.error(t(apiErrorKey(error))) },
    )
  }

  return (
    <SectionCard
      id="language"
      title={t('account.account.language.title')}
      description={t('account.account.language.body')}
    >
      <LanguageChoice
        value={locale}
        onValueChange={change}
        labelledBy="language-title"
        label={t('account.account.language.title')}
      />
    </SectionCard>
  )
}

/** Sign-in and recovery methods (read-only), with a link to /recover. */
export function SecuritySection({ current }: { current: CurrentUser }) {
  const t = useT()
  const { user } = current
  const recoveryValue =
    user.recoveryMethod === 'email' ? (user.email ?? '') : user.phone ? formatPhone(user.phone) : ''

  return (
    <SectionCard
      id="security"
      title={t('account.account.security.title')}
      action={
        <Button asChild variant="text" size="sm">
          <Link to="/recover">{t('account.account.security.recoverLink')}</Link>
        </Button>
      }
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-tile bg-surface-2 p-4">
          <dt className="text-small text-muted">{t('account.account.security.signIn')}</dt>
          <dd className="mt-1 text-body font-bold text-ink">
            {t(`account.account.security.methods.${user.signInMethod}`)}
          </dd>
        </div>
        <div className="rounded-tile bg-surface-2 p-4">
          <dt className="text-small text-muted">{t('account.account.security.recovery')}</dt>
          <dd className="mt-1 text-body font-bold break-words text-ink">
            {t(`account.account.security.recoveryTo.${user.recoveryMethod}`, {
              value: recoveryValue,
            })}
          </dd>
        </div>
      </dl>
    </SectionCard>
  )
}
