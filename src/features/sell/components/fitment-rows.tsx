import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { useMakes, useModelYears, useModels, useVariants } from '@/services/queries'
import { NumberField, SelectField, TextField } from './fields'
import { newFitmentRow, type FitmentRowValue } from './fitment-row-value'

function Row({
  row,
  onChange,
  onRemove,
  errors,
}: {
  row: FitmentRowValue
  onChange: (next: FitmentRowValue) => void
  onRemove: () => void
  errors: Record<string, string | undefined>
}) {
  const t = useT()
  const format = useFormat()
  const makes = useMakes()
  const models = useModels(row.makeId || null)
  const variants = useVariants(row.modelId || null)
  const years = useModelYears(row.modelId || null)
  const yearList = years.data ?? []
  return (
    <li className="rounded-tile border border-line bg-surface-2 p-4">
      <div className="grid gap-4 md:grid-cols-3">
        <SelectField
          label={t('sell.car.make')}
          value={row.makeId}
          placeholder={t('sell.car.chooseMake')}
          options={(makes.data ?? []).map((m) => ({ value: m.id, label: m.name }))}
          error={errors[`${row.key}.makeId`]}
          onChange={(makeId) => onChange({ ...row, makeId, modelId: '', variantId: '' })}
        />
        <SelectField
          label={t('sell.car.model')}
          value={row.modelId}
          placeholder={t('sell.car.chooseModel')}
          disabled={!row.makeId}
          options={(models.data ?? []).map((m) => ({ value: m.id, label: m.label }))}
          error={errors[`${row.key}.modelId`]}
          onChange={(modelId) => {
            const model = models.data?.find((m) => m.id === modelId)
            onChange({
              ...row,
              modelId,
              variantId: '',
              yearFrom: model?.startYear ?? null,
              yearTo: model?.endYear ?? new Date().getFullYear(),
            })
          }}
        />
        <SelectField
          label={t('sell.car.trim')}
          value={row.variantId || 'any'}
          disabled={!row.modelId}
          options={[
            { value: 'any', label: t('sell.part.anyEngine') },
            ...(variants.data ?? []).map((v) => ({
              value: v.id,
              label: [v.trim, v.engineCode, v.engineCc ? format.cc(v.engineCc) : null]
                .filter(Boolean)
                .join(' · '),
            })),
          ]}
          onChange={(variantId) =>
            onChange({ ...row, variantId: variantId === 'any' ? '' : variantId })
          }
        />
        <NumberField
          label={t('sell.part.yearFrom')}
          value={row.yearFrom}
          placeholder={yearList[0] ? String(yearList[0]) : undefined}
          error={errors[`${row.key}.yearFrom`]}
          onChange={(yearFrom) => onChange({ ...row, yearFrom })}
        />
        <NumberField
          label={t('sell.part.yearTo')}
          value={row.yearTo}
          error={errors[`${row.key}.yearTo`]}
          onChange={(yearTo) => onChange({ ...row, yearTo })}
        />
        <TextField
          label={t('sell.part.notes')}
          optional
          placeholder={t('sell.part.notesHint')}
          value={row.notes}
          onChange={(notes) => onChange({ ...row, notes })}
        />
      </div>
      <div className="mt-3 flex justify-end">
        <Button size="sm" variant="text" onClick={onRemove}>
          <Trash2 aria-hidden strokeWidth={1.75} />
          {t('sell.part.removeFitment')}
        </Button>
      </div>
    </li>
  )
}

export function FitmentRows({
  rows,
  onChange,
  errors,
}: {
  rows: FitmentRowValue[]
  onChange: (rows: FitmentRowValue[]) => void
  errors: Record<string, string | undefined>
}) {
  const t = useT()
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <Row
            key={row.key}
            row={row}
            errors={errors}
            onChange={(next) => onChange(rows.map((r) => (r.key === row.key ? next : r)))}
            onRemove={() => onChange(rows.filter((r) => r.key !== row.key))}
          />
        ))}
      </ul>
      <div>
        <Button variant="secondary" onClick={() => onChange([...rows, newFitmentRow()])}>
          <Plus aria-hidden strokeWidth={1.75} />
          {t('sell.part.addFitment')}
        </Button>
      </div>
    </div>
  )
}
