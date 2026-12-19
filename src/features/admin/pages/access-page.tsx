import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog, DataTable, SearchField, TableCard } from '@/components/data'
import { PortalPage, Choice, Field, Modal, SaveForm } from '@/components/data/portal'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useFormat, useT } from '@/lib/i18n'
import type { StaffRow } from '@/services/admin/types'
import {
  useChangeStaffRole,
  useStaffMembers,
  useInviteStaff,
  useSuspendUser,
  useReinstateUser,
} from '@/services/queries'
import { ADMIN_CAPABILITIES } from '@/types'
import { initialsOf } from '../components/initials'

function Invite() {
  const t = useT()
  const invite = useInviteStaff()
  return (
    <Modal label={t('admin.access.invite')} title={t('admin.access.inviteDialog.title')} primary>
      {(close) => (
        <SaveForm
          close={close}
          label={t('admin.access.inviteDialog.submit')}
          submit={(data) => {
            const email = String(data.get('email')).trim(),
              phone = String(data.get('phone')).trim()
            if (!email && !phone) throw new Error(t('admin.access.inviteDialog.errors.contact'))
            return invite.mutateAsync({
              email,
              phone,
              name: String(data.get('name')),
              role: data.get('role') === 'admin' ? 'admin' : 'moderator',
              reason: String(data.get('reason')),
            })
          }}
        >
          <Field label={t('admin.access.inviteDialog.name')}>
            <Input name="name" required minLength={2} maxLength={80} />
          </Field>
          <p className="text-sm text-ink-3">{t('admin.access.inviteDialog.contactHint')}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('admin.access.inviteDialog.email')}>
              <Input name="email" type="email" />
            </Field>
            <Field label={t('admin.access.inviteDialog.phone')}>
              <Input name="phone" type="tel" placeholder="078 123 4567" />
            </Field>
          </div>
          <Field label={t('admin.access.inviteDialog.role')}>
            <Choice
              label={t('admin.access.inviteDialog.role')}
              name="role"
              options={[
                ['moderator', t('enums.role.moderator')],
                ['admin', t('enums.role.admin')],
              ]}
            />
          </Field>
          <Field label={t('admin.access.inviteDialog.reason')}>
            <Textarea required name="reason" maxLength={500} />
          </Field>
        </SaveForm>
      )}
    </Modal>
  )
}
function StaffActions({ member }: { member: StaffRow }) {
  const t = useT()
  const change = useChangeStaffRole(),
    suspend = useSuspendUser(),
    reinstate = useReinstateUser()
  if (member.isSelf || member.role === 'owner')
    return <span className="text-sm text-ink-3">{t('admin.access.ownerRow')}</span>
  const active = member.status === 'active'
  const level = member.role === 'admin' ? 'limit' : 'grant'
  const status = active ? 'suspend' : 'reinstate'
  const { id, name } = member
  return (
    <div className="flex flex-wrap items-center gap-2">
      {active && (
        <>
          <Button variant="link" size="sm" asChild>
            <Link to={'/admin/permissions?member=' + encodeURIComponent(id)}>
              {t('admin.access.editPermissions')}
            </Link>
          </Button>
          <ConfirmDialog
            reason
            trigger={
              <Button variant="secondary" size="sm">
                {t(`admin.access.${level}`)}
              </Button>
            }
            title={t(`admin.access.confirm.${level}Title`, { name })}
            description={t(`admin.access.confirm.${level}Body`)}
            confirmLabel={t(`admin.access.${level}`)}
            onConfirm={async ({ reason }) => {
              await change.mutateAsync({
                id,
                role: level === 'limit' ? 'moderator' : 'admin',
                reason,
              })
              toast.success(t('admin.access.toasts.roleChanged'))
            }}
          />
        </>
      )}
      <ConfirmDialog
        reason
        trigger={
          <Button variant={active ? 'destructive' : 'secondary'} size="sm">
            {t(`admin.access.${status}`)}
          </Button>
        }
        title={t(`admin.access.confirm.${status}Title`, { name })}
        description={t(`admin.access.confirm.${status}Body`)}
        confirmLabel={t(`admin.access.${status}`)}
        confirmVariant={active ? 'destructive-solid' : 'primary'}
        onConfirm={async ({ reason }) => {
          await (active ? suspend : reinstate).mutateAsync({ id, reason })
          toast.success(
            t(active ? 'admin.access.toasts.suspended' : 'admin.access.toasts.reinstated'),
          )
        }}
      />
    </div>
  )
}
export default function AccessPage() {
  const t = useT(),
    f = useFormat()
  const staff = useStaffMembers()
  const [search, setSearch] = useState('')
  const rows =
    staff.data?.filter((r) =>
      [r.name, r.email, r.phone, t(`enums.role.${r.role}`)]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    ) ?? []
  const identity = (r: StaffRow) => (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar size="md">
        <AvatarFallback>{initialsOf(r.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate font-semibold">{r.name}</p>
        <p className="truncate text-sm text-ink-3">{r.email || r.phone}</p>
      </div>
    </div>
  )
  const status = (r: StaffRow) => (
    <Badge dot variant={r.status === 'active' ? 'success' : 'error'}>
      {t(`admin.common.accountStatus.${r.status}`)}
    </Badge>
  )
  return (
    <PortalPage
      title="admin.meta.access"
      description={t('admin.access.description')}
      actions={<Invite />}
      queries={[staff]}
    >
      <TableCard
        title={t('admin.access.tableTitle')}
        actions={
          <SearchField value={search} onChange={setSearch} label={t('admin.access.search')} />
        }
      >
        <DataTable
          rows={rows}
          getRowId={(r) => r.id}
          caption={t('admin.access.tableTitle')}
          filtered={Boolean(search)}
          onClearFilters={() => setSearch('')}
          columns={[
            {
              id: 'member',
              header: t('admin.access.columns.member'),
              cell: identity,
              sortValue: (r) => r.name,
            },
            {
              id: 'role',
              header: t('admin.access.columns.role'),
              cell: (r) => t(`enums.role.${r.role}`),
              sortValue: (r) => r.role,
            },
            { id: 'status', header: t('admin.access.columns.status'), cell: status },
            {
              id: 'capabilities',
              header: t('admin.access.columns.capabilities'),
              cell: (r) =>
                t('admin.access.capabilitiesValue', {
                  count: r.capabilities.length,
                  total: ADMIN_CAPABILITIES.length,
                }),
            },
            {
              id: 'last',
              header: t('admin.access.columns.lastActive'),
              cell: (r) =>
                r.lastActiveAt ? f.relative(r.lastActiveAt) : t('admin.access.noActivity'),
              hideBelow: 'xl',
            },
          ]}
          rowActions={(r) => <StaffActions member={r} />}
          mobile={(r) => (
            <div className="grid min-w-0 gap-3">
              {identity(r)}
              <div className="flex items-center gap-2 text-sm">
                {t(`enums.role.${r.role}`)}
                {status(r)}
              </div>
              <StaffActions member={r} />
            </div>
          )}
        />
      </TableCard>
    </PortalPage>
  )
}
