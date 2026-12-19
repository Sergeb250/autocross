import { useAdminAccess } from '../components/use-admin-access'
import { useState } from 'react'
import { Choice, Decision, Field, PortalPage, Records, Row, Tag } from '@/components/data/portal'
import { Textarea } from '@/components/ui/textarea'
import { useT } from '@/lib/i18n'
import { useLocalizationRows, useUpdateTranslation } from '@/services/queries'
export default function LocalizationPage() {
  const access = useAdminAccess()
  const allowed = access.can('localization.edit')
  const t = useT(),
    query = useLocalizationRows(),
    save = useUpdateTranslation(),
    [filter, setFilter] = useState('')
  const rows = (query.data ?? []).filter((r) =>
    filter === 'review'
      ? r.needsReview
      : filter === 'saved'
        ? Object.keys(r.override).length
        : true,
  )
  return (
    <PortalPage title="admin.meta.localization" queries={[query]}>
      <Records
        key={filter}
        items={rows}
        tools={
          <Choice
            label={t('common.filters')}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            options={[
              ['', t('common.all')],
              ['review', t('admin.ui.reviewOnly')],
              ['saved', t('common.saved')],
            ]}
          />
        }
        search={(r) => [r.key, r.en, r.rw, r.override.en, r.override.rw].join(' ')}
        render={(r) => (
          <Row
            key={r.key}
            title={<code className="text-small">{r.key}</code>}
            sub={
              <>
                <p>{r.override.en ?? r.en}</p>
                <p>{r.override.rw ?? r.rw}</p>
              </>
            }
          >
            {r.needsReview && <Tag tone="warning">{t('admin.ui.reviewOnly')}</Tag>}
            {allowed &&
              (['en', 'rw'] as const).map((locale) => (
                <Decision
                  key={locale}
                  label={t('common.edit') + ' ' + locale.toUpperCase()}
                  title={r.key}
                  submit={(data) =>
                    save.mutateAsync({
                      locale,
                      key: r.key,
                      value: data.has('reset') ? null : String(data.get('value')),
                    })
                  }
                >
                  <Field label={locale.toUpperCase()}>
                    <Textarea
                      required
                      maxLength={2000}
                      name="value"
                      defaultValue={r.override[locale] ?? r[locale]}
                    />
                  </Field>
                  {r.override[locale] && (
                    <label>
                      <input type="checkbox" name="reset" /> {t('common.reset')} · {r[locale]}
                    </label>
                  )}
                </Decision>
              ))}
          </Row>
        )}
      />
    </PortalPage>
  )
}
