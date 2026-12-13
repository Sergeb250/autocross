# Shared components

Signature and listing components built once and reused by every screen (BRIEF §3, D-001 white and gold). Import from the folder index: `@/components/media`, `@/components/listing`, `@/components/filters`, `@/components/data`. Every specimen and state is on `/dev/ui` (Shared components section).

Conventions: named exports, one component per file, all strings through i18n (`listing.*`, `filters.*` and core keys), 44px touch targets, gold focus ring, `prefers-reduced-motion` handled globally. Cards use a stretched title link; buttons inside sit above it (no nested interactive elements). Components read data only through `src/services/queries`.

## Media (`src/components/media`)

| Component | Props | Notes |
|---|---|---|
| `GhostTitle` | `children: string`, `size?: 'card' \| 'hero'`, `align?: 'center' \| 'start'`, `className` | Huge faint model name, absolutely positioned; parent must be `relative overflow-hidden`. Use `ghostWord(model.name)` for long names. |
| `Podium` | `children?`, `spread?: 'normal' \| 'wide'`, `className`, `contentClassName` | Elliptical turntable; with children the children stand on its top face. |
| `ImageWell` | `make?`, `model?`, `label?`, `size?: 'sm' \| 'md' \| 'lg'`, `decorative?`, `className` | No-photo fallback: surface-2 with make + model in muted text. |
| `ListingImage` | `media?: Media \| null`, `alt?`, `sizes?`, `priority?`, `fit?: 'cover' \| 'contain'`, `resolveSrc?: (url) => string \| undefined`, `fallback?: {make, model, label}`, `wellSize?`, `className` (frame), `imgClassName` | srcSet + sizes, width/height, lazy + async (eager + high priority with `priority`), blur placeholder from `media.blurDataUrl`, ImageWell on missing/failed photos. `idb:` uploads need `resolveSrc` (pass the `useMediaSrc` resolver). |
| `Gallery` | `media: Media[]`, `title`, `fallback?`, `resolveSrc?`, `variant?: 'hero' \| 'framed'`, `thumbnails?`, `priority?`, `aspectClassName?`, `onIndexChange?` | Embla carousel; Exterior / Interior / Engine tabs only for kinds present (≥2 sections); "3/12" counter; arrows ≥768; thumbnails ≥1024; arrow keys. Helpers `gallerySlides`, `galleryTabs`. |

## Listing (`src/components/listing`)

| Component | Props | Notes |
|---|---|---|
| `PriceTag` | `price: Money`, `compact?`, `negotiable?`, `discountedPrice?`, `discountPct?`, `size?: 'sm' \| 'md' \| 'lg' \| 'xl'`, `align?` | "RWF 32,500,000" (muted unit), compact "RWF 32.5M", "$24,900", "Negotiable", struck-through original + "−15%". |
| `VerifiedBadge` | `verification`, `variant?: 'label' \| 'pill' \| 'icon'` | Only for `status === 'verified'`; popover with the exact scope text (never implies inspection). |
| `Rating` | `rating?: {avg, count}`, `size?`, `showCount?` | Gold stars or "Not rated" (no empty stars). |
| `FitBadge` | `fit?: PartFit`, `universal?`, `showNotes?` | "Fits RAV4 2019 · Seller-provided"; renders only with `PartView.fit` (or universal). |
| `StockLabel` | `stock: PartStock`, `showUpdated?` | All stock states incl. stale "Confirm availability with seller". |
| `StatusChip` | `status: ListingStatus` | Every status, BRIEF §3 colours adapted to D-001. |
| `SpecTile` | `icon?`, `value`, `unit?`, `label`, `variant?: 'tile' \| 'stat'` | Detail 2×2 tiles; Showroom stat row. |
| `ConditionBadge` | `condition` | NEW / USED (white, gold border). |
| `FeaturedBadge` | `variant?: 'pill' \| 'tab'`, `year?` | Gold-dot pill; gold ribbon tab for grid cards. |
| `OemNumber` | `number`, `label?` | Monospace number with copy button + toast. |
| `PhotoIconButton` | button props + `label`, `active?`, `asChild?` | White 36px square on photos (44px hit area). |
| `FavoriteButton` | `listingType`, `listingId`, `variant?: 'circle' \| 'square'`, `compact?`, `disabled?` | Optimistic `useToggleFavorite`; visitors → `useRequireAuth('favorite', …)`; `aria-pressed`. |
| `ShareButton` | `title`, `url?`, `variant?: 'circle' \| 'square' \| 'button'` | `navigator.share`, else copy + "Link copied". `shareLink(t, {url, title})` for menus. |
| `ContactActions` | `listingType`, `listingId`, `listingRef`, `contactTitle`, `channels?`, `variant?: 'bar' \| 'reveal' \| 'pill'`, `size?: 'md' \| 'lg'`, `revealedContact?`, `disabled?` | Every tap → `useContactSeller`; DEMO_MODE shows a toast instead of opening tel:/wa.me; WhatsApp text from `lib/contact`. `bar` = Call circle + "WhatsApp seller"; `reveal` = Show contacts revealing numbers inline; `pill` = small outline pill, numbers in a popover. Hook: `useSellerContact`. |
| `ReportDialog` | `listingType`, `listingId`, `open?`, `onOpenChange?`, `trigger?` | Reasons RadioGroup + note (react-hook-form + zod); trigger runs `useRequireAuth('report')`; handles `already_reported` and `own_listing`; success toast. |
| `ListingMenu` | `listingType`, `listingId`, `title`, `href`, `variant?: 'circle' \| 'square'` | ⋯ menu: Share, Report. |
| `FeaturedCard` | `car: CarView`, `priority?`, `resolveSrc?`, `size?: 'card' \| 'hero'` | Ref 03 featured card: badge, heart, GhostTitle, framed photo on Podium, "RWF 68,500,000 · 2.8L Diesel · 4×4", ↗. |
| `CarCard` | `car: CarView`, `variant?: 'mobile' \| 'grid' \| 'list'`, `priority?`, `resolveSrc?`, `showContacts?` | BRIEF §9 phone anatomy; ref 05 desktop grid; horizontal list (stacks below 640px). |
| `WishlistCard` | `item: ListingView`, `priority?`, `resolveSrc?` | Ref 02 favorites card for cars and parts. |
| `PartCard` | `part: PartView`, `variant?: 'mobile' \| 'grid' \| 'list'`, `priority?`, `resolveSrc?`, `showContacts?` | Photo on surface-2, brand, name, OEM copy, condition/origin chips, FitBadge, StockLabel, price, Show contacts. |
| `SellerCard` | `seller: SellerSummary`, `activeListings?`, `opening?: {openNow, today, nextOpen}`, `variant?: 'card' \| 'compact'` | Monogram, type, VerifiedBadge + scope text, rating, district, joined, active listings, hours, link to `/sellers/:slug`. |

