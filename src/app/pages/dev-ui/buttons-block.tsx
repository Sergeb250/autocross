import { HeartIcon, PhoneIcon, Share2Icon, SlidersHorizontalIcon, Trash2Icon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DevBlock,
  DevGroup,
  SIMULATED_FOCUS,
  Specimen,
  SpecimenGrid,
  useAutoFocus,
} from './dev-ui-kit'

type Variant =
  | 'gold'
  | 'tertiary'
  | 'link'
  | 'link-gray'
  | 'destructive-solid'
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'text'
  | 'destructive'

/** Hover and pressed looks of each variant, copied from button.tsx so they show statically. */
const VARIANTS: {
  variant: Variant
  name: string
  label: string
  hover: string
  pressed: string
}[] = [
  {
    variant: 'primary',
    name: 'Primary',
    label: 'Show contacts',
    hover: 'bg-solid-hover',
    pressed: 'bg-solid-hover',
  },
  {
    variant: 'secondary',
    name: 'Secondary',
    label: 'Save search',
    hover: 'bg-surface-2',
    pressed: 'bg-surface-3',
  },
  {
    variant: 'ghost',
    name: 'Ghost',
    label: 'Reset filters',
    hover: 'bg-surface-2',
    pressed: 'bg-surface-3',
  },
  {
    variant: 'text',
    name: 'Text',
    label: 'See all',
    hover: 'bg-gold-soft',
    pressed: 'bg-gold-press',
  },
  {
    variant: 'destructive',
    name: 'Destructive',
    label: 'Delete draft',
    hover: 'bg-danger-50 text-danger-800',
    pressed: 'bg-danger-soft',
  },

  {
    variant: 'tertiary',
    name: 'Tertiary',
    label: 'More',
    hover: 'bg-surface-2',
    pressed: 'bg-surface-3',
  },
  {
    variant: 'link',
    name: 'Link',
    label: 'See results',
    hover: 'text-gold-700 decoration-current',
    pressed: 'text-gold-700',
  },
  {
    variant: 'link-gray',
    name: 'Gray link',
    label: 'Back',
    hover: 'text-ink-2 decoration-current',
    pressed: 'text-ink-2',
  },
  { variant: 'gold', name: 'Gold', label: 'Promote', hover: 'bg-gold-300', pressed: 'bg-gold-300' },
  {
    variant: 'destructive-solid',
    name: 'Solid danger',
    label: 'Delete',
    hover: 'bg-danger-700',
    pressed: 'bg-danger-700',
  },
]

const STATES = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'] as const

