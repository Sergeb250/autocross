import { ChevronRightIcon, ScrollTextIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  DataTable,
  DescriptionList,
  FilterSelect,
  SearchField,
  TableCard,
  TablePagination,
  type DataColumn,
} from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useFormat, useT } from '@/lib/i18n'
import type { AuditQuery } from '@/services/admin/audit'
import type { AdminAuditRow } from '@/services/admin/types'
import { useAuditFacets, useAuditLog, useSecurityLog } from '@/services/queries'
import type { AuditAction, AuditTargetType } from '@/types'
import { useAuditLabels } from './labels'
import { CountBadge } from './ui'

/** The value after it stopped changing for `ms` (search boxes that call a service). */
function useDebounced<T>(value: T, ms = 250): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return settled
}

const ALL = 'all'

const SECURITY_TONE: Partial<Record<AuditAction, 'warning' | 'error' | 'brand'>> = {
  'user.suspended': 'error',
  'business.suspended': 'error',
  'listing.taken_down': 'error',
  'listing.rejected': 'error',
  'listing.private_viewed': 'brand',
  'verification.document_opened': 'brand',
  'user.role_changed': 'warning',
  'staff.permissions_changed': 'warning',
  'staff.invited': 'warning',
  'settings.sensitive_updated': 'warning',
}

/**
 * Audit entries with filters (search, actor, action, target type, date range), 50 per page from
 * the service, and a slide-out with the full entry. `scope` 'security' reads the owner's security
 * log (sensitive actions only).
 */
