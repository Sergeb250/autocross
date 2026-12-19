import { useAdminAccess } from './components/use-admin-access'
import { Decision, Field, Records, Row, Tag } from '@/components/data/portal'
import { Textarea } from '@/components/ui/textarea'
import { useT } from '@/lib/i18n'
import type { AdminUserRow, AdminBusinessRow } from '@/services/admin/types'
export function Directory({
  rows,
  suspend,
  restore,
}: {
  rows: (AdminUserRow | AdminBusinessRow)[]
  suspend: (arg: { id: string; reason: string }) => Promise<unknown>
  restore: (arg: { id: string; reason: string }) => Promise<unknown>
}) {
  const t = useT()
  const access = useAdminAccess()
  return (
    <Records
      items={rows}
      search={(r) => [r.name, r.phone, 'role' in r ? r.email : r.owner.name, r.status].join(' ')}
      render={(r) => (
        <Row
          key={r.id}
          title={r.name}
          sub={[
            'role' in r
              ? t(`enums.role.${r.role}`)
              : t(`enums.businessType.${r.type}`) + ' · ' + r.owner.name,
            r.phone,
            r.listings.published + ' ' + t('dashboard.ui.active'),
          ].join(' · ')}
        >
          <Tag tone={r.status === 'active' ? 'positive' : 'warning'}>
            {t(`admin.ui.${r.status}`)}
          </Tag>
          {access.can('role' in r ? 'users.manage' : 'businesses.manage') &&
            r.canSuspend &&
            (r.status === 'active' ? (
              <Decision
                title={r.name}
                label={t('admin.ui.suspend')}
                submit={(data) => suspend({ id: r.id, reason: String(data.get('reason')) })}
              >
                <Field label={t('admin.ui.reason')}>
                  <Textarea required maxLength={500} name="reason" />
                </Field>
              </Decision>
            ) : (
              <Decision
                title={r.name}
                label={t('admin.ui.restore')}
                submit={(data) => restore({ id: r.id, reason: String(data.get('reason')) })}
              >
                <Field label={t('admin.ui.reason')}>
                  <Textarea required name="reason" maxLength={500} />
                </Field>
              </Decision>
            ))}
        </Row>
      )}
    />
  )
}
