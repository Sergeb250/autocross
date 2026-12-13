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

type Variant = 'primary' | 'secondary' | 'ghost' | 'text' | 'destructive'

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
    hover: 'bg-gold-soft',
    pressed: 'bg-gold-press',
  },
  {
    variant: 'secondary',
    name: 'Secondary',
    label: 'Save search',
    hover: 'border-gold',
    pressed: 'border-gold bg-gold-soft',
  },
  {
    variant: 'ghost',
    name: 'Ghost',
    label: 'Reset filters',
    hover: 'bg-gold-soft',
    pressed: 'bg-gold-press',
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
    hover: 'border-danger',
    pressed: 'border-danger bg-danger-soft',
  },
]

const STATES = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'] as const

function ButtonsBlock() {
  const autoFocus = useAutoFocus<HTMLButtonElement>()

  return (
    <DevBlock
      id="buttons"
      title="Buttons"
      description="Pills, 15/22 semibold. Primary is white with a gold border and gold-ink label; no black fills. Hover, pressed and the focus ring outside the primary row are drawn statically; the primary focus example holds real keyboard-style focus. Press Tab to see the ring on any control."
    >
      <DevGroup title="Variants and states">
        <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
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
        description="lg 52px is the mobile primary call to action, md 44px the desktop default, sm 40px for dense rows (its hit area still reaches 44px)."
      >
        <div className="flex flex-wrap items-end gap-x-6 gap-y-6">
          <Specimen label="lg · 52">
            <Button size="lg" trailingChevron>
              Contact seller
            </Button>
          </Specimen>
          <Specimen label="md · 44">
            <Button size="md" trailingChevron>
              Contact seller
            </Button>
          </Specimen>
          <Specimen label="sm · 40">
            <Button size="sm" trailingChevron>
              Contact seller
            </Button>
          </Specimen>
          <Specimen label="icon · 44">
            <Button size="icon" aria-label="Save to favorites">
              <HeartIcon strokeWidth={1.75} />
            </Button>
          </Specimen>
          <Specimen label="icon-sm · 40">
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
