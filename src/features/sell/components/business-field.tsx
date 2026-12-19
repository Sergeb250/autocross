import { useMyBusinesses } from '@/services/queries'
import { useT } from '@/lib/i18n'
import { SelectField } from './fields'

export function BusinessField({
  value,
  onChange,
}: {
  value: string
  onChange: (id: string) => void
}) {
  const t = useT()
  const query = useMyBusinesses()
  const businesses = query.data
  if (!businesses?.length) return null
  return (
    <SelectField
      label={t('dashboard.ui.business')}
      value={value || businesses.find((b) => b.role === 'owner')?.id || businesses[0]!.id}
      onChange={onChange}
      options={businesses.map((b) => ({ label: b.name, value: b.id }))}
    />
  )
}
