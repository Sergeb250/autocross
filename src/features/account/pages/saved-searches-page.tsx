import { zodResolver } from '@hookform/resolvers/zod'
import {
  BellRingIcon,
  BookmarkIcon,
  CarFrontIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  Trash2Icon,
  WrenchIcon,
} from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import {
  ConfirmDialog,
  DataTable,
  FeaturedIcon,
  FilterSelect,
  TableCard,
  type DataColumn,
} from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { useSearchNames } from '@/components/filters'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useFormat, useT, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import {
  useDeleteSavedSearch,
  useMarkSavedSearchViewed,
  useSavedSearches,
  useUpdateSavedSearch,
} from '@/services/queries'
import type { SavedSearchView } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'
import { searchFilterLabels } from '../lib/search-summary'
import { LINK_HIT_AREA } from '../lib/styles'

type Category = 'all' | 'car' | 'part'

/** /account/saved-searches: label, filter summary, new matches, alerts, run, rename and delete. */
export default function SavedSearchesPage() {
  const t = useT()
  usePageTitle(t('shell.accountNav.savedSearches'))
  const role = useAppStore((s) => s.session.role)

  return (
    <AccountPageShell
      title={t('shell.accountNav.savedSearches')}
      description={t('account.savedSearches.intro')}
    >
      {role === 'visitor' ? (
        <SignInPrompt
          icon={BookmarkIcon}
          intent="savedSearch"
          title={t('account.savedSearches.visitorTitle')}
          body={t('account.savedSearches.visitorBody')}
        />
      ) : (
        <SavedSearchTable />
      )}
    </AccountPageShell>
  )
}

function SavedSearchTable() {
  const t = useT()
  const format = useFormat()
  const names = useSearchNames()
  const searches = useSavedSearches()
  const [category, setCategory] = React.useState<Category>('all')
  const [renaming, setRenaming] = React.useState<SavedSearchView | null>(null)
  const [deleting, setDeleting] = React.useState<SavedSearchView | null>(null)
  const remove = useDeleteSavedSearch()

  const all = searches.data ?? []
  const rows = category === 'all' ? all : all.filter((s) => s.category === category)
  const summary = (search: SavedSearchView) => {
    const labels = searchFilterLabels(search.category, search.query, names, t, format)
    return labels.length > 0 ? labels.join(' · ') : t('account.savedSearches.noFilters')
  }

  const columns: DataColumn<SavedSearchView>[] = [
    {
      id: 'search',
      header: t('account.savedSearches.columns.search'),
      sortValue: (row) => row.label.toLowerCase(),
      className: 'w-full min-w-56 whitespace-normal',
      cell: (row) => <SearchCell search={row} summary={summary(row)} inlineBadge />,
    },
    {
      id: 'new',
      header: t('account.savedSearches.columns.newMatches'),
      hideBelow: 'xl',
      sortValue: (row) => row.newMatchCount,
      cell: (row) => <NewMatches count={row.newMatchCount} />,
    },
    {
      id: 'total',
      header: t('account.savedSearches.columns.total'),
      numeric: true,
      hideBelow: 'xl',
      sortValue: (row) => row.totalCount,
      cell: (row) => format.number(row.totalCount),
    },
    {
      id: 'alerts',
      header: t('account.savedSearches.columns.alerts'),
      cell: (row) => <AlertsSwitch search={row} />,
    },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <TableCard
        toolbar={
          all.length > 0 ? (
            <>
              <FilterSelect<Category>
                label={t('account.savedSearches.category')}
                value={category}
                onChange={setCategory}
                options={[
                  { value: 'all', label: t('ui.filters.all') },
                  { value: 'car', label: t('nav.cars') },
                  { value: 'part', label: t('nav.parts') },
                ]}
              />
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-3 md:ml-auto">
                <BellRingIcon aria-hidden="true" className="size-4 text-gray-400" />
                <span>{t('account.savedSearches.alertsHint')}</span>
                <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
                  <Link to="/account/settings">{t('account.savedSearches.alertsLink')}</Link>
                </Button>
              </p>
            </>
          ) : null
        }
      >
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.label}
          loading={searches.isPending}
          error={searches.isError}
          onRetry={() => searches.refetch()}
          caption={t('account.savedSearches.caption')}
          filtered={category !== 'all'}
          onClearFilters={() => setCategory('all')}
          empty={
            category === 'all' ? (
              <EmptyState
                variant="plain"
                icon={BookmarkIcon}
                title={t('account.savedSearches.emptyTitle')}
                body={t('account.savedSearches.emptyBody')}
                actions={
                  <>
                    <Button asChild>
                      <Link to="/cars">{t('account.favorites.browseCars')}</Link>
                    </Button>
                    <Button asChild variant="secondary">
                      <Link to="/parts">{t('account.favorites.browseParts')}</Link>
                    </Button>
                  </>
                }
              />
            ) : undefined
          }
          rowActions={(row) => (
            <RowActions search={row} onRename={setRenaming} onDelete={setDeleting} />
          )}
          mobile={(row) => (
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <SearchCell search={row} summary={summary(row)} />
                <ActionsMenu search={row} onRename={setRenaming} onDelete={setDeleting} />
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-3">
                <NewMatches count={row.newMatchCount} />
                <span>
                  {t('account.savedSearches.total', { count: row.totalCount })}
                  {' · '}
                  {t('account.savedSearches.savedOn', { date: format.date(row.createdAt) })}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AlertsSwitch search={row} />
                  <span className="text-sm font-medium text-ink-2">
                    {t('account.savedSearches.alerts')}
                  </span>
                </div>
                <RunButton search={row} />
              </div>
            </div>
          )}
        />
      </TableCard>

      <RenameDialog search={renaming} onClose={() => setRenaming(null)} />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        icon={Trash2Icon}
        tone="error"
        title={t('account.savedSearches.deleteTitle')}
        description={
          deleting ? t('account.savedSearches.deleteBody', { label: deleting.label }) : undefined
        }
        confirmLabel={t('account.savedSearches.delete')}
        confirmVariant="destructive-solid"
        onConfirm={async () => {
          if (!deleting) return
          await remove.mutateAsync(deleting.id)
          toast(t('account.savedSearches.deleted'))
        }}
      />
    </div>
  )
}

