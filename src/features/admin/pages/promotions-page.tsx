import { useAdminAccess } from '../components/use-admin-access'
import { PortalPage, Records, Row, Decision, Tag, Field } from '@/components/data/portal'
import { Input } from '@/components/ui/input'
import { nowMs } from '@/lib/clock'
import { useT, useFormat } from '@/lib/i18n'
import { usePromotions, useApprovePromotion, useDeclinePromotion } from '@/services/queries'

export default function PromotionsPage() {
  const access = useAdminAccess()
  const allowed = access.can('promotions.manage')
  const t = useT(),
    f = useFormat(),
    query = usePromotions(),
    approve = useApprovePromotion(),
    decline = useDeclinePromotion()
  return (
    <PortalPage title="admin.meta.promotions" queries={[query]}>
      <Records
        items={query.data ?? []}
        search={(r) => [r.listing?.title, r.listing?.ref, r.requestedBy.name, r.status].join(' ')}
        render={(r) => (
          <Row
            key={r.id}
            title={r.listing?.title ?? r.listingId}
            media={r.listing?.thumbnail}
            sub={[r.requestedBy.name, f.date(r.startsAt) + ' – ' + f.date(r.endsAt)].join(' · ')}
          >
            <Tag
              tone={
                r.status === 'active'
                  ? 'positive'
                  : r.status === 'requested'
                    ? 'warning'
                    : 'neutral'
              }
            >
              {t(`enums.promotionStatus.${r.status}`)}
            </Tag>
            {allowed && r.status === 'requested' && (
              <>
                <Decision
                  label={t('admin.ui.approve')}
                  title={r.listing?.ref ?? r.listingId}
                  submit={() => {
                    const start = nowMs(),
                      duration = Date.parse(r.endsAt) - Date.parse(r.startsAt)
                    return approve.mutateAsync({
                      id: r.id,
                      startsAt: new Date(start).toISOString(),
                      endsAt: new Date(start + duration).toISOString(),
                    })
                  }}
                >
                  <p>
                    {f.date(nowMs())} –{' '}
                    {f.date(nowMs() + Date.parse(r.endsAt) - Date.parse(r.startsAt))}
                  </p>
                </Decision>
                <Decision
                  label={t('admin.ui.reject')}
                  title={r.listing?.ref ?? r.listingId}
                  submit={(form) =>
                    decline.mutateAsync({ id: r.id, reason: String(form.get('reason')) })
                  }
                >
                  <Field label={t('admin.ui.reason')}>
                    <Input name="reason" required maxLength={500} />
                  </Field>
                </Decision>
              </>
            )}
          </Row>
        )}
      />
    </PortalPage>
  )
}
