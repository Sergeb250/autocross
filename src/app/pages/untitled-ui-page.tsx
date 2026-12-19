import { usePageTitle } from '@/lib/use-page-title'
import { UntitledReference } from './dev-ui/untitled-reference'
import grid from './dev-ui/assets/Grid.svg'
import reflection from './dev-ui/assets/Reflection.svg'
import arrow from './dev-ui/assets/ArrowRight.svg'
import youtube from './dev-ui/assets/SocialIcon.svg'
import figma from './dev-ui/assets/SocialIcon1.svg'
import { library } from './dev-ui/design-library'

const resources = [
  [youtube, 'Figma tutorial: Intro to variables', 'https://www.youtube.com/watch?v=1ONxxlJnvdM'],
  [
    figma,
    'Guide to variables in Figma',
    'https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma',
  ],
  [
    figma,
    'Overview of variables, collections, and modes',
    'https://help.figma.com/hc/en-us/articles/14506821864087',
  ],
] as const

// The library mark keeps the original Brand values independently of the marketplace theme.
const brand = (step: number) =>
  library?.variables.find((v) => v.name === 'Colors/Brand/' + step)?.light ??
  'var(--gold-' + step + ')'
function Logomark() {
  return (
    <span
      aria-hidden
      className="relative block size-9 shrink-0 overflow-hidden rounded-lg bg-linear-to-b from-white to-gray-300 shadow-sm ring-1 ring-black/10 ring-inset"
    >
      <img alt="" src={grid} />
      <span
        className="absolute inset-1/4 rounded-full shadow-xs"
        style={{ backgroundImage: `linear-gradient(26.565deg, ${brand(800)}, ${brand(700)})` }}
      >
        <img alt="" src={reflection} className="absolute top-[10%] left-1/5" />
      </span>
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-white/20 backdrop-blur-xs" />
    </span>
  )
}

/** Imported Variables introduction, node 6520:67526. All source references stay in development. */
export default function UntitledUiPage() {
  usePageTitle('Variables in Untitled UI')
  return (
    <main id="main" className="mx-auto flex max-w-400 flex-col gap-8 bg-surface p-4 md:p-8">
      <header
        data-node-id="6520:67526"
        className="flex flex-col gap-12 rounded-3xl bg-surface-2 px-5 py-8 md:px-12 md:pt-12 md:pb-16 lg:gap-32"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-md font-semibold md:text-xl">
            <Logomark />
            <span className="flex items-center gap-1">
              <span className="hidden sm:inline">Variables</span>
              <img alt="" src={arrow} className="hidden sm:block" />
              Variables in Untitled UI
            </span>
          </div>
          <a
            href="https://www.untitledui.com"
            target="_blank"
            rel="noreferrer"
            className="text-md text-ink-3 underline decoration-line-strong underline-offset-4 hover:text-ink md:text-xl"
          >
            www.untitledui.com
          </a>
        </div>
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:gap-16">
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <h1 className="max-w-5xl text-display-sm font-semibold md:text-display-lg xl:text-display-xl">
              Variables in Untitled UI
            </h1>
            <p className="max-w-5xl text-md text-ink-3 md:text-xl">
              Untitled UI takes full advantage of Figma’s new variables features. Here’s our
              approach:
            </p>
          </div>
          <nav aria-label="Resources" className="flex flex-col gap-4 lg:max-w-1/2">
            <h2 className="text-lg font-semibold">Resources</h2>
            <ul className="flex flex-col gap-4">
              {resources.map(([icon, label, href]) => (
                <li key={href} className="flex items-start gap-3">
                  <img src={icon} alt="" className="mt-0.5 shrink-0" />
                  <a
                    className="text-md font-medium text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink md:text-lg"
                    target="_blank"
                    rel="noreferrer"
                    href={href}
                  >
                    {label} →
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <UntitledReference />
    </main>
  )
}
