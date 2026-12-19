import {
  BadgeCheckIcon,
  ClockIcon,
  FileTextIcon,
  LockIcon,
  PlusIcon,
  ShieldAlertIcon,
  ShieldQuestionIcon,
  Trash2Icon,
  UploadIcon,
  type LucideIcon,
} from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import { FeaturedIcon } from '@/components/data'
import { Panel, PortalPage } from '@/components/data/portal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useFormat, useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useMyVerification, useSubmitVerification } from '@/services/queries'
import type { VerificationOverview } from '@/services/seller-types'
import type { VerificationStatus } from '@/types'
import { useBusinessScope } from '../use-business-scope'

const MAX_DOCUMENTS = 10

const STATUS_LOOK: Record<
  VerificationStatus,
  { icon: LucideIcon; color: 'success' | 'warning' | 'error' | 'gray'; badge: 'success' | 'warning' | 'error' | 'gray' }
> = {
  verified: { icon: BadgeCheckIcon, color: 'success', badge: 'success' },
  pending: { icon: ClockIcon, color: 'warning', badge: 'warning' },
  rejected: { icon: ShieldAlertIcon, color: 'error', badge: 'error' },
  unverified: { icon: ShieldQuestionIcon, color: 'gray', badge: 'gray' },
}

interface DocumentRow {
  key: string
  label: string
  file: File | null
}

function newRow(key: string): DocumentRow {
  return { key, label: '', file: null }
}

function StatusCard({ overview }: { overview: VerificationOverview }) {
  const t = useT()
  const format = useFormat()
  const look = STATUS_LOOK[overview.status]
  const scope = overview.verification.scope
  return (
    <Panel title={t('dashboard.verification.statusTitle')}>
      <div className="flex flex-col gap-5 p-4 md:p-6">
        <div className="flex items-start gap-4">
          <FeaturedIcon icon={look.icon} color={look.color} size="lg" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <Badge variant={look.badge} size="lg" dot>
              {t(`enums.verificationStatus.${overview.status}`)}
            </Badge>
            <p className="text-md font-semibold text-ink [overflow-wrap:anywhere]">{overview.name}</p>
            <p className="text-sm text-ink-3">
              {overview.status === 'pending'
                ? t('dashboard.verification.pendingBody')
                : overview.status === 'rejected'
                  ? t('dashboard.verification.rejectedBody')
                  : overview.status === 'unverified'
                    ? t('dashboard.verification.unverifiedBody')
                    : null}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 rounded-lg bg-surface-2 px-4 py-3">
          <h3 className="text-sm font-semibold text-ink-2">{t('dashboard.verification.scopeTitle')}</h3>
          <p className="text-sm text-ink-2">
            {overview.verification.status === 'verified' && scope
              ? t(`verification.scope.${scope.kind}`, { date: format.dateLong(scope.checkedAt) })
              : t('dashboard.verification.noScope')}
          </p>
        </div>
        <p className="text-sm text-ink-3">{t('dashboard.verification.limits')}</p>
      </div>
    </Panel>
  )
}

