import { lazy, Suspense, useState } from 'react'
import { DataTable, SearchField, TableCard } from '@/components/data'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DevBlock } from './dev-ui-kit'
import { library, type Entry } from './design-library'

const VariantDetails = lazy(() => import('./variant-details'))

function InspectVariants({ entry, file }: { entry: Entry; file: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" aria-label={'Inspect variants of ' + entry.name}>
          {entry.variants}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl grid-cols-1">
        <DialogHeader>
          <DialogTitle className="[overflow-wrap:anywhere]">{entry.name}</DialogTitle>
          <DialogDescription>
            Frame measurements in pixels. Padding follows CSS order. Select a variant to open it in
            Figma.
          </DialogDescription>
        </DialogHeader>
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <VariantDetails componentId={entry.id} file={file} />
        </Suspense>
      </DialogContent>
    </Dialog>
  )
}

/** Source index for comparing the live examples above with the imported library. Development only. */
export function UntitledReference() {
  const [tab, setTab] = useState('components')
  const [search, setSearch] = useState('')
  if (!library) {
    return (
      <DevBlock id="figma-reference" title="Figma library">
        <p className="text-sm text-ink-3">
          The Figma inspector requires the local design exports. See{' '}
          <code>docs/DESIGN-SYSTEM.md</code> for setup.
        </p>
      </DevBlock>
    )
  }
  const { components, pages, variables, file } = library
  const matches = (row: { group: string; name: string }) =>
    (row.group + ' ' + row.name).toLowerCase().includes(search.trim().toLowerCase())
  return (
    <DevBlock
      id="figma-reference"
      title="Figma library"
      description="Browse the design pages, find a component or look up a variable binding in Untitled UI PRO v8.0. Select a variant count for layout measurements or a name to open Figma."
    >
      <TableCard
        title="Untitled UI"
        actions={<SearchField value={search} onChange={setSearch} label="Search the library" />}
        toolbar={
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="max-w-full flex-wrap">
              <TabsTrigger value="components">
                Components <Badge className="hidden sm:inline-flex">{components.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="variables">
                Variables <Badge className="hidden sm:inline-flex">{variables.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="pages">
                Pages <Badge className="hidden sm:inline-flex">{pages.length}</Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        }
      >
        {tab !== 'variables' ? (
          <DataTable<Entry>
            key={tab + search}
            rows={tab === 'pages' ? pages.filter(matches) : components.filter(matches)}
            getRowId={(r) => r.id}
            caption={tab === 'pages' ? 'Source pages' : 'Source components'}
            columns={[
              {
                id: 'group',
                header: tab === 'pages' ? 'Section' : 'Page',
                cell: (r) => r.group,
                sortValue: (r) => r.group,
              },
              {
                id: 'name',
                header: tab === 'pages' ? 'Page' : 'Component',
                cell: (r) => (
                  <a
                    className="font-semibold text-gold-ink hover:underline"
                    href={file + '?node-id=' + r.id.replace(':', '-')}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {r.name}
                  </a>
                ),
                sortValue: (r) => r.name,
              },
              ...(tab === 'pages'
                ? []
                : [
                    {
                      id: 'variants',
                      header: 'Variants',
                      cell: (r: Entry) => <InspectVariants entry={r} file={file} />,
                      numeric: true,
                      sortValue: (r: Entry) => r.variants ?? 0,
                    },
                  ]),
            ]}
          />
        ) : (
          <DataTable
            key={'v' + search}
            rows={variables.filter(matches)}
            getRowId={(r) => r.group + '/' + r.name}
            caption="Source variables and aliases"
            columns={[
              {
                id: 'group',
                header: 'Collection',
                cell: (r) => r.group,
                sortValue: (r) => r.group,
              },
              { id: 'name', header: 'Variable', cell: (r) => r.name, sortValue: (r) => r.name },
              { id: 'light', header: 'Light or default', cell: (r) => <code>{r.light}</code> },
              { id: 'dark', header: 'Dark', cell: (r) => <code>{r.dark || '—'}</code> },
            ]}
          />
        )}
      </TableCard>
    </DevBlock>
  )
}
