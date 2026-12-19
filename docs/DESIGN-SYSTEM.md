# AUTOCROSS design system (Untitled UI)

AUTOCROSS uses the **Untitled UI PRO** design system structure: its variable names, type scale, spacing, radius, shadows and component anatomy. The brand layer is AUTOCROSS: **white background, black text, black primary actions, champagne gold accent** (DECISIONS D-021).

## Figma source and implementation

The imported Untitled UI PRO VARIABLES v8.0 file (node `6520:67526`) was opened on 19 December 2026. Its selected frame introduces Variables. The same file includes the desktop dashboard (node `1751:461059`), mobile dashboard (node `1751:461138`) and settings (node `1675:445861`) used for the app. The repository supplies the marketplace routes, roles and content.

I read the frames, layout constraints, type styles, variable mappings and interaction metadata through Figma. When the connector reached its read limit, I used the matching local `.fig` export to complete the inventory and inspect component states. The seven active collections have 343 primitives, 273 mode variables, 3 containers, 12 widths, 17 spacing values, 11 radii and 32 type values. The reference excludes 134 soft-deleted variables and six external records.

| Source | Implementation |
| --- | --- |
| Variables introduction | The development route `/dev/untitled-ui` shows the selected header and resource links. At the desktop frame width it uses 48px side and top padding, 64px bottom padding and a 128px gap between the two groups. The groups stack on narrow screens. |
| Dashboard Auto Layout | `PortalShell` has a 280px sidebar at the large breakpoint and a mobile menu below it. `PortalPage` uses a 1280px container, 16px mobile and 32px desktop gutters, and 32px mobile and 24px desktop section gaps. |
| Metric cards | `KpiTile` uses a 12px radius, a secondary border, the xs shadow, 20px vertical padding and 16px or 20px horizontal padding. |
| Settings and controls | `FormSection` and `FormRow` stack on smaller screens. The slim `Switch` uses the 32×16 track and 16px thumb with a larger hit target. Buttons and switches use 100ms state transitions, disabled styling and the shared focus outline. |
| Typography and colour | `src/index.css` maps Inter styles, Neutral, Green, Yellow, Red, radius, elevation and semantic aliases to the existing Tailwind theme. The type and colour tables below describe the app aliases. |

### Local reference setup

The public repository includes the React components and inspector code. The original design screenshots and full PRO library exports stay local. To enable the inspector in a workspace that has the exports, place both files in `src/app/pages/dev-ui/` and restart Vite.

- `untitled-reference.json` contains the Figma file URL in `file` and the components, pages and variables described by `design-library.ts`.
- `untitled-variants.json` maps each component ID to its list of frame measurements and bindings.

The app and the live component gallery run without these files.

### Coverage and differences

- In development, `/dev/untitled-ui` indexes 105 named pages, 2,503 component sets and standalone components, and 691 active variables with their light and dark bindings. Select a variant count to inspect the 9,301 variants and standalone component nodes. The inspector shows frame size, Auto Layout direction, padding, gap, radius and available bindings on the selected node. It links to the individual Figma selection. Values are a snapshot of the imported copy. `/dev/ui` demonstrates the React components used by the app. The production build omits both reference pages.
- The kit includes alternate dashboards, example websites and thousands of variants. Its index is a lookup tool. The live React implementations cover the patterns used by AUTOCROSS. Sample marketing sites, example analytics, maps, flags and filler copy are outside the product pages.
- The marketplace keeps its light theme, black actions, champagne accent and Urbanist wordmark under D-021. The library's purple brand remains visible on the reference mark. The mark uses CSS for its gradient, shadow and blur. Responsive layouts between the supplied mobile and desktop examples use the repo breakpoints.
- All five SVG assets used by the selected Variables frame are local in `src/app/pages/dev-ui/assets`. Nine navigation SVGs are in `public/untitled-ui`. Other product actions use the existing Lucide icons. The entire example asset library has not been imported.
- Separately, 213 of 508 seeded part records lack matching photos in the local catalogue. These show the text fallback in `ImageWell`. The matching rule in `src/mocks/media.ts` prevents a different part's image from appearing on a listing.

## Tokens

### Colour: Untitled variable → AUTOCROSS token → utility

