import { useState } from 'react'
import { toast } from 'sonner'
import { FormSection, FormRow, ConfirmDialog } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useFormat, useT } from '@/lib/i18n'
import { useSensitiveSettings, useUpdateSensitiveSetting } from '@/services/queries'
import type { SensitiveSettingsView } from '@/services/admin/types'
import { SENSITIVE_SETTINGS, type SensitiveSetting } from '@/types'

const names = {
  fxRwfPerUsd: 'fx',
  documentLinkMinutes: 'link',
  deletionGraceDays: 'grace',
  staffTwoStepRequired: 'twoStep',
} as const
function SettingRow({ setting, data }: { setting: SensitiveSetting; data: SensitiveSettingsView }) {
  const t = useT(),
    f = useFormat()
  const update = useUpdateSensitiveSetting()
  const current = data.values[setting]
  const [value, setValue] = useState(String(current))
  const limits = setting === 'staffTwoStepRequired' ? null : data.limits[setting]
  const invalid =
    limits &&
    (!Number.isInteger(Number(value)) || Number(value) < limits.min || Number(value) > limits.max)
  const name = names[setting]
  const label = t(`admin.sensitive.${name}`)
  const last = data.lastChange[setting]
  const display = (v: string) =>
    v === 'true'
      ? t('admin.sensitive.on')
      : v === 'false'
        ? t('admin.sensitive.off')
        : f.number(Number(v))
  return (
    <FormRow htmlFor={setting} label={label} hint={t(`admin.sensitive.${name}Hint`)}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          {limits ? (
            <Input
              id={setting}
              className="max-w-48"
              type="number"
              min={limits.min}
              max={limits.max}
              step={1}
              value={value}
              aria-invalid={Boolean(invalid)}
              onChange={(e) => setValue(e.target.value)}
            />
          ) : (
            <Switch
              slim
              id={setting}
              checked={value === 'true'}
              onCheckedChange={(v) => setValue(String(v))}
            />
          )}
          <ConfirmDialog
            reason
            trigger={
              <Button
                size="sm"
                variant="secondary"
                disabled={
                  Boolean(invalid) || value === '' || display(value) === display(String(current))
                }
              >
                {t('admin.sensitive.save')}
              </Button>
            }
            title={t('admin.sensitive.confirmTitle', { label })}
            description={t('admin.sensitive.confirmBody', {
              from: display(String(current)),
              to: display(value),
            })}
            confirmLabel={t('admin.sensitive.save')}
            onConfirm={async ({ reason }) => {
              await update.mutateAsync(
                setting === 'staffTwoStepRequired'
                  ? { setting, reason, value: value === 'true' }
                  : { setting, reason, value: Number(value) },
              )
              toast.success(t('admin.sensitive.toast'))
            }}
          />
        </div>
        {invalid && limits && (
          <p role="alert" className="text-sm text-danger">
            {t('admin.sensitive.range', limits)}
          </p>
        )}
        <p className="text-sm text-ink-3">
          {last
            ? t('admin.sensitive.lastChange', {
                name: last.by.name || t('admin.common.system'),
                date: f.dateTime(last.at),
                from: display(last.from),
                to: display(last.to),
              })
            : t('admin.sensitive.neverChanged')}
        </p>
      </div>
    </FormRow>
  )
}

export default function SensitiveSettingsPage() {
  const t = useT()
  const query = useSensitiveSettings()
  const data = query.data
  return (
    <PortalPage
      title="admin.meta.sensitiveSettings"
      description={t('admin.sensitive.description')}
      queries={[query]}
    >
      {data && (
        <FormSection
          title={t('admin.sensitive.sectionTitle')}
          description={t('admin.sensitive.sectionBody')}
        >
          {SENSITIVE_SETTINGS.map((key) => (
            <SettingRow key={key + String(data.values[key])} setting={key} data={data} />
          ))}
        </FormSection>
      )}
    </PortalPage>
  )
}