Helpers: `carHeading`, `carHref`, `partHref`, `partName`, `coverMedia`, `ghostWord`, `absoluteUrl`, tone maps `TONE_TEXT/DOT/FILL`.

## Filters (`src/components/filters`)

All filter components are controlled: `state: CarUrlState | PartUrlState` + `onChange(next)`; the page owns URL syncing (`parseCarSearch` / `serializeCarSearch`). Panels apply every change at once; sheets keep a draft until "Show N".

| Component | Props | Notes |
|---|---|---|
| `Chip` | button props + `active?`, `onRemove?`, `count?`, `size?: 'md' \| 'sm'`, `asChild?` | 40px pill (32px dense); removable with X. |
| `ColourSwatches` | `options: {value, label, hex, count?, light?}[]`, `value`, `onValueChange`, `multiple?`, `label`, `size?` | Gold ring + check. `COLOUR_FAMILY_HEX`, `LIGHT_FAMILIES`. |
| `HistogramRangeSlider` | `histogram?`, `min?`, `max?`, `onValueCommit({min, max})`, `currency`, `onCurrencyChange?`, `loading?`, `label?`, `hideLabel?` | Bars in range gold-ink, outside line; dual-thumb Slider; typed min/max; RWF/USD toggle. |
| `ActiveFilterChips` | `chips` (from `carFilterChips` / `partFilterChips`), `onRemove(chip)`, `onClearAll?` | Formats range chips. Names via `useSearchNames()`. |
| `FilterPanel` | `state`, `onChange`, `overrides?` | Desktop /cars column (full BRIEF §9 list). |
| `FilterSheet` | `state`, `onChange`, `open?`, `onOpenChange?`, `trigger?`, `overrides?` | Phone /cars Drawer with sort; sticky Reset + live "Show 128 cars" (`useCarCount`). |
| `PartFilterPanel` / `PartFilterSheet` | same as the car versions with `PartUrlState` | Category tree, brand, condition, origin, price, availability, seller type, verified, district (+ sort in the sheet). Reset keeps the vehicle (`resetPartPanel`). |
| `SortSelect` | `kind: 'car' \| 'part'`, `value?`, `onValueChange` | Results-header sort. |
| `ViewToggle` | `value?`, `onValueChange` | Grid / list. |
| `ScopeSwitch` | `current: 'cars' \| 'parts'` | "Cars \| Spare parts" links. |
| `Combobox`, `RangeSelect`, `ToggleMoreGroup`, `CheckList`, `CategoryTree`, `FilterSection` | see files | Building blocks of the panels. |

`overrides?: { facets?, histogram?, count? }` replaces the queried data (previews, tests). Hooks: `useCarFilterData`, `usePartFilterData`, `useSearchNames`; helpers `toggleIn`, `countOf`, `yearOptions`, `MILEAGE_STEPS`, `ENGINE_STEPS`.

## Data (`src/components/data`)

| Component | Props | Notes |
|---|---|---|
| `KpiTile` | `label`, `value`, `previous?`, `current?`, `goodWhen?: 'up' \| 'down' \| 'neutral'`, `periodLabel?`, `trend?: number[]`, `icon?`, `loading?` | Change vs previous period with success/danger tone; sparkline. |
| `Sparkline` | `values`, `label?` | Gold-ink line, 10% fill. |
| `ResultsSkeleton` | `kind?: 'car' \| 'part' \| 'wishlist' \| 'featured' \| 'kpi'`, `variant?: 'mobile' \| 'grid' \| 'list'`, `count?`, `layout?` | Card-shaped placeholders in the results layout (grid: 2 columns from 768, 3 from 1280). |
