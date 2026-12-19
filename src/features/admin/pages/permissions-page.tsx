import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { FormRow, FormSection, ConfirmDialog, FilterSelect } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { useT } from '@/lib/i18n'
import { ROLE_CAPABILITIES } from '@/lib/permissions'
import type { StaffRow } from '@/services/admin/types'
import { useStaffMembers, useSetStaffPermissions } from '@/services/queries'
import { ADMIN_CAPABILITIES, type AdminCapability } from '@/types'
import { capabilityKey, capabilityHintKey } from '../components/labels'

function Editor({ member }: { member: StaffRow }) {
  const t = useT()
  const update = useSetStaffPermissions()
  const defaults = ROLE_CAPABILITIES[member.role]
  const [selected, setSelected] = useState<readonly AdminCapability[]>(member.capabilities)
  const added = selected.filter((c) => !member.capabilities.includes(c))
  const removed = member.capabilities.filter((c) => !selected.includes(c))
  const dirty = added.length + removed.length > 0
  const describe = (caps: AdminCapability[]) => caps.map((c) => t(capabilityKey(c))).join(', ')
  return (
    <FormSection
      title={t('admin.permissions.memberTitle')}
      description={t('admin.permissions.memberBody')}
      actions={
        <Badge variant="gray">
          {t('admin.permissions.summary', {
            count: selected.length,
            total: ADMIN_CAPABILITIES.length,
          })}
        </Badge>
      }
      footer={
        <>
          <Button
            className="h-auto min-h-10 whitespace-normal"
            variant="tertiary"
            onClick={() => setSelected(defaults)}
          >
            {t('admin.permissions.resetDefaults')}
          </Button>
          <Button
            className="h-auto min-h-10 whitespace-normal"
            variant="secondary"
            disabled={!dirty}
            onClick={() => setSelected(member.capabilities)}
          >
            {t('admin.permissions.discard')}
          </Button>
          <ConfirmDialog
            reason
            trigger={<Button disabled={!dirty}>{t('admin.permissions.save')}</Button>}
            title={t('admin.permissions.confirmTitle', { name: member.name })}
            confirmLabel={t('admin.permissions.save')}
            onConfirm={async ({ reason }) => {
              await update.mutateAsync({ id: member.id, capabilities: [...selected], reason })
              toast.success(t('admin.permissions.toast'))
            }}
          >
            <div className="flex flex-col gap-2 text-sm text-ink-2">
              {added.length > 0 && <p>{t('admin.permissions.added', { list: describe(added) })}</p>}
              {removed.length > 0 && (
                <p>{t('admin.permissions.removed', { list: describe(removed) })}</p>
              )}
            </div>
          </ConfirmDialog>
        </>
      }
    >
      {ADMIN_CAPABILITIES.map((cap) => {
        const enabled = selected.includes(cap),
          baseline = defaults.includes(cap)
        const state = baseline ? (enabled ? 'default' : 'revoked') : enabled ? 'granted' : 'off'
        return (
          <FormRow
            key={cap}
            htmlFor={cap}
            label={t(capabilityKey(cap))}
            hint={
              member.role === 'moderator' && cap === 'audit.view'
                ? t('admin.audit.locked')
                : t(capabilityHintKey(cap))
            }
          >
            <div className="flex flex-wrap items-center gap-3">
              <Switch
                slim
                id={cap}
                disabled={member.role === 'moderator' && cap === 'audit.view' && !enabled}
                checked={enabled}
                onCheckedChange={(on) =>
                  setSelected((prev) => (on ? [...prev, cap] : prev.filter((c) => c !== cap)))
                }
              />
              <Badge
                variant={state === 'revoked' ? 'error' : state === 'granted' ? 'success' : 'gray'}
              >
                {t(`admin.permissions.state.${state}`)}
              </Badge>
            </div>
          </FormRow>
        )
      })}
    </FormSection>
  )
}
export default function PermissionsPage() {
  const t = useT(),
    staff = useStaffMembers()
  const [params, setParams] = useSearchParams()
  const rows = staff.data?.filter((r) => !r.isSelf && r.role !== 'owner') ?? []
  const member = rows.find((r) => r.id === params.get('member')) ?? rows[0]
  return (
    <PortalPage
      title="admin.meta.permissions"
      description={t('admin.permissions.description')}
      queries={[staff]}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-surface-2 p-5">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-md font-semibold">{t('admin.permissions.ownerOnlyTitle')}</h2>
          <p className="text-sm text-ink-3">{t('admin.permissions.ownerOnlyBody')}</p>
        </div>
        {member && (
          <FilterSelect
            label={t('admin.permissions.member')}
            value={member.id}
            onChange={(id) => setParams({ member: id })}
            options={rows.map((r) => ({
              value: r.id,
              label: r.name + ' · ' + t(`enums.role.${r.role}`),
            }))}
          />
        )}
      </div>
      {member ? (
        <Editor key={member.id + member.role + member.capabilities.join()} member={member} />
      ) : (
        <p>{t('admin.permissions.noStaff')}</p>
      )}
    </PortalPage>
  )
}
