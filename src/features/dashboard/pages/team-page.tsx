import { UserPlusIcon, UserRoundXIcon, UsersIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDialog, DataTable, TableCard, type DataColumn } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatPhone, normalizeRwandaPhone } from '@/lib/contact'
import { useFormat, useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useInviteMember, useRemoveMember, useTeam, useUpdateMemberRole } from '@/services/queries'
import type { SellerBusiness, TeamMember } from '@/services/seller-types'
import { useBusinessScope } from '../use-business-scope'

type TeamRole = 'manager' | 'staff'

function memberName(member: TeamMember, t: ReturnType<typeof useT>) {
  return member.name ?? t('dashboard.team.pending')
}

function initials(name: string | null) {
  if (!name) return '+'
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

function InviteDialog({ business }: { business: SellerBusiness }) {
  const t = useT()
  const id = useId()
  const invite = useInviteMember()
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<TeamRole>('staff')
  const [error, setError] = useState('')
  const roles: TeamRole[] = business.role === 'owner' ? ['staff', 'manager'] : ['staff']

  const close = (next: boolean) => {
    if (invite.isPending) return
    setOpen(next)
    if (!next) {
      setPhone('')
      setRole('staff')
      setError('')
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogTrigger asChild>
        <Button>
          <UserPlusIcon aria-hidden="true" />
          {t('dashboard.ui.invite')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('dashboard.team.inviteTitle')}</DialogTitle>
          <DialogDescription>{t('dashboard.team.inviteBody')}</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            const e164 = normalizeRwandaPhone(phone)
            if (!e164) {
              setError(t('validation.phone'))
              return
            }
            setError('')
            invite.mutate(
              { businessId: business.id, phone: e164, role },
              {
                onSuccess: () => {
                  toast.success(t('dashboard.team.invited', { phone: formatPhone(e164) }))
                  close(false)
                },
                onError: (err) => setError(t(apiErrorKey(err))),
              },
            )
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-phone`} className="text-sm font-medium text-ink-2">
              {t('dashboard.ui.phone')}
            </label>
            <Input
              id={`${id}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="078 123 4567"
              value={phone}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${id}-phone-hint`}
              onChange={(event) => setPhone(event.target.value)}
            />
            <p id={`${id}-phone-hint`} className="text-sm text-ink-3">
              {t('dashboard.team.phoneHint')}
            </p>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-medium text-ink-2">{t('dashboard.team.role')}</legend>
            <RadioGroup value={role} onValueChange={(value) => setRole(value as TeamRole)}>
              {roles.map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-3 has-[[data-state=checked]]:border-gold-500 has-[[data-state=checked]]:bg-gold-25"
                >
                  <RadioGroupItem value={option} className="mt-0.5" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-semibold text-ink-2">
                      {t(`enums.memberRole.${option}`)}
                    </span>
                    <span className="text-sm text-ink-3">{t(`dashboard.team.roleHint.${option}`)}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
            {business.role !== 'owner' ? (
              <p className="text-sm text-ink-3">{t('dashboard.team.ownerNote')}</p>
            ) : null}
          </fieldset>
          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="secondary" disabled={invite.isPending} onClick={() => close(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={invite.isPending}>
              {t('dashboard.team.send')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type Pending =
  | { kind: 'role'; member: TeamMember; role: TeamRole }
  | { kind: 'remove'; member: TeamMember }
  | null

export default function TeamPage() {
  const t = useT()
  const format = useFormat()
  const current = useBusinessScope()
  const query = useTeam(current?.id)
  const change = useUpdateMemberRole()
  const remove = useRemoveMember()
  const [pending, setPending] = useState<Pending>(null)

  if (!current) {
    return (
      <PortalPage title="dashboard.meta.team">
        <EmptyState
          icon={UsersIcon}
          title={t('dashboard.team.individualTitle')}
          body={t('dashboard.ui.individual')}
        />
      </PortalPage>
    )
  }

  const business = current
  const isOwner = business.role === 'owner'
  const canManage = business.role === 'owner' || business.role === 'manager'
  const canRemove = (member: TeamMember) =>
    !member.isYou &&
    member.role !== 'owner' &&
    (isOwner || (business.role === 'manager' && member.role === 'staff'))
  const canChangeRole = (member: TeamMember) => isOwner && !member.isYou && member.role !== 'owner'

  const roleCell = (member: TeamMember) =>
    canChangeRole(member) ? (
      <Select
        value={member.role}
        onValueChange={(value) => {
          if (value !== member.role) setPending({ kind: 'role', member, role: value as TeamRole })
        }}
      >
        <SelectTrigger
          size="sm"
          className="w-full min-w-32 sm:w-36"
          aria-label={t('dashboard.team.roleAria', { name: memberName(member, t) })}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(['manager', 'staff'] as const).map((role) => (
            <SelectItem key={role} value={role}>
              {t(`enums.memberRole.${role}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : (
      <Badge size="md" variant={member.role === 'owner' ? 'brand' : 'gray'}>
        {t(`enums.memberRole.${member.role}`)}
      </Badge>
    )

  const statusBadge = (member: TeamMember) => (
    <Badge size="md" variant={member.status === 'active' ? 'success' : 'warning'} dot>
      {t(member.status === 'active' ? 'dashboard.ui.current' : 'dashboard.ui.invited')}
    </Badge>
  )

  const memberCell = (member: TeamMember) => (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-3 text-sm font-semibold text-ink-3 ring-1 ring-line ring-inset"
      >
        {initials(member.name)}
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
          <span className="[overflow-wrap:anywhere]">{memberName(member, t)}</span>
          {member.isYou ? (
            <Badge size="sm" variant="gray">
              {t('common.you')}
            </Badge>
          ) : null}
        </span>
        <span className="text-sm text-ink-3 tabular-nums">{formatPhone(member.phone)}</span>
      </div>
    </div>
  )

  const removeButton = (member: TeamMember) =>
    canRemove(member) ? (
      <Button
        variant="tertiary"
        size="icon-sm"
        aria-label={`${t('common.remove')} · ${memberName(member, t)}`}
        onClick={() => setPending({ kind: 'remove', member })}
      >
        <UserRoundXIcon aria-hidden="true" strokeWidth={1.75} />
      </Button>
    ) : null

  const columns: DataColumn<TeamMember>[] = [
    {
      id: 'member',
      header: t('dashboard.team.columns.member'),
      className: 'min-w-56',
      cell: memberCell,
    },
    { id: 'role', header: t('dashboard.team.role'), cell: roleCell },
    { id: 'status', header: t('dashboard.common.status'), hideBelow: 'md', cell: statusBadge },
    {
      id: 'joined',
      header: t('dashboard.team.columns.joined'),
      hideBelow: 'lg',
      cell: (member) => (
        <time dateTime={member.joinedAt} className="whitespace-nowrap">
          {member.status === 'invited'
            ? t('dashboard.team.invitedOn', { date: format.date(member.joinedAt) })
            : format.date(member.joinedAt)}
        </time>
      ),
    },
  ]

  const members = query.data ?? []
  const pendingName = pending ? memberName(pending.member, t) : ''

  return (
    <PortalPage
      title="dashboard.meta.team"
      description={t('dashboard.team.description', { name: business.name })}
      actions={canManage ? <InviteDialog business={business} /> : null}
    >
      {!canManage ? (
        <p className="rounded-card border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
          {t('dashboard.team.staffNote')}
        </p>
      ) : null}
      <TableCard
        title={t('dashboard.team.title')}
        badge={
          query.data ? (
            <Badge variant="brand" size="sm" className="tabular-nums">
              {format.number(members.length)}
            </Badge>
          ) : null
        }
      >
        <DataTable
          rows={members}
          columns={columns}
          getRowId={(member) => member.userId}
          getRowLabel={(member) => memberName(member, t)}
          loading={query.isPending}
          error={query.isError}
          onRetry={() => void query.refetch()}
          rowActions={removeButton}
          empty={
            <EmptyState
              variant="plain"
              icon={UsersIcon}
              titleAs="p"
              title={t('dashboard.team.empty')}
              body={t('dashboard.team.emptyBody')}
            />
          }
          mobile={(member) => (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                {memberCell(member)}
                {removeButton(member)}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {roleCell(member)}
                {statusBadge(member)}
              </div>
            </div>
          )}
        />
      </TableCard>
      {pending ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setPending(null)
          }}
          icon={pending.kind === 'remove' ? UserRoundXIcon : UsersIcon}
          tone={pending.kind === 'remove' ? 'error' : 'gray'}
          title={
            pending.kind === 'remove'
              ? t('dashboard.team.removeTitle', { name: pendingName, business: business.name })
              : t('dashboard.team.roleTitle', {
                  name: pendingName,
                  role: t(`enums.memberRole.${pending.role}`),
                })
          }
          description={
            pending.kind === 'remove'
              ? t('dashboard.team.removeBody')
              : `${t('dashboard.team.roleBody')} ${t(`dashboard.team.roleHint.${pending.role}`)}`
          }
          confirmLabel={pending.kind === 'remove' ? t('common.remove') : t('common.confirm')}
          confirmVariant={pending.kind === 'remove' ? 'destructive-solid' : 'primary'}
          onConfirm={async () => {
            const target = { businessId: business.id, userId: pending.member.userId }
            if (pending.kind === 'remove') {
              await remove.mutateAsync(target)
              toast.success(t('dashboard.team.removed', { name: pendingName }))
            } else {
              await change.mutateAsync({ ...target, role: pending.role })
              toast.success(
                t('dashboard.team.roleChanged', {
                  name: pendingName,
                  role: t(`enums.memberRole.${pending.role}`),
                }),
              )
            }
          }}
        />
      ) : null}
    </PortalPage>
  )
}
