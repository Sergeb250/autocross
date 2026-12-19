import { CarFrontIcon, FilePenLineIcon, PlusIcon, Trash2Icon, WrenchIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog, DataTable, TableCard, type DataColumn } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { useDeleteDraft, useDrafts } from '@/services/queries'
import type { ListingDraft } from '@/types'
import { draftTitle, stepsOf } from '@/features/sell/steps'
import { useBusinessScope } from '../use-business-scope'

function resumeHref(draft: ListingDraft): string {
  const base = draft.listingId
    ? `/sell/${draft.listingType}/${draft.listingId}/edit`
    : `/sell/${draft.listingType}`
  return `${base}?draft=${encodeURIComponent(draft.id)}`
}

function DraftProgress({ draft }: { draft: ListingDraft }) {
  const t = useT()
  const steps = stepsOf(draft.listingType)
  const index = Math.min(Math.max(draft.step, 0), steps.length - 1)
  const pct = Math.round(((index + 1) / steps.length) * 100)
  return (
    <div className="flex min-w-40 flex-col gap-1.5">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={t('dashboard.drafts.columns.progress')}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-3"
      >
        <div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-ink-3">
        {t('dashboard.drafts.step', {
          current: index + 1,
          total: steps.length,
          step: t(`sell.steps.${steps[index]!}`),
        })}
      </span>
    </div>
  )
}

function DraftName({ draft }: { draft: ListingDraft }) {
  const t = useT()
  const Icon = draft.listingType === 'car' ? CarFrontIcon : WrenchIcon
  const name = draftTitle(draft.values) || t('dashboard.drafts.untitled')
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-ink-3 ring-1 ring-line ring-inset">
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <Link
          to={resumeHref(draft)}
          className="w-fit max-w-full rounded-xs text-sm font-semibold text-ink [overflow-wrap:anywhere] hover:underline hover:underline-offset-4"
        >
          {name}
        </Link>
        <span className="flex flex-wrap items-center gap-2">
          <Badge size="sm" variant="gray">
            {t(draft.listingType === 'car' ? 'dashboard.common.car' : 'dashboard.common.part')}
          </Badge>
          {draft.listingId ? (
            <span className="text-xs text-ink-3">{t('dashboard.drafts.editing')}</span>
          ) : null}
        </span>
      </div>
    </div>
  )
}

export default function DraftsPage() {
  const t = useT()
  const format = useFormat()
  const business = useBusinessScope()
  const drafts = useDrafts()
  const remove = useDeleteDraft()
  const [deleting, setDeleting] = useState<ListingDraft | null>(null)
  const search = business ? `?business=${encodeURIComponent(business.id)}` : ''
  const rows = drafts.data ?? []

  const actions = (draft: ListingDraft) => (
    <>
      <Button asChild variant="secondary" size="sm">
        <Link to={resumeHref(draft)}>{t('dashboard.drafts.resume')}</Link>
      </Button>
      <Button
        variant="tertiary"
        size="icon-sm"
        aria-label={`${t('common.delete')} · ${draftTitle(draft.values) || t('dashboard.drafts.untitled')}`}
        onClick={() => setDeleting(draft)}
      >
        <Trash2Icon aria-hidden="true" strokeWidth={1.75} />
      </Button>
    </>
  )

  const columns: DataColumn<ListingDraft>[] = [
    {
      id: 'draft',
      header: t('dashboard.drafts.columns.draft'),
      className: 'min-w-60',
      cell: (draft) => <DraftName draft={draft} />,
    },
    {
      id: 'progress',
      header: t('dashboard.drafts.columns.progress'),
      hideBelow: 'md',
      cell: (draft) => <DraftProgress draft={draft} />,
    },
    {
      id: 'saved',
      header: t('dashboard.drafts.columns.saved'),
      cell: (draft) => (
        <time dateTime={draft.updatedAt} title={format.dateTime(draft.updatedAt)} className="whitespace-nowrap">
          {format.relative(draft.updatedAt)}
        </time>
      ),
    },
  ]

  return (
    <PortalPage title="dashboard.meta.drafts" description={t('dashboard.drafts.description')}>
      <TableCard
        title={t('dashboard.drafts.title')}
        badge={
          drafts.data ? (
            <Badge variant="brand" size="sm" className="tabular-nums">
              {format.number(rows.length)}
            </Badge>
          ) : null
        }
        actions={
          <>
            <Button asChild variant="secondary">
              <Link to={`/sell/car${search}`}>
                <PlusIcon aria-hidden="true" />
                {t('dashboard.common.addCar')}
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to={`/sell/part${search}`}>
                <PlusIcon aria-hidden="true" />
                {t('dashboard.common.addPart')}
              </Link>
            </Button>
          </>
        }
      >
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(draft) => draft.id}
          getRowLabel={(draft) => draftTitle(draft.values) || t('dashboard.drafts.untitled')}
          loading={drafts.isPending}
          error={drafts.isError}
          onRetry={() => void drafts.refetch()}
          rowActions={actions}
          empty={
            <EmptyState
              variant="plain"
              icon={FilePenLineIcon}
              titleAs="p"
              title={t('dashboard.drafts.empty')}
              body={t('dashboard.drafts.emptyBody')}
            />
          }
          mobile={(draft) => (
            <div className="flex flex-col gap-3">
              <DraftName draft={draft} />
              <DraftProgress draft={draft} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <time dateTime={draft.updatedAt} className="text-sm text-ink-3">
                  {t('time.draftSaved', { time: format.relative(draft.updatedAt) })}
                </time>
                <div className="flex items-center gap-1">{actions(draft)}</div>
              </div>
            </div>
          )}
        />
      </TableCard>
      {deleting ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setDeleting(null)
          }}
          icon={Trash2Icon}
          tone="error"
          title={t('dashboard.drafts.deleteTitle')}
          description={t('dashboard.drafts.deleteBody', {
            name: draftTitle(deleting.values) || t('dashboard.drafts.untitled'),
          })}
          confirmLabel={t('common.delete')}
          confirmVariant="destructive-solid"
          onConfirm={async () => {
            await remove.mutateAsync(deleting.id)
            toast.success(t('dashboard.drafts.deleted'))
          }}
        />
      ) : null}
    </PortalPage>
  )
}