export function AuditTable({ scope }: { scope: 'audit' | 'security' }) {
  const t = useT()
  const f = useFormat()
  const labels = useAuditLabels()
  const [search, setSearch] = useState('')
  const [actor, setActor] = useState(ALL)
  const [action, setAction] = useState(ALL)
  const [target, setTarget] = useState(ALL)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<AdminAuditRow | null>(null)
  const q = useDebounced(search.trim())

  const params: AuditQuery = useMemo(
    () => ({
      ...(q ? { q } : {}),
      ...(actor !== ALL ? { actorUserId: actor } : {}),
      ...(action !== ALL ? { action: action as AuditAction } : {}),
      ...(target !== ALL ? { targetType: target as AuditTargetType } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      page,
    }),
    [q, actor, action, target, from, to, page],
  )
  const auditQuery = useAuditLog(params, scope === 'audit')
  const securityQuery = useSecurityLog(params, scope === 'security')
  const query = scope === 'audit' ? auditQuery : securityQuery
  const facets = useAuditFacets(scope)

  const filtered =
    Boolean(q) || actor !== ALL || action !== ALL || target !== ALL || Boolean(from) || Boolean(to)
  const clear = () => {
    setSearch('')
    setActor(ALL)
    setAction(ALL)
    setTarget(ALL)
    setFrom('')
    setTo('')
    setPage(1)
  }
  const reset =
    <V,>(setter: (value: V) => void) =>
    (value: V) => {
      setter(value)
      setPage(1)
    }

  const rows = query.data?.data ?? []
  const meta = query.data?.meta
  const pageCount = meta ? Math.max(1, Math.ceil(meta.total / meta.pageSize)) : 1

  const columns: DataColumn<AdminAuditRow>[] = [
    {
      id: 'time',
      header: t('admin.audit.columns.time'),
      cell: (row) => (
        <div className="whitespace-nowrap">
          <p className="text-sm text-ink-2 tabular-nums">{f.dateTime(row.createdAt)}</p>
          <p className="text-sm text-ink-3">{f.relative(row.createdAt)}</p>
        </div>
      ),
    },
    {
      id: 'actor',
      header: t('admin.audit.columns.actor'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">{labels.actorName(row.actor)}</p>
          {row.actor.kind === 'user' && row.actor.role ? (
            <p className="text-sm text-ink-3">{t(`enums.role.${row.actor.role}`)}</p>
          ) : null}
        </div>
      ),
    },
    {
      id: 'action',
      header: t('admin.audit.columns.action'),
      cell: (row) => (
        <Badge variant={SECURITY_TONE[row.action] ?? 'gray'} size="sm">
          {labels.action(row.action)}
        </Badge>
      ),
    },
    {
      id: 'target',
      header: t('admin.audit.columns.target'),
      cell: (row) => (
        <div className="max-w-72 min-w-0">
          <p className="text-sm text-ink-3">{labels.targetType(row.targetType)}</p>
          <p className="line-clamp-2 text-sm font-medium [overflow-wrap:anywhere] text-ink">
            {row.targetType === 'translation' ? (
              <span className="font-mono text-xs">{row.targetId}</span>
            ) : (
              labels.target(row)
            )}
          </p>
        </div>
      ),
    },
    {
      id: 'reason',
      header: t('admin.audit.columns.reason'),
      hideBelow: 'lg',
      cell: (row) =>
        row.reason ? (
          <p className="line-clamp-2 max-w-80 text-sm [overflow-wrap:anywhere] text-ink-2">
            {row.reason}
          </p>
        ) : (
          <span className="text-sm text-ink-3">—</span>
        ),
    },
  ]

  const actorOptions = [
    { value: ALL, label: t('admin.audit.filters.allActors') },
    ...(facets.data?.actors ?? []).map((a) => ({
      value: a.id,
      label: a.id === 'system' ? t('admin.common.system') : a.name,
    })),
  ]
  const actionOptions = [
    { value: ALL, label: t('admin.audit.filters.allActions') },
    ...(facets.data?.actions ?? []).map((a) => ({ value: a, label: labels.action(a) })),
  ]
  const targetOptions = [
    { value: ALL, label: t('admin.audit.filters.allTargets') },
    ...(facets.data?.targetTypes ?? []).map((type) => ({
      value: type,
      label: labels.targetType(type),
    })),
  ]

  return (
    <>
      <TableCard
        title={t(scope === 'security' ? 'admin.security.tableTitle' : 'admin.audit.tableTitle')}
        badge={<CountBadge count={meta?.total} />}
        toolbar={
          <>
            <SearchField
              value={search}
              onChange={reset(setSearch)}
              label={t('admin.audit.search')}
            />
            <FilterSelect
              label={t('admin.audit.filters.actor')}
              value={actor}
              onChange={reset(setActor)}
              options={actorOptions}
            />
            <FilterSelect
              label={t('admin.audit.filters.action')}
              value={action}
              onChange={reset(setAction)}
              options={actionOptions}
            />
            <FilterSelect
              label={t('admin.audit.filters.target')}
              value={target}
              onChange={reset(setTarget)}
              options={targetOptions}
            />
            <div className="grid min-w-0 grid-cols-2 gap-3 md:flex md:items-center">
              <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-ink-3 md:flex-row md:items-center md:gap-2">
                {t('admin.audit.filters.from')}
                <Input
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(event) => reset(setFrom)(event.target.value)}
                  className="md:w-40"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-ink-3 md:flex-row md:items-center md:gap-2">
                {t('admin.audit.filters.to')}
                <Input
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(event) => reset(setTo)(event.target.value)}
                  className="md:w-40"
                />
              </label>
            </div>
            {filtered ? (
              <Button variant="link-gray" onClick={clear} className="md:ml-auto">
                {t('admin.audit.filters.clear')}
              </Button>
            ) : null}
          </>
        }
      >
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => `${labels.action(row.action)} · ${labels.target(row)}`}
          pageSize={0}
          loading={query.isPending}
          error={query.isError}
          onRetry={() => void query.refetch()}
          caption={t(scope === 'security' ? 'admin.security.tableTitle' : 'admin.audit.tableTitle')}
          empty={
            <EmptyState
              variant="plain"
              icon={ScrollTextIcon}
              titleAs="p"
              title={t('admin.audit.emptyTitle')}
              body={t('admin.audit.emptyBody')}
              actions={
                filtered ? (
                  <Button variant="secondary" onClick={clear}>
                    {t('admin.audit.filters.clear')}
                  </Button>
                ) : null
              }
            />
          }
          isRowActive={(row) => row.id === open?.id}
          rowActions={(row) => (
            <Button
              variant="tertiary"
              size="icon-sm"
              aria-label={`${t('admin.audit.open')}: ${labels.action(row.action)}`}
              onClick={() => setOpen(row)}
            >
              <ChevronRightIcon aria-hidden="true" />
            </Button>
          )}
          mobile={(row) => (
            <button
              type="button"
              onClick={() => setOpen(row)}
              className="flex w-full min-w-0 cursor-pointer flex-col gap-1.5 text-left"
            >
              <span className="flex flex-wrap items-center gap-2">
                <Badge variant={SECURITY_TONE[row.action] ?? 'gray'} size="sm">
                  {labels.action(row.action)}
                </Badge>
                <span className="text-sm text-ink-3">{f.relative(row.createdAt)}</span>
              </span>
              <span className="text-sm font-medium [overflow-wrap:anywhere] text-ink">
                {row.targetType === 'translation' ? row.targetId : labels.target(row)}
              </span>
              <span className="text-sm text-ink-3">{labels.actorName(row.actor)}</span>
              {row.reason ? (
                <span className="line-clamp-2 text-sm [overflow-wrap:anywhere] text-ink-2">
                  {row.reason}
                </span>
              ) : null}
            </button>
          )}
        />
        <TablePagination page={meta?.page ?? page} pageCount={pageCount} onPageChange={setPage} />
      </TableCard>

      <Sheet open={open !== null} onOpenChange={(next) => (next ? null : setOpen(null))}>
        <SheetContent side="right">{open ? <AuditEntryDetail row={open} /> : null}</SheetContent>
      </Sheet>
    </>
  )
}

