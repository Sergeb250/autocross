import { LockIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { FormSection } from '@/components/data'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { AccountSettings } from '../components/account-profile'
import { PrivacySection } from '../components/account-privacy'
import { AccountPageShell } from '../components/page-shell'

export default function PrivacyPage() {
  const t = useT()
  const title = t('shell.accountNav.privacy')
  usePageTitle(title)
  return (
    <AccountPageShell title={title} description={t('account.privacy.intro')}>
      <div className="flex min-w-0 flex-col gap-8">
        <AccountSettings section="privacy" icon={LockIcon}>
          {(current) => <PrivacySection current={current} role={current.user.role} />}
        </AccountSettings>
        <FormSection
          title={t('account.privacy.data.title')}
          description={t('account.privacy.data.body')}
        >
          <div className="flex flex-wrap gap-5">
            {(['privacy', 'cookies', 'terms', 'contact'] as const).map((p) => (
              <Button key={p} asChild variant="link">
                <Link to={'/' + p}>{t(`account.privacy.data.${p}`)}</Link>
              </Button>
            ))}
          </div>
        </FormSection>
      </div>
    </AccountPageShell>
  )
}