function SubmissionCard({ overview }: { overview: VerificationOverview }) {
  const t = useT()
  const format = useFormat()
  const kase = overview.case
  return (
    <Panel
      title={t('dashboard.verification.case.title')}
      action={
        kase ? (
          <Badge
            size="md"
            dot
            variant={
              kase.status === 'approved'
                ? 'success'
                : kase.status === 'rejected'
                  ? 'error'
                  : 'warning'
            }
          >
            {t(`enums.verificationCaseStatus.${kase.status}`)}
          </Badge>
        ) : null
      }
    >
      <div className="flex flex-col gap-5 p-4 md:p-6">
        {kase ? (
          <>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-3">
              <span>{t('dashboard.verification.case.submitted', { date: format.dateLong(kase.createdAt) })}</span>
              {kase.decidedAt ? (
                <span>{t('dashboard.verification.case.decided', { date: format.dateLong(kase.decidedAt) })}</span>
              ) : null}
            </p>
            {kase.decisionNote ? (
              <div className="flex flex-col gap-1 rounded-lg border border-line px-4 py-3">
                <h3 className="text-sm font-semibold text-ink-2">{t('dashboard.verification.case.note')}</h3>
                <p className="text-sm text-ink-2 [overflow-wrap:anywhere]">{kase.decisionNote}</p>
              </div>
            ) : null}
          </>
        ) : null}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-ink-2">{t('dashboard.verification.documents.title')}</h3>
          {overview.documents.length === 0 ? (
            <p className="text-sm text-ink-3">{t('dashboard.verification.documents.empty')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {overview.documents.map((doc, index) => (
                <li
                  key={`${doc.fileName}-${index}`}
                  className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5"
                >
                  <FeaturedIcon icon={FileTextIcon} theme="modern" size="sm" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium text-ink-2 [overflow-wrap:anywhere]">{doc.label}</span>
                    <span className="text-xs text-ink-3 [overflow-wrap:anywhere]">{doc.fileName}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="flex items-start gap-2 text-sm text-ink-3">
            <LockIcon aria-hidden="true" strokeWidth={2} className="mt-0.5 size-4 shrink-0 text-gold-600" />
            {t('dashboard.verification.documents.private')}
          </p>
        </div>
      </div>
    </Panel>
  )
}

function SubmitForm({ overview }: { overview: VerificationOverview }) {
  const t = useT()
  const id = useId()
  const send = useSubmitVerification()
  const [rows, setRows] = useState<DocumentRow[]>(() => [newRow('doc-1')])
  const [error, setError] = useState('')
  const resubmit = Boolean(overview.case)

  const setRow = (key: string, patch: Partial<DocumentRow>) =>
    setRows((list) => list.map((row) => (row.key === key ? { ...row, ...patch } : row)))

  return (
    <Panel
      title={t(resubmit ? 'dashboard.verification.form.resubmitTitle' : 'dashboard.verification.form.title')}
      description={t(
        overview.subjectType === 'business'
          ? 'dashboard.verification.form.business'
          : 'dashboard.verification.form.user',
      )}
    >
      <form
        noValidate
        className="flex flex-col gap-5 p-4 md:p-6"
        onSubmit={(event) => {
          event.preventDefault()
          const invalid = rows.some(
            (row) => row.label.trim().length < 2 || row.label.trim().length > 80 || !row.file,
          )
          if (invalid) {
            setError(t('dashboard.verification.form.invalid'))
            return
          }
          setError('')
          send.mutate(
            {
              subjectType: overview.subjectType,
              subjectId: overview.subjectId,
              documents: rows.map((row) => ({ label: row.label.trim(), fileName: row.file!.name })),
            },
            {
              onSuccess: () => {
                toast.success(t('dashboard.verification.form.submitted'))
                setRows([newRow(`doc-${Date.now()}`)])
              },
              onError: (err) => setError(t(apiErrorKey(err))),
            },
          )
        }}
      >
        <p className="rounded-lg bg-gold-50 px-3 py-2 text-sm text-gold-700 ring-1 ring-gold-200 ring-inset">
          {t('dashboard.ui.demoFiles')}
        </p>
        <ol className="flex flex-col gap-4">
          {rows.map((row, index) => (
            <li key={row.key} className="flex flex-col gap-3 rounded-lg border border-line p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink-2">
                  {t('dashboard.verification.form.document', { index: index + 1 })}
                </span>
                {rows.length > 1 ? (
                  <Button
                    type="button"
                    variant="tertiary"
                    size="icon-sm"
                    aria-label={t('dashboard.verification.form.remove', { index: index + 1 })}
                    onClick={() => setRows((list) => list.filter((r) => r.key !== row.key))}
                  >
                    <Trash2Icon aria-hidden="true" strokeWidth={1.75} />
                  </Button>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-${row.key}-label`} className="text-sm font-medium text-ink-2">
                  {t('dashboard.verification.form.label')}
                </label>
                <Input
                  id={`${id}-${row.key}-label`}
                  value={row.label}
                  maxLength={80}
                  placeholder={t('dashboard.verification.form.labelPlaceholder')}
                  onChange={(event) => setRow(row.key, { label: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-${row.key}-file`} className="text-sm font-medium text-ink-2">
                  {t('dashboard.verification.form.file')}
                </label>
                <Input
                  id={`${id}-${row.key}-file`}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="h-auto py-1.5"
                  onChange={(event) => setRow(row.key, { file: event.target.files?.[0] ?? null })}
                />
              </div>
            </li>
          ))}
        </ol>
        {rows.length < MAX_DOCUMENTS ? (
          <Button
            type="button"
            variant="secondary"
            className="self-start"
            onClick={() => setRows((list) => [...list, newRow(`doc-${Date.now()}-${list.length}`)])}
          >
            <PlusIcon aria-hidden="true" />
            {t('dashboard.verification.form.add')}
          </Button>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end border-t border-line pt-4">
          <Button type="submit" loading={send.isPending}>
            <UploadIcon aria-hidden="true" />
            {t('dashboard.ui.send')}
          </Button>
        </div>
      </form>
    </Panel>
  )
}

export default function VerificationPage() {
  const t = useT()
  const business = useBusinessScope()
  const query = useMyVerification(business?.id)
  const overview = query.data
  const name = overview?.name ?? business?.name ?? ''
  const showForm = Boolean(overview?.canSubmit && overview.status !== 'verified')

  return (
    <PortalPage
      title="dashboard.meta.verification"
      description={name ? t('dashboard.verification.description', { name }) : undefined}
      queries={[query]}
    >
      {overview ? (
        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-2">
          <StatusCard overview={overview} />
          {showForm ? <SubmitForm overview={overview} /> : <SubmissionCard overview={overview} />}
          {showForm ? <SubmissionCard overview={overview} /> : null}
          {!overview.canSubmit && overview.status !== 'pending' && overview.status !== 'verified' ? (
            <p className="rounded-card border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
              {t('dashboard.verification.cannotSubmit')}
            </p>
          ) : null}
        </div>
      ) : null}
    </PortalPage>
  )
}