function SearchCell({
  search,
  summary,
  inlineBadge = false,
}: {
  search: SavedSearchView
  summary: string
  /** the new-match badge under the summary where the table has no column for it (below 1280px) */
  inlineBadge?: boolean
}) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <FeaturedIcon icon={search.category === 'car' ? CarFrontIcon : WrenchIcon} size="sm" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">{search.label}</p>
        <p className="line-clamp-2 text-sm text-ink-3 [overflow-wrap:anywhere]">{summary}</p>
        {inlineBadge && search.newMatchCount > 0 ? (
          <div className="mt-1 xl:hidden">
            <NewMatches count={search.newMatchCount} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

function NewMatches({ count }: { count: number }) {
  const t = useT()
  if (count === 0) return <span className="text-sm text-ink-3">{t('account.savedSearches.noNew')}</span>
  return (
    <Badge variant="brand" size="sm" dot className="tabular-nums">
      {t('account.savedSearches.newMatches', { count })}
    </Badge>
  )
}

function AlertsSwitch({ search }: { search: SavedSearchView }) {
  const t = useT()
  const update = useUpdateSavedSearch()
  const checked =
    update.isPending && update.variables?.alertEnabled !== undefined
      ? update.variables.alertEnabled
      : search.alertEnabled

  const toggle = (next: boolean) =>
    update.mutate(
      { id: search.id, alertEnabled: next },
      {
        onSuccess: () =>
          toast(
            t(next ? 'account.savedSearches.alertsOn' : 'account.savedSearches.alertsOff', {
              label: search.label,
            }),
          ),
        onError: (error) => toast.error(t(apiErrorKey(error))),
      },
    )

  return (
    <Switch
      checked={checked}
      onCheckedChange={toggle}
      disabled={update.isPending}
      aria-label={t('account.savedSearches.alertsFor', { label: search.label })}
    />
  )
}

function RunButton({ search }: { search: SavedSearchView }) {
  const t = useT()
  const markViewed = useMarkSavedSearchViewed()
  return (
    <Button asChild variant="secondary" size="sm">
      <Link
        to={search.href}
        aria-label={t('account.savedSearches.runLabel', { label: search.label })}
        onClick={() => markViewed.mutate(search.id)}
      >
        {t('account.savedSearches.run')}
      </Link>
    </Button>
  )
}

interface RowActionProps {
  search: SavedSearchView
  onRename: (search: SavedSearchView) => void
  onDelete: (search: SavedSearchView) => void
}

function RowActions(props: RowActionProps) {
  return (
    <>
      <RunButton search={props.search} />
      <ActionsMenu {...props} />
    </>
  )
}

function ActionsMenu({ search, onRename, onDelete }: RowActionProps) {
  const t = useT()
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="tertiary"
          size="icon-sm"
          aria-label={t('account.savedSearches.actionsFor', { label: search.label })}
          className="shrink-0"
        >
          <EllipsisVerticalIcon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onRename(search)}>
          <PencilIcon aria-hidden="true" />
          {t('account.savedSearches.rename')}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(search)}>
          <Trash2Icon aria-hidden="true" />
          {t('account.savedSearches.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function renameSchema(t: TFunction) {
  return z.object({
    label: z
      .string()
      .trim()
      .min(1, t('validation.required'))
      .max(80, t('validation.maxLength', { count: 80 })),
  })
}

function RenameDialog({
  search,
  onClose,
}: {
  search: SavedSearchView | null
  onClose: () => void
}) {
  const t = useT()
  return (
    <Dialog
      open={search !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <FeaturedIcon icon={PencilIcon} theme="modern" size="lg" className="mb-3" />
          <DialogTitle>{t('account.savedSearches.renameTitle')}</DialogTitle>
          <DialogDescription>{t('account.savedSearches.renameBody')}</DialogDescription>
        </DialogHeader>
        {search ? <RenameForm key={search.id} search={search} onDone={onClose} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function RenameForm({ search, onDone }: { search: SavedSearchView; onDone: () => void }) {
  const t = useT()
  const update = useUpdateSavedSearch()
  const form = useForm<{ label: string }>({
    resolver: zodResolver(React.useMemo(() => renameSchema(t), [t])),
    defaultValues: { label: search.label },
  })

  const submit = async ({ label }: { label: string }) => {
    try {
      await update.mutateAsync({ id: search.id, label })
      toast(t('account.savedSearches.renamed'))
      onDone()
    } catch (error) {
      form.setError('label', { message: t(apiErrorKey(error)) })
    }
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
        <FormField
          control={form.control}
          name="label"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('account.savedSearches.nameLabel')}</FormLabel>
              <FormControl>
                <Input maxLength={80} autoFocus {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={onDone}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" loading={update.isPending}>
            {t('common.save')}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
