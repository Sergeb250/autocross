import { LayoutGridIcon, ListIcon } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useT } from '@/lib/i18n'
import type { ResultsView } from '@/lib/search-params'

interface ViewToggleProps {
  value?: ResultsView
  onValueChange: (value: ResultsView) => void
  className?: string
}

/** ViewToggle: grid / list results view (ref 05), two 40px icon toggles. */
function ViewToggle({ value = 'grid', onValueChange, className }: ViewToggleProps) {
  const t = useT()
  return (
    <ToggleGroup
      type="single"
      size="icon"
      spacing={1}
      value={value}
      aria-label={t('filters.view.label')}
      onValueChange={(next) => {
        if (next === 'grid' || next === 'list') onValueChange(next)
      }}
      className={className}
    >
      <ToggleGroupItem value="grid" aria-label={t('filters.view.grid')}>
        <LayoutGridIcon aria-hidden="true" strokeWidth={1.75} />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label={t('filters.view.list')}>
        <ListIcon aria-hidden="true" strokeWidth={1.75} />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export { ViewToggle, type ViewToggleProps }
