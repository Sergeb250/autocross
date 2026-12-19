import { MonitorIcon, ShieldCheckIcon } from 'lucide-react'
import { Link } from 'react-router'
import { FormSection, FormRow } from '@/components/data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DEMO_OTP } from '@/config/demo'
import { formatPhone } from '@/lib/contact'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { AccountSettings } from '../components/account-profile'
import { AccountPageShell, InfoNote } from '../components/page-shell'

export default function SecurityPage() {
  const t = useT()
  const title = t('shell.accountNav.security')
  usePageTitle(title)
  return (
    <AccountPageShell title={title} description={t('account.security.intro')}>
      <AccountSettings section="security" icon={ShieldCheckIcon}>
        {({ user }) => {
          const phone = user.phone ? formatPhone(user.phone) : t('account.security.phoneMissing')
          const value =
            user.recoveryMethod === 'email'
              ? (user.email ?? t('account.security.phoneMissing'))
              : phone
          return (
            <>
              <FormSection
                title={t('account.security.signIn.title')}
                description={t('account.security.signIn.body')}
                actions={
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/recover">{t('account.security.recoverLink')}</Link>
                  </Button>
                }
              >
                <FormRow
                  label={t('account.security.method')}
                  hint={t(`account.security.methodHint.${user.signInMethod}`)}
                >
                  {t(`account.security.methods.${user.signInMethod}`)}
                </FormRow>
                <FormRow label={t('account.security.phone')}>{phone}</FormRow>
                <FormRow
                  label={t('account.security.recovery')}
                  hint={t('account.security.recoveryHint')}
                >
                  <span className="break-all">
                    {t(`account.security.recoveryTo.${user.recoveryMethod}`, { value })}
                  </span>
                </FormRow>
              </FormSection>
              <FormSection
                title={t('account.security.sessions.title')}
                description={t('account.security.sessions.body')}
              >
                <FormRow
                  label={t('account.security.thisBrowser')}
                  hint={t('account.security.signedInAs', { role: t(`enums.role.${user.role}`) })}
                >
                  <div className="flex items-center gap-3">
                    <MonitorIcon aria-hidden className="size-5 text-ink-3" />
                    <Badge variant="success" dot>
                      {t('account.security.active')}
                    </Badge>
                  </div>
                </FormRow>
              </FormSection>
              <InfoNote icon={ShieldCheckIcon}>
                {t('account.security.managed.demo', { code: DEMO_OTP })}
              </InfoNote>
            </>
          )
        }}
      </AccountSettings>
    </AccountPageShell>
  )
}