function ButtonsBlock() {
  const autoFocus = useAutoFocus<HTMLButtonElement>()

  return (
    <DevBlock
      id="buttons"
      title="Buttons"
      description="Inter semibold labels and the medium radius token. Tab through the controls to check keyboard focus."
    >
      <DevGroup title="Variants and states">
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <div
            role="table"
            aria-label="Button variants by state"
            className="grid min-w-[52rem] grid-cols-[8rem_repeat(6,minmax(0,1fr))] items-center gap-x-4"
          >
            <div role="row" className="contents">
              <span role="columnheader" className="sr-only">
                Variant
              </span>
              {STATES.map((state) => (
                <span
                  role="columnheader"
                  key={state}
                  className="pb-3 text-badge tracking-badge text-muted uppercase"
                >
                  {state}
                </span>
              ))}
            </div>
            {VARIANTS.map((row) => (
              <div role="row" key={row.variant} className="contents">
                <div role="rowheader" className="flex flex-col border-t border-line py-4">
                  <span className="font-semibold text-ink">{row.name}</span>
                  <span className="font-mono text-mono text-muted">{row.variant}</span>
                </div>
                <div role="cell" className="border-t border-line py-4">
                  <Button variant={row.variant}>{row.label}</Button>
                </div>
                <div role="cell" className="border-t border-line py-4">
                  <Button variant={row.variant} className={row.hover} tabIndex={-1}>
                    {row.label}
                  </Button>
                </div>
                <div role="cell" className="border-t border-line py-4">
                  <Button variant={row.variant} className={row.pressed} tabIndex={-1}>
                    {row.label}
                  </Button>
                </div>
                <div role="cell" className="border-t border-line py-4">
                  {row.variant === 'primary' ? (
                    <Button ref={autoFocus} variant={row.variant}>
                      {row.label}
                    </Button>
                  ) : (
                    <Button variant={row.variant} className={SIMULATED_FOCUS} tabIndex={-1}>
                      {row.label}
                    </Button>
                  )}
                </div>
                <div role="cell" className="border-t border-line py-4">
                  <Button variant={row.variant} disabled>
                    {row.label}
                  </Button>
                </div>
                <div role="cell" className="border-t border-line py-4">
                  <Button variant={row.variant} loading>
                    {row.label}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DevGroup>

      <DevGroup
        title="Sizes"
        description="The five sizes follow Untitled UI. Small controls include a larger touch target."
      >
        <div className="flex flex-wrap items-end gap-x-6 gap-y-6">
          <Specimen label="xl · 48">
            <Button size="xl">Contact seller</Button>
          </Specimen>
          <Specimen label="lg · 44">
            <Button size="lg" trailingChevron>
              Contact seller
            </Button>
          </Specimen>
          <Specimen label="md · 40">
            <Button size="md" trailingChevron>
              Contact seller
            </Button>
          </Specimen>
          <Specimen label="sm · 36">
            <Button size="sm" trailingChevron>
              Contact seller
            </Button>
          </Specimen>
          <Specimen label="xs · 32">
            <Button size="xs">Contact seller</Button>
          </Specimen>
          <Specimen label="icon · 40">
            <Button size="icon" aria-label="Save to favorites">
              <HeartIcon strokeWidth={1.75} />
            </Button>
          </Specimen>
          <Specimen label="icon-sm · 36">
            <Button size="icon-sm" aria-label="Share listing">
              <Share2Icon strokeWidth={1.75} />
            </Button>
          </Specimen>
        </div>
        <Specimen label="lg · full width (mobile sticky bar)" className="max-w-md">
          <Button size="lg" className="w-full" trailingChevron>
            Show contacts
          </Button>
        </Specimen>
      </DevGroup>

      <DevGroup title="With icons, icon only and links">
        <SpecimenGrid min="12rem">
          <Specimen label="Leading icon">
            <Button>
              <PhoneIcon strokeWidth={1.75} />
              Call seller
            </Button>
          </Specimen>
          <Specimen label="Secondary with icon">
            <Button variant="secondary">
              <SlidersHorizontalIcon strokeWidth={1.75} />
              Filters
            </Button>
          </Specimen>
          <Specimen label="Destructive with icon">
            <Button variant="destructive">
              <Trash2Icon strokeWidth={1.75} />
              Remove
            </Button>
          </Specimen>
          <Specimen label="Icon buttons">
            <div className="flex items-center gap-3">
              <Button size="icon" aria-label="Save to favorites">
                <HeartIcon strokeWidth={1.75} />
              </Button>
              <Button size="icon" variant="secondary" aria-label="Share listing">
                <Share2Icon strokeWidth={1.75} />
              </Button>
              <Button size="icon" variant="ghost" aria-label="Filters">
                <SlidersHorizontalIcon strokeWidth={1.75} />
              </Button>
            </div>
          </Specimen>
          <Specimen label="Icon disabled / loading">
            <div className="flex items-center gap-3">
              <Button size="icon" aria-label="Save to favorites" disabled>
                <HeartIcon strokeWidth={1.75} />
              </Button>
              <Button size="icon" aria-label="Save to favorites" loading>
                <HeartIcon strokeWidth={1.75} />
              </Button>
            </div>
          </Specimen>
          <Specimen label="asChild router link">
            <Button asChild variant="secondary" trailingChevron>
              <Link to="/cars">Browse cars</Link>
            </Button>
          </Specimen>
          <Specimen label="Text in a section header" className="items-stretch">
            <div className="flex items-center justify-between gap-3">
              <span className="text-h3 text-ink">New arrivals</span>
              <Button variant="text" size="sm" className="-mr-3">
                See all
              </Button>
            </div>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>
    </DevBlock>
  )
}

export { ButtonsBlock }
