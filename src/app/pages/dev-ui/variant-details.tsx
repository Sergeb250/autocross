import { useState } from 'react'
import { DataTable, DescriptionList, SearchField } from '@/components/data'

interface SourceVariant {
  id: string
  name: string
  dimensions: string
  layout?: 'Row' | 'Column'
  padding?: string
  gap?: string
  radius?: string
  bindings?: string[]
}

// The source snapshot is loaded only when the inspector opens, in development.
const exportsByPath = import.meta.glob<string>('./untitled-variants.json', {
  eager: true,
  import: 'default',
  query: '?raw',
})
const variants: Record<string, SourceVariant[]> = JSON.parse(
  exportsByPath['./untitled-variants.json'] ?? '{}',
)

export default function VariantDetails({
  componentId,
  file,
}: {
  componentId: string
  file: string
}) {
  const [query, setQuery] = useState('')
  const entries = variants[componentId] ?? []
  if (!entries.length)
    return <p>Variant details require the local untitled-variants.json export.</p>
  const rows = entries.filter((v) =>
    [v.name, ...(v.bindings ?? [])].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  const specification = (v: SourceVariant) => (
    <div className="flex min-w-0 flex-col gap-3 whitespace-normal">
      <a
        href={file + '?node-id=' + v.id.replace(':', '-')}
        target="_blank"
        rel="noreferrer"
        className="font-semibold [overflow-wrap:anywhere] text-gold-ink hover:underline"
      >
        {v.name}
      </a>
      <DescriptionList
        columns={3}
        items={[
          { label: 'Size', value: v.dimensions },
          ...(v.layout
            ? [
                { label: 'Auto Layout', value: v.layout },
                { label: 'Gap', value: v.gap },
                { label: 'Padding', value: v.padding },
              ]
            : []),
          ...(v.radius ? [{ label: 'Radius', value: v.radius }] : []),
          ...(v.bindings
            ? [{ label: 'Bound variables', value: v.bindings.join(' · '), wide: true }]
            : []),
        ]}
      />
    </div>
  )
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {entries.length > 1 && (
        <SearchField label="Search variants and bindings" value={query} onChange={setQuery} />
      )}
      <DataTable
        key={query}
        rows={rows}
        getRowId={(v) => v.id}
        pageSize={3}
        caption="Component layout measurements"
        columns={[{ id: 'name', header: 'Source selection', cell: specification }]}
        mobile={(v) => <div className="py-4">{specification(v)}</div>}
        filtered={Boolean(query)}
        onClearFilters={() => setQuery('')}
      />
    </div>
  )
}
