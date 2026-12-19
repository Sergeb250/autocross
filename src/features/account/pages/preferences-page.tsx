import { BellIcon } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { FormRow, FormSection } from '@/components/data'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey } from '@/services/api'
import { useUpdateProfile } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import { AccountSettings } from '../components/account-profile'
import { NotificationsSection } from '../components/account-privacy'
import { LanguageChoice } from '../components/language-choice'
import { AccountPageShell } from '../components/page-shell'

export default function PreferencesPage() {
  const { t, locale, setLocale } = useI18n()
  const role = useAppStore((s) => s.session.role)
  const update = useUpdateProfile()
  const title = t('shell.accountNav.settings')
  usePageTitle(title)
  return (
    <AccountPageShell title={title} description={t('account.preferences.intro')}>
      <div className="grid min-w-0 gap-8">
        <FormSection
          title={t('account.preferences.language.title')}
          description={t('account.preferences.language.body')}
        >
          <FormRow
            label={t('account.preferences.language.label')}
            hint={t(
              role === 'visitor'
                ? 'account.preferences.language.hintVisitor'
                : 'account.preferences.language.hint',
            )}
          >
            <LanguageChoice
              value={locale}
              columns={2}
              disabled={update.isPending}
              label={t('account.preferences.language.label')}
              onValueChange={(next) => {
                if (role === 'visitor') return setLocale(next)
                update.mutate(
                  { preferredLanguage: next },
                  {
                    onSuccess: () => {
                      setLocale(next)
                      toast.success(t('account.preferences.language.saved'))
                    },
                    onError: (e) => toast.error(t(apiErrorKey(e))),
                  },
                )
              }}
            />
          </FormRow>
        </FormSection>
        <AccountSettings section="preferences" icon={BellIcon}>
          {(current) => (
            <>
              <NotificationsSection current={current} role={role} />
              <FormSection
                title={t('account.preferences.alerts.title')}
                description={t('account.preferences.alerts.body')}
              >
                <Button asChild variant="link" className="self-start">
                  <Link to="/account/saved-searches">{t('account.preferences.alerts.link')}</Link>
                </Button>
              </FormSection>
            </>
          )}
        </AccountSettings>
      </div>
    </AccountPageShell>
  )
}