| Untitled UI variable (light mode) | Value | AUTOCROSS token | Tailwind utility |
|---|---|---|---|
| `bg-primary` | `#FFFFFF` | `--surface`, `--canvas` | `bg-surface`, `bg-canvas` |
| `bg-secondary` / `bg-primary_hover` | gray-50 `#FAFAFA` | `--surface-2` | `bg-surface-2` |
| `bg-tertiary` / `bg-secondary_hover` | gray-100 `#F5F5F5` | `--surface-3` | `bg-surface-3` |
| `bg-primary-solid` (black primary action) | gray-950 `#0A0A0A` | `--solid` | `bg-solid` |
| hover of the above | gray-800 `#262626` | `--solid-hover` | `bg-solid-hover` |
| `text-primary` | gray-900 `#171717` | `--ink` | `text-ink` |
| `text-secondary` | gray-700 `#404040` | `--ink-2` | `text-ink-2` |
| `text-tertiary` | gray-600 `#525252` | `--ink-3` | `text-ink-3` |
| `text-quaternary`, `text-placeholder` | gray-500 `#737373` (4.7:1) | `--muted` | `text-muted` |
| `border-primary` (inputs, secondary buttons) | gray-300 `#D4D4D4` | `--line-strong` | `border-line-strong`, `ring-line-strong` |
| `border-secondary` (cards, dividers) | gray-200 `#E5E5E5` | `--line` | `border-line` |
| `border-tertiary` | gray-100 `#F5F5F5` | `--line-soft` | `border-line-soft` |
| `fg-quaternary` (icons) | gray-400 `#A3A3A3` | — | `text-gray-400` |
| `focus-ring` | gold-500 `#B08D4C` (3.1:1) | `--focus-ring` | `ring-focus-ring`, global outline |
| brand 400 (champagne swatch) | `#C8A96A` (2.25:1, decorative only) | `--gold` | `bg-gold`, `border-gold` |
| `text-brand-tertiary` (gold text, links) | gold-600 `#8C6A2E` (5.0:1) | `--gold-ink` | `text-gold-ink` |
| `text-brand-secondary` (badge text) | gold-700 `#715424` (7.0:1) | — | `text-gold-700` |
| `bg-brand-primary` / `bg-brand-secondary` | gold-50 / gold-100 | `--gold-soft` (= 100) | `bg-gold-50`, `bg-gold-soft` |
| `text-success-primary` | success-700 `#15803D` | `--success` | `text-success` |
| `text-warning-primary` | warning-700 `#A16207` | `--warning` | `text-warning` |
| `text-error-primary` | error-600 `#DC2626` | `--danger` | `text-danger` |

Palette steps are available as utilities: `gray-25…950` (Untitled "Neutral"), `gold-25…950`, `success-50…800`, `warning-50…800`, `danger-50…800` (Untitled "Red"). Use them for badges, featured icons and charts. **Never** use raw hex colours or Tailwind's default palette (they are cleared, D-005).

Gold is an accent: focus rings, the active nav icon, the underline of the active tab, links, featured ribbons, verified seals, chart series. It is never body text on white below gold-600, never a large fill behind text other than `gold` buttons with black labels.

### Type (Inter for the interface, Urbanist only in the wordmark)

| Untitled style | Size / line | Utility | AUTOCROSS alias |
|---|---|---|---|
| Display 2xl | 72/90, −2% | `text-display-2xl` | |
| Display xl | 60/72, −2% | `text-display-xl` | |
| Display lg | 48/60, −2% | `text-display-lg` | `text-display` (hero) |
| Display md | 36/44, −2% | `text-display-md` | |
| Display sm | 30/38 | `text-display-sm` | `text-h1` (page titles) |
| Display xs | 24/32 | `text-display-xs` | `text-h2` |
| Text xl | 20/30 | `text-xl` | |
| Text lg | 18/28 | `text-lg` | `text-h3` (card and section titles) |
| Text md | 16/24 | `text-md` | `text-body` |
| Text sm | 14/20 | `text-sm` | `text-small` |
| Text xs | 12/18 | `text-xs` | `text-badge` |

Weights: regular 400 (body), medium 500 (labels, badges, table headers), semibold 600 (headings, buttons, nav), bold 700 only for prices. Headings are semibold. Sentence case everywhere; no uppercase labels except listing refs and OEM numbers (`font-mono`).

### Radius, shadow, spacing

- Radius: `rounded-xs` 4, `rounded-sm` 6 (badges, menu items), `rounded-md` 8 / `rounded-btn` 8 (buttons, inputs), `rounded-lg` 10, `rounded-xl` 12 / `rounded-card` 12 (cards, tables), `rounded-2xl` 16 / `rounded-sheet` 16 (modals, sheets), `rounded-full` (pills, avatars).
- Shadow: `shadow-xs` (cards, inputs), `shadow-sm` (selected segment), `shadow-md`, `shadow-lg` (menus, popovers, toasts), `shadow-xl` (modals, slide-outs), `shadow-xs-skeuomorphic` (buttons). `shadow-card` = xs and `shadow-float` = lg remain as aliases.
- Spacing: Tailwind's 4px scale. Page gutters `px-4 md:px-8` in portals, `container-app` on public pages. Sections 24–32px apart (`gap-6`/`gap-8`); metric card padding `px-4 py-5 md:px-5`; table cells `px-4 md:px-6`, `py-3 md:py-4`.

## Shared React components

Primitives in `src/components/ui` (restyled shadcn/ui):