function AuditEntryDetail({ row }: { row: AdminAuditRow }) {
  const t = useT()
  const f = useFormat()
  const labels = useAuditLabels()
  const meta = Object.entries(row.meta ?? {})
  return (
    <>
      <SheetHeader>
        <SheetTitle>{labels.action(row.action)}</SheetTitle>
        <SheetDescription>{f.dateTime(row.createdAt)}</SheetDescription>
      </SheetHeader>
      <SheetBody className="flex flex-col gap-6">
        <DescriptionList
          columns={1}
          items={[
            {
              label: t('admin.audit.detail.actor'),
              value:
                row.actor.kind === 'user' && row.actor.role
                  ? `${labels.actorName(row.actor)} · ${t(`enums.role.${row.actor.role}`)}`
                  : labels.actorName(row.actor),
            },
            {
              label: t('admin.audit.detail.target'),
              value: `${labels.targetType(row.targetType)} · ${
                row.targetType === 'translation' ? row.targetId : labels.target(row)
              }`,
            },
            {
              label: t('admin.audit.detail.reason'),
              value: row.reason ?? t('admin.audit.detail.noReason'),
            },
            { label: t('admin.audit.detail.when'), value: f.dateTime(row.createdAt) },
          ]}
        />
        {meta.length > 0 ? (
          <section className="flex flex-col gap-2 border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-ink">{t('admin.audit.detail.details')}</h3>
            <dl className="grid gap-x-4 gap-y-2 rounded-card bg-surface-2 p-4 font-mono text-xs [overflow-wrap:anywhere] sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
              {meta.map(([key, value]) => (
                <div key={key} className="contents">
                  <dt className="text-ink-3">{key}</dt>
                  <dd className="text-ink-2">{String(value)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
        <p className="font-mono text-xs text-ink-3">
          {t('admin.audit.detail.entryId')}: {row.id}
        </p>
      </SheetBody>
    </>
  )
}
