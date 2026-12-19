import { useAdminAccess } from '../components/use-admin-access'
import { useState } from 'react'
import { Link } from 'react-router'
import { Choice, Field, Decision, PortalPage, Records, Row, Tag } from '@/components/data/portal'
import { Textarea } from '@/components/ui/textarea'
import { useT, useFormat } from '@/lib/i18n'
import { useReports, useResolveReport } from '@/services/queries'
import type { ReportAction } from '@/types'

export default function ReportsPage() {
  const t = useT(),
    f = useFormat(),
    query = useReports(),
    save = useResolveReport()
  const access = useAdminAccess()
  const [status, setStatus] = useState('')
  return (
    <PortalPage title="admin.meta.reports" queries={[query]}>
      <Records
        key={status}
        items={(query.data ?? []).filter((r) => !status || r.status === status)}
        search={(r) =>
          [
            r.listing?.ref,
            r.listing?.title,
            r.note,
            r.reporter?.name,
            t(`enums.reportReason.${r.reason}`),
          ].join(' ')
        }
        tools={
          <Choice
            label={t('dashboard.ui.status')}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              ['', t('common.all')],
              ...(['open', 'reviewing', 'actioned', 'dismissed'] as const).map(
                (v) => [v, t(`enums.reportStatus.${v}`)] as const,
              ),
            ]}
          />
        }
        render={(r) => (
          <Row
            key={r.id}
            media={r.listing?.thumbnail}
            title={
              r.listing ? (
                <Link className="hover:underline" to={r.listing.href}>
                  {r.listing.title} ↗
                </Link>
              ) : (
                r.listingId
              )
            }
            sub={
              <>
                <p>
                  {f.date(r.createdAt)} · {t(`enums.reportReason.${r.reason}`)} ·{' '}
                  {r.reporter?.name ?? t('dashboard.ui.anonymous')}
                </p>
                {r.note}
                <p>{r.resolution?.note}</p>
              </>
            }
          >
            <Tag tone={r.resolution ? 'neutral' : 'warning'}>
              {t(`enums.reportStatus.${r.status}`)}
            </Tag>
            {access.can('reports.resolve') && !r.resolution && (
              <Decision
                label={t('dashboard.ui.actions')}
                title={r.listing?.ref ?? r.listingId}
                submit={(data) =>
                  save.mutateAsync({
                    id: r.id,
                    action: data.get('action') as ReportAction,
                    note: String(data.get('note')),
                  })
                }
              >
                <p>{r.note}</p>
                <Choice
                  required
                  name="action"
                  label={t('admin.ui.decision')}
                  options={[
                    ['', t('dashboard.ui.select')],
                    ['dismissed', t('admin.ui.dismiss')],
                    ['seller_warned', t('admin.ui.warn')],
                    ['taken_down', t('admin.ui.takeDown')],
                  ]}
                />
                <Field label={t('admin.ui.note')}>
                  <Textarea name="note" required maxLength={1000} />
                </Field>
              </Decision>
            )}
          </Row>
        )}
      />
    </PortalPage>
  )
}
