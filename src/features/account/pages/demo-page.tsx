import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { FormSection } from '@/components/data'
import { Decision } from '@/components/data/portal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { DEMO_OTP, ROLE_HOME } from '@/config/demo'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey } from '@/services/api'
import { useResetDemo, useViewAs } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import { ROLES } from '@/types'
import { AccountPageShell } from '../components/page-shell'

export default function DemoPage() {
  const t = useT()
  const navigate = useNavigate()
  const role = useAppStore((s) => s.session.role)
  const title = t('shell.accountNav.demo')
  usePageTitle(title)
  const view = useViewAs(),
    reset = useResetDemo()
  const [full, setFull] = useState(false)
  return (
    <AccountPageShell title={title} description={t('account.demo.intro')}>
      <div className="flex min-w-0 flex-col gap-8">
        <FormSection
          title={t('account.demo.viewAs.title')}
          description={t('account.demo.viewAs.body')}
        >
          {ROLES.map((r) => (
            <div key={r} className="flex items-center justify-between gap-3 py-4 first:pt-0">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">{t(`enums.role.${r}`)}</h3>
                <p className="text-sm text-ink-3">{t(`account.demo.roles.${r}`)}</p>
              </div>
              {role === r ? (
                <Badge dot variant="success">
                  {t('account.demo.viewAs.current')}
                </Badge>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={view.isPending}
                  loading={view.isPending && view.variables === r}
                  aria-label={t('account.demo.viewAs.switchLabel', { role: t(`enums.role.${r}`) })}
                  onClick={() =>
                    view.mutate(r, {
                      onSuccess: () => {
                        toast.success(t('demo.roleSwitched', { role: t(`enums.role.${r}`) }))
                        navigate(ROLE_HOME[r])
                      },
                      onError: (e) => toast.error(t(apiErrorKey(e))),
                    })
                  }
                >
                  {t('account.demo.viewAs.switch')}
                </Button>
              )}
            </div>
          ))}
        </FormSection>
        <FormSection title={t('account.demo.about.title')}>
          <ul className="list-disc space-y-2 pl-5 text-sm text-ink-3">
            {(['data', 'stored', 'contact', 'code'] as const).map((key) => (
              <li key={key}>{t(`account.demo.about.points.${key}`, { code: DEMO_OTP })}</li>
            ))}
          </ul>
        </FormSection>
        <FormSection
          title={t('account.demo.reset.title')}
          description={t('account.demo.reset.body')}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={full} onCheckedChange={(value) => setFull(value === true)} />
              {t('account.demo.reset.full')}
            </label>
            <Decision
              title={t('demo.resetTitle')}
              label={t('demo.resetDemo')}
              submit={async () => {
                await reset.mutateAsync({ full })
                navigate('/', { replace: true })
              }}
            >
              <p>{t('demo.resetBody')}</p>
              {full && <p>{t('account.demo.reset.fullHint')}</p>}
            </Decision>
          </div>
        </FormSection>
      </div>
    </AccountPageShell>
  )
}
