import type { ComponentType } from 'react'
import { usePageTitle } from '@/lib/use-page-title'
import { ButtonsBlock } from './dev-ui/buttons-block'
import { ChartBlock } from './dev-ui/chart-block'
import { ControlsBlock } from './dev-ui/controls-block'
import { DataBlock } from './dev-ui/data-block'
import { DevSection } from './dev-ui/dev-ui-kit'
import { FieldsBlock } from './dev-ui/fields-block'
import { FormBlock } from './dev-ui/form-block'
import { NavigationBlock } from './dev-ui/navigation-block'
import { OverlaysBlock } from './dev-ui/overlays-block'
import { BrandBlock, ShellBlock } from './dev-ui/shell-block'
import { UntitledReference } from './dev-ui/untitled-reference'
import { TokensBlock } from './dev-ui/tokens-block'
import { ActionsBlock } from './dev-ui/actions-block'
import { CardsBlock } from './dev-ui/cards-block'
import { DashboardBlock } from './dev-ui/dashboard-block'
import { FiltersBlock } from './dev-ui/filters-block'
import { LabelsBlock } from './dev-ui/labels-block'
import { MediaBlock } from './dev-ui/media-block'
import { PreviewQueries } from './dev-ui/preview-queries'

interface Section {
  id: string
  title: string
  description: string
  /** each block renders its own DevBlock card(s); `links` names them for the index */
  blocks: ComponentType[]
  links: { id: string; label: string }[]
}

/**
 * The page is driven by this list. Shared composites (listing cards, filter panel, contact
 * actions, KPI tiles…) get their own section: write the block in src/app/pages/dev-ui/ with the
 * DevBlock / DevGroup / Specimen kit and add a { id: 'composites', … } entry after "shell".
 */
/** Composite specimens read fixtures through an isolated query client (see preview-queries). */
function withPreview(Block: ComponentType): ComponentType {
  const Wrapped = () => (
    <PreviewQueries>
      <Block />
    </PreviewQueries>
  )
  Wrapped.displayName = `Preview(${Block.name})`
  return Wrapped
}

const SECTIONS: Section[] = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Untitled UI PRO v8.0 variables and components with AUTOCROSS brand tokens.',
    blocks: [TokensBlock, UntitledReference],
    links: [
      { id: 'colour', label: 'Colour' },
      { id: 'shape', label: 'Shape' },
      { id: 'type', label: 'Type' },
      { id: 'figma-reference', label: 'Figma library' },
    ],
  },
  {
    id: 'primitives',
    title: 'Primitives',
    description:
      'shadcn/ui components restyled to the tokens (src/components/ui), each in its default, hover, pressed, focus, disabled and loading or invalid states.',
    blocks: [
      ButtonsBlock,
      FieldsBlock,
      ControlsBlock,
      FormBlock,
      OverlaysBlock,
      NavigationBlock,
      DataBlock,
      ChartBlock,
    ],
    links: [
      { id: 'buttons', label: 'Buttons' },
      { id: 'fields', label: 'Text fields' },
      { id: 'controls', label: 'Controls' },
      { id: 'form', label: 'Form' },
      { id: 'overlays', label: 'Overlays' },
      { id: 'navigation', label: 'Navigation' },
      { id: 'data', label: 'Data display' },
      { id: 'chart', label: 'Chart' },
    ],
  },
  {
    id: 'app-shell',
    title: 'App shell',
    description:
      'Brand, feedback and navigation components (src/components/brand, feedback and shell).',
    blocks: [BrandBlock, ShellBlock],
    links: [
      { id: 'brand', label: 'Brand and feedback' },
      { id: 'shell', label: 'Shell' },
    ],
  },
  {
    id: 'composites',
    title: 'Shared components',
    description:
      'Signature and listing components (src/components/media, listing, filters and data) with local fixture listings and real photos from public/images.',
    blocks: [MediaBlock, LabelsBlock, ActionsBlock, CardsBlock, FiltersBlock, DashboardBlock].map(
      withPreview,
    ),
    links: [
      { id: 'media', label: 'Media' },
      { id: 'labels', label: 'Prices and badges' },
      { id: 'actions', label: 'Listing actions' },
      { id: 'cards', label: 'Cards' },
      { id: 'filters', label: 'Filters' },
      { id: 'kpi', label: 'KPIs and loading' },
    ],
  },
]

/**
 * Development-only design system page (/dev/ui): every token and shared component in every state.
 * Labels here are plain English on purpose: the route is excluded from production builds (D-015).
 */
export default function DevUiPage() {
  usePageTitle('Design system')

  return (
    <main id="main" className="container-app flex flex-col gap-14 py-8 md:gap-20 md:py-12">
      <header className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-badge tracking-badge text-gold-ink uppercase">Development only</p>
          <h1 className="text-display-responsive text-ink">Design system</h1>
          <p className="max-w-3xl text-body text-ink-2 md:text-h3 md:font-medium">
            Press Tab to check keyboard focus, or open the{' '}
            <a href="/dev/untitled-ui" className="text-gold-ink underline">
              Untitled UI variable and component reference
            </a>
            .
          </p>
        </div>
        <nav
          aria-label="Sections"
          className="-mx-4 no-scrollbar overflow-x-auto px-4 md:mx-0 md:px-0"
        >
          <ul className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {SECTIONS.flatMap((section) => section.links).map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className="inline-flex h-10 items-center rounded-full border border-line bg-surface px-4 text-small font-semibold text-ink-2 transition-colors duration-200 ease-out hover:border-gold hover:text-ink active:bg-gold-soft"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {SECTIONS.map((section) => (
        <DevSection
          key={section.id}
          id={section.id}
          title={section.title}
          description={section.description}
        >
          <div className="flex flex-col gap-6 md:gap-8">
            {section.blocks.map((Block, index) => (
              <Block key={section.links[index]?.id ?? index} />
            ))}
          </div>
        </DevSection>
      ))}
    </main>
  )
}
