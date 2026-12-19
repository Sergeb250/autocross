import { useAdminAccess } from '../components/use-admin-access'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  Choice,
  Field,
  Modal,
  PortalPage,
  Records,
  Row,
  SaveForm,
  Tag,
} from '@/components/data/portal'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useT, useFormat } from '@/lib/i18n'
import {
  useVerificationCases,
  useDecideVerification,
  useOpenVerificationDocument,
} from '@/services/queries'
import type { AdminVerificationRow, VerificationDecision } from '@/services/admin/types'

export default function VerificationPage() {
  const t = useT(),
    f = useFormat(),
    query = useVerificationCases()
  return (
    <PortalPage title="admin.meta.verification" queries={[query]}>
      <Records
        items={query.data ?? []}
        search={(v) =>
          [v.subject.name, v.subject.owner.name, v.subject.district, v.status].join(' ')
        }
        render={(v) => (
          <Row
            key={v.id}
            title={v.subject.name}
            sub={[v.subject.owner.name, v.subject.district, f.date(v.createdAt), v.decisionNote]
              .filter(Boolean)
              .join(' · ')}
          >
            <Tag
              tone={
                v.status === 'pending'
                  ? 'warning'
                  : v.status === 'approved'
                    ? 'positive'
                    : 'neutral'
              }
            >
              {t(`enums.verificationCaseStatus.${v.status}`)}
            </Tag>
            <Modal label={t('dashboard.ui.documents')} title={v.subject.name}>
              {(close) => <CheckCase item={v} close={close} />}
            </Modal>
          </Row>
        )}
      />
    </PortalPage>
  )
}
function CheckCase({ item, close }: { item: AdminVerificationRow; close: () => void }) {
  const t = useT(),
    f = useFormat(),
    save = useDecideVerification(),
    open = useOpenVerificationDocument()
  const [action, setAction] = useState('')
  const access = useAdminAccess()
  const allowed = access.can('verification.decide')
  return (
    <>
      <p>
        {item.subject.phone} · {item.subject.owner.name}
      </p>
      <p className="text-small text-muted">{t('dashboard.ui.demoFiles')}</p>
      {item.documents.map((d, index) => (
        <div key={index} className="space-y-2">
          <p className="wrap-anywhere">
            {d.label} · {d.fileName}
          </p>
          <Button
            size="sm"
            variant="secondary"
            disabled={!access.can('verification.documents')}
            loading={open.isPending}
            onClick={() =>
              open.mutate(
                { caseId: item.id, index },
                { onError: () => toast.error(t('dashboard.ui.error')) },
              )
            }
          >
            {t('admin.ui.document')}
          </Button>
          {open.data && open.variables?.index === index && (
            <p className="text-small">
              {open.data.fileName} · {t('admin.ui.until')} {f.time(open.data.expiresAt)}
            </p>
          )}
        </div>
      ))}
      {allowed && (item.status === 'pending' || item.status === 'more_info') && (
        <SaveForm
          close={close}
          label={t('common.confirm')}
          disabled={!action}
          submit={(data) =>
            save.mutateAsync({
              caseId: item.id,
              decision: action as VerificationDecision,
              note: String(data.get('note')),
            })
          }
        >
          <Choice
            label={t('admin.ui.decision')}
            value={action}
            onChange={(e) => setAction(e.target.value)}
            options={[
              ['', t('dashboard.ui.select')],
              ['approve', t('admin.ui.approve')],
              ['more_info', t('admin.ui.more')],
              ['reject', t('admin.ui.reject')],
            ]}
          />
          <Field label={t('admin.ui.note')}>
            <Textarea name="note" required={action !== 'approve'} maxLength={1000} />
          </Field>
        </SaveForm>
      )}
    </>
  )
}
