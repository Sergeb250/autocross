# Decisions

Judgement calls made during the build, newest last. Where a decision overrides `BRIEF.md`, it says so.

## D-001 · Palette: white and gold only (user direction, 11 Dec 2026)

The user asked mid-build: "use white and gold color only, white bg button, gold text on button, white as primary". This **overrides the black fills in BRIEF.md §3** (black primary pill, ink-filled active chips, black Sell circle, black ↗ circle, black "Selling a car or parts?" card, black NEW/USED badges).

- Backgrounds: `canvas` and `surface` are white `#FFFFFF`. Inner panels, inputs and image wells use a warm white `surface-2 #FBF8F3`. Hairlines are warm `line #ECE6DA`.
- **Primary = white.** Primary buttons: white fill, `gold-ink #8C6A2E` label, 1px `gold #C8A96A` border, card shadow; hover `gold-soft #F6EFE1`; pressed `gold-press #EFE3CB`.
- Gold text and icons on white always use `gold-ink` (4.98:1, passes AA). The champagne `gold #C8A96A` is 2.25:1 on white, so it is used only for borders, rings, dots, ribbons, swatch rings, seals and focus rings, never for text.
- Active chips, pills and segmented tabs: `gold-soft` fill, `gold` border, `gold-ink` bold label. Inactive: white with a `line` border and `ink-2` label.
- Bottom nav: active item `gold-ink` icon and bold label; the Sell icon sits in a 40px white circle with a gold border and `gold-ink` icon.
- No black fills anywhere. Text keeps a warm near-black (`ink #1B1813`, `ink-2 #4A443A`, `muted #7A7468`) because body copy has to stay readable.
- Status colours (success, warning, danger) are kept for meaning only: published, pending, rejected, out of stock and form errors.
- Charts: views in `gold-ink` (solid line, 10% fill), contact taps in `gold` (dashed line), gridlines in `line`.
- `GhostTitle` uses a 7% gold-ink tint; the `Podium` goes from white to `#E6DCC8`; the warm glow gradient is unchanged.
- Favicon: gold rounded square with a white A.

## D-002 · TypeScript 6.0.3, not 7.0

`typescript@latest` is 7.0.2 (the native port), but `typescript-eslint@8.75` supports `typescript >=4.8.4 <6.1.0` and TypeScript 7 does not ship the classic compiler API. Pinned `typescript ~6.0.3`, the newest version the lint stack supports.

## D-003 · React Router 8

Version 8 removed `react-router-dom`. `createBrowserRouter` comes from `react-router` and `RouterProvider` from `react-router/dom`. Routes use lazy route modules (`lazy: () => import(...)`), one chunk per page.

## D-004 · shadcn CLI 4 output fixed by hand

The CLI wrote the components into a literal `@/components/ui` folder at the repository root (the root `tsconfig.json` had no `paths`) and imported `cn` from a new `cn` npm package. The files were moved to `src/components/ui/`, the imports point at `src/lib/utils.ts` (clsx plus a tailwind-merge configured for the custom token utilities, which the `cn` package cannot be told about), and the `cn` and `next-themes` packages were removed (light theme only). `paths` was added to the root `tsconfig.json` so later CLI runs resolve the alias.

## D-005 · Default Tailwind scales cleared

`index.css` clears Tailwind's default colour, shadow, radius, font and text scales (`--color-*: initial` and so on). Only the tokens exist, so `bg-blue-500`, `shadow-lg` or `rounded-md` do not compile into anything. This enforces the no-slop rules at build time.

## D-006 · No background-removed cut-outs

Python is not installed on this machine, so `rembg` is unavailable. Following the brief's fallback, featured cards and the Showroom show the framed photo instead of a transparent cut-out on the Podium.

## D-007 · Demo clock

The seed data is anchored to `DEMO_NOW` (11 Dec 2026, 18:00 Kigali). New user actions are stamped `DEMO_NOW` plus the real time elapsed since page load, so they always sort after the seed data and relative times stay stable.

## D-008 · Kinyarwanda plurals

CLDR has no plural rules for Kinyarwanda. Plural dictionary entries use the English one/other categories for both languages.

## D-009 · Muted text darkened for AA

The brief's muted `#8B8B91` is about 3.4:1 on white, which fails WCAG AA for 13px meta text. Under D-001 the muted tone is the warm `#7A7468` (4.6:1).

## D-010 · Phase 1 delegated in parallel under the lead

The brief makes Phase 1 the lead's sequential job. The lead wrote the contracts (tokens, types, i18n, store skeleton, router, configs) and then delegated independent Phase 1 pieces (images, seed data, services, primitive restyle, shared composites) to subagents. All of it stays lead-owned and is frozen during Phase 2.

## D-011 · Commits on `main`

This was not a git repository. It was initialised with `main` and the phase commits go there; there is no remote or shared default branch to protect.

## D-012 · Locale tags

English formats with `en-RW`. Kinyarwanda uses `rw-RW` when the runtime has the data and falls back to `en-RW` otherwise. Relative times ("5 min ago") are phrased by the dictionaries so Kinyarwanda never falls back to English text.

## D-013 · i18n namespaces

Core vocabulary lives in `src/lib/i18n/core`. Lead-owned namespaces `shell`, `listing`, `filters` and `pages` live in `src/lib/i18n/namespaces`. Each workstream owns `src/features/<name>/i18n/{en,rw}.ts`. English ships in the main bundle; the Kinyarwanda bundle is a separate chunk, preloaded before first render when the user chose it.

## D-014 · Comparing RWF and USD prices

Filtering and sorting across currencies use a demo exchange rate stored in admin settings (`fxRwfPerUsd`, 1,450). It is used only for comparison; prices always display in their own currency.

## D-015 · `/dev/ui` labels in English

The design-system page only exists in development builds, so its labels are plain English rather than dictionary strings.

## D-016 · Vehicle model = one generation

`VehicleModel` is one generation (for example RAV4 XA50, 2018 onwards). Its `slug` is the nameplate slug shared by all generations (`rav4`), so "model" filters cover every generation and "generation" filters by model id.

## D-017 · Image files

Original downloads live in `images-src/` (not served). `scripts/optimize-images.mjs` writes the 480/960/1440 WebP derivatives and blur placeholders to `public/images/`.

## D-018 · Photos per car listing

Listings use only distinct, licensed photos of the right model generation, so the number of media items per car is bounded by what Wikimedia Commons offers for that generation (target 6 or more, never duplicated within a gallery).

## D-019 · Individual sellers may list used parts

`PartListing.businessId` is optional. Parts shops and wholesalers always attach their business; an individual seller can list a used part under their own name. The brief lists `businessId` on parts without saying it is required, and the sell wizard is open to individual sellers.

## D-020 · 60 days of daily stats

The brief asks for 30 days of daily views and contact taps, but the dashboard KPIs show the change against the previous 30 days. The seed generates 60 days so both periods are real numbers computed from data.
