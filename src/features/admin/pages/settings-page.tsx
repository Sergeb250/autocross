import { useAdminAccess } from '../components/use-admin-access'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Choice, Field, Panel, PortalPage, SaveForm } from '@/components/data/portal'
import { Input } from '@/components/ui/input'
import { useT } from '@/lib/i18n'
import { useAdminSettings, useUpdateAdminSettings } from '@/services/queries'
export default function SettingsPage() {
  const access = useAdminAccess()
  const t = useT(),
    query = useAdminSettings(),
    update = useUpdateAdminSettings(),
    d = query.data
  return (
    <PortalPage
      title="admin.meta.settings"
      description={t('admin.settings.description')}
      queries={[query]}
    >
      {d && (
        <Panel className="max-w-2xl p-6">
          {!access.can('settings.edit') && (
            <p className="mb-4 text-sm text-ink-3">{t('admin.settings.locked')}</p>
          )}
          <SaveForm
            disabled={!access.can('settings.edit')}
            submit={(data) =>
              update.mutateAsync({
                moderationMode:
                  data.get('mode') === 'all_listings' ? 'all_listings' : 'new_sellers_only',
                listingExpiryDays: Number(data.get('expiry')),
                staleStockDays: Number(data.get('stale')),
              })
            }
          >
            <fieldset className="grid min-w-0 gap-4" disabled={!access.can('settings.edit')}>
              <Field label={t('admin.ui.mode')}>
                <Choice
                  name="mode"
                  label={t('admin.ui.mode')}
                  defaultValue={d.moderationMode}
                  options={(['all_listings', 'new_sellers_only'] as const).map((v) => [
                    v,
                    t(`enums.moderationMode.${v}`),
                  ])}
                />
              </Field>
              <Field label={t('admin.ui.expiry')}>
                <Input
                  type="number"
                  name="expiry"
                  required
                  min={7}
                  max={365}
                  defaultValue={d.listingExpiryDays}
                />
              </Field>
              <Field label={t('admin.ui.stale')}>
                <Input
                  type="number"
                  name="stale"
                  required
                  min={1}
                  max={60}
                  defaultValue={d.staleStockDays}
                />
              </Field>
            </fieldset>
            {access.isOwner && (
              <Button asChild variant="link" className="self-start">
                <Link to="/admin/sensitive-settings">{t('admin.settings.sensitiveLink')}</Link>
              </Button>
            )}
          </SaveForm>
        </Panel>
      )}
    </PortalPage>
  )
}