- `Button` — `variant`: `primary` (black), `secondary` (white + gray ring), `tertiary`/`ghost`, `link`, `link-gray`, `text` (gold), `gold`, `destructive`, `destructive-solid`. `size`: `xs` 32 · `sm` 36 · `md` 40 (default) · `lg` 44 · `xl` 48 · `icon` 40 · `icon-sm` 36 · `icon-lg` 44. Props: `loading`, `trailingChevron`, `asChild`.
- `Badge` — `variant`: `gray`, `brand`, `success`, `warning`, `error`, `dark`, `modern`; `size` `sm`/`md`/`lg`; `shape` `pill`/`badge`; `dot`.
- `Input` (`inputSize` sm/md/lg), `Textarea`, `Select` (trigger `size` sm/md), `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `InputOTP`, `Label`, `Form` (react-hook-form + zod).
- `Tabs` — `TabsList variant`: `segmented` (Untitled button-border), `underline` (black label, gold line), `pills` (button-gray).
- `Table` (+ `bare` inside a card), `Dialog`, `AlertDialog`, `Sheet` (slide-out), `Drawer` (phone sheet), `DropdownMenu`, `Popover`, `Tooltip` (black), `Avatar`, `Skeleton`, `Accordion`, `Breadcrumb`, `Pagination`, `Sonner` toasts.

Composites in `src/components/data` (import from `@/components/data`):

- `KpiTile` — Untitled metric card: `label`, `value`, `previous`/`current` for the change, `goodWhen`, `icon`, `trend`, `action`, `footer`.
- `TableCard` — card with header (`title`, `badge`, `description`, `actions`) and a `toolbar` row for filters.
- `DataTable<T>` — `columns` (`id`, `header`, `cell`, `sortValue`, `numeric`, `hideBelow`), `getRowId`, `getRowLabel`, `pageSize`, `selectable` + `bulkActions`, `rowActions`, `loading`/`error`/`onRetry`, `filtered` + `onClearFilters`, `mobile` (card layout below 768px). Paginates and sorts by itself.
- `SearchField`, `FilterSelect`, `FilterBar` — the filter toolbar.
- `FormSection` + `FormRow` — Untitled settings layout (label and hint on the left, control on the right).
- `ConfirmDialog` — confirmation modal with an optional **required reason** (`reason`, `presets`); use it for every sensitive or audited action.
- `FeaturedIcon` (`theme` light/outline/modern/dark, `color`, `size`), `SectionHeader`, `DescriptionList`, `ActivityFeed`.
- `PortalPage`, `Panel`, `Row`, `Tag`, `Records`, `Choice`, `Field`, `Modal`, `SaveForm`, `Decision` (`components/data/portal.tsx`) — the older portal helpers, now on the Untitled look. Prefer `TableCard` + `DataTable` for new lists.

Feedback: `EmptyState` (modern featured icon, title, body, actions) and `ErrorState` (retry) in `src/components/feedback`. Every list has loading, empty and error states.

Shell: `PortalShell` (seller, admin and owner portals; 280px sidebar with sections and count badges), `AccountLayout` (buyer area inside the public layout), `TopNav`, `BottomNav`, `Footer`, `MobileHeader`, `PageHeader` (`title`, `description`, `actions`, `breadcrumb`, `eyebrow`, `divider`, `below`).

## Page patterns

- **Dashboard page**: `PortalPage` (title, description, actions) → a row of `KpiTile`s (`grid gap-4 sm:grid-cols-2 xl:grid-cols-4`) → charts and lists in cards (`grid gap-6 xl:grid-cols-3`).
- **List page**: `PortalPage` → `TableCard` with `toolbar` (`SearchField` + `FilterSelect`s) → `DataTable` with `rowActions`, bulk actions where they make sense, `mobile` card rendering.
- **Detail**: open records in a `Sheet` (slide-out, `SheetHeader`/`SheetBody`/`SheetFooter`) or a dedicated route with `PageHeader breadcrumb`.
- **Settings page**: one or more `FormSection`s with `FormRow`s, footer with Cancel (secondary) and Save (primary).
- **Decisions** (approve, return, reject, suspend, role change, sensitive setting): `ConfirmDialog` with `reason`, then `toast.success`.
- **Public marketplace pages**: `container-app`, `PageHeader` on desktop and `MobileHeader` on phones, white background, cards `rounded-card border border-line shadow-xs`.

## Rules

- White backgrounds, black text, black primary buttons, gold accents. No gradients except the one warm photo glow, no glass except the bottom nav, no dark mode, no emoji, no illustrations, no invented statistics.
- Every string goes through the dictionaries (en and rw); Kinyarwanda strings that are not the brief's exact terms carry `// TODO(native-review)`.
- Touch targets ≥ 44px (buttons under 44px extend their hit area); visible focus (2px gold ring); AA contrast.
- No horizontal scroll at 375, 390, 768, 1280 or 1440px in either language: long Kinyarwanda labels must wrap or truncate (`min-w-0`, `truncate`, `[overflow-wrap:anywhere]`).
