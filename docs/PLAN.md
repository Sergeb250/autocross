# AUTOCROSS build plan

Frontend MVP on mock data (`BRIEF.md` is the spec; `docs/blueprint.md` gives field detail; `docs/DECISIONS.md` records overrides, starting with **D-001: white and gold only**).

## Phases

| Phase | Owner | What | Gate |
|---|---|---|---|
| 1a Contracts | Lead | Vite/TS/ESLint/Prettier/Vitest/Playwright config, dependencies, shadcn primitives added, design tokens (`src/index.css`), types (`src/types`), config (`src/config`), money/dates/clock/PRNG, i18n core and namespaces, store skeleton, router with every route as a lazy shell | typecheck + lint pass |
| 1b Foundation (parallel, lead-owned) | Lead + delegates | Images (fetch, review, optimize, credits) · seed data (`src/mocks`) · lib + services + store overlay + query hooks + unit tests · restyled shadcn primitives | each piece self-checks |
| 1c Shared composites (parallel, lead-owned) | Lead + delegates | Shell (TopNav, BottomNav, layouts, footer, login sheet, account menu, guards, static pages, credits, 404) · listing composites (cards, badges, contact actions, gallery, report dialog) · filter composites (panel, sheet, histogram slider, swatches, chips) · `/dev/ui` | typecheck, lint, test, build; `/dev/ui` screenshots compared with references |
| 2 Screens (parallel) | Workstreams A–F | Every route in §9, own `src/features/<name>/` only | typecheck, lint, test, build; screenshots per screen |
| 3 Integration and QA | Lead | Cross-flow wiring, e2e smoke tests, visual pass, a11y, performance, i18n completeness, `docs/rw-review.md` | all §11 done criteria |

Every phase ends with `npm run check` passing and a commit.

## Ownership during Phase 2 (frozen shared code)

Lead-owned and frozen: `src/components/**`, `src/index.css`, `src/types/**`, `src/mocks/**`, `src/services/**`, `src/store/**`, `src/lib/**` (including `src/lib/i18n/core` and `src/lib/i18n/namespaces`), `src/app/**`, `src/config/**`, `package.json`, configs. A workstream that needs a change writes it to `docs/requests/<workstream>.md` and works around it inside its own folder until the lead applies it. Workstreams never install packages.

| Workstream | Folder | Routes |
|---|---|---|
| A. Discovery | `src/features/discovery/` | `/`, `/cars`, `/cars/:slug`, `/showroom` |
| B. Parts and sellers | `src/features/parts/` | `/parts`, `/parts/:slug`, `/sellers/:slug` |
| C. Account | `src/features/account/` | first-run gate, `/login`, `/register`, `/recover`, `/favorites`, `/saved-searches`, `/account` |
| D. Sell | `src/features/sell/` | `/sell`, `/sell/car`, `/sell/part`, `/sell/car/:id/edit`, `/sell/part/:id/edit` |
| E. Seller dashboard | `src/features/dashboard/` | `/dashboard`, `/dashboard/{inventory,enquiries,performance,business,team,verification}` |
| F. Admin | `src/features/admin/` | `/admin`, `/admin/{review,reports,verification,users,businesses,catalogue,promotions,localization,audit,settings}` |
| Lead | `src/app/pages/` | `/about`, `/contact`, `/help`, `/safety`, `/terms`, `/privacy`, `/credits`, 404, `/dev/ui` |

Each page module is `src/features/<ws>/pages/<name>-page.tsx` with a default export; the router (`src/app/router.tsx`) lazy-loads it. Feature copy goes in `src/features/<ws>/i18n/{en,rw}.ts` and is referenced as `t('<ws>.<path>')`.

## Architecture

```
src/
  app/          router, providers, layouts (root, public, dashboard, admin), guards, static pages
  config/       brand.ts (name), demo.ts (DEMO_NOW, demo accounts, role homes, OTP, store key)
  components/ui shadcn primitives restyled to tokens
  components/   shared composites (BRIEF §3 signature components) — catalogue in docs/COMPONENTS.md
  features/     discovery, parts, account, sell, dashboard, admin
  mocks/        seed datasets and generators (seeded PRNG), image manifest and credits
  services/     mock API (only data access for the UI) + TanStack Query hooks — docs/SERVICES.md
  store/        persisted overlay (zustand persist, versioned) + IndexedDB photo blobs
  lib/          money, dates, clock, prng, locale, search parser, filters/sort/paginate, fitment, status, permissions, i18n
  types/        data model (BRIEF §7)
scripts/        fetch-images, optimize-images, screenshots
```

Data flow: component → query hook (`src/services/queries`) → service function (`src/services/*`, validates input with zod, enforces role and ownership, simulated 150–400 ms latency, 0 in tests) → `getDb()` (seed from `src/mocks`, loaded lazily, merged with the persisted overlay from `src/store`). Writes go to the overlay. Components never import `src/mocks` (ESLint enforces it).

## Contracts

- **Tokens:** `src/index.css`. Default Tailwind colours, shadows, radii and text sizes are cleared; only tokens exist (`bg-surface`, `text-gold-ink`, `rounded-card`, `shadow-card`, `text-h2`, …). See D-001 for the white-and-gold roles.
- **Types:** `src/types` (`CarListing`, `PartListing`, `Business`, `Enquiry`, `CarSearchParams`, `PartSearchParams`, `SeedDb`, …).
- **i18n:** `useT()` → `t('nav.home')`, `t('common.results', { count })`; `useFormat()` → `money`, `km`, `cc`, `date`, `time`, `relative`, …; `usePageTitle()` on every page.
- **Store:** `useAppStore` (`src/store/app-store.ts`): locale, termsAcceptance, session `{ role, userId }`, visitorId, localization overrides, plus the data overlay.
- **Demo roles:** Visitor, Buyer (Aline Uwase), Individual seller (Eric Niyonzima), Dealer (Jean Claude Habimana), Parts shop (Grace Ingabire), Moderator (Patrick Nshimiyimana), Admin (Diane Mukamana). Ids in `src/config/demo.ts`. Role homes in `ROLE_HOME`; `canRoleSee()` in `src/app/guards.tsx`.
- **URL state:** filters, sort, view and page live in search params via `src/lib/search-params.ts`. 24 results per page.
- **Contact:** every Call / WhatsApp / Show contacts tap records an enquiry; in demo mode the link is not opened and a toast shows the number.
- **Privacy:** public responses never include `vinPrivate` or `plateNumberPrivate`; screens show "Hidden for privacy".

## Mock datasets (`src/mocks`)

Locations (30 districts, Kigali sectors) · 16 makes, ~45 model generations, ~80 variants · 12 businesses (5 dealers, 5 parts shops, 2 wholesalers; 8 verified, 2 pending, 2 unverified; 7 rated) · 24 users covering every role · 58 cars (48 published incl. 6 featured, 4 submitted, 2 changes requested, 2 paused, 1 sold, 1 draft) · 64 parts with fitments (10 universal, 8 stale stock) · 30 days of daily stats · 140 enquiries · 9 reports · 6 verification cases · 26 reviews · 8 promotions · 60 audit entries · notifications · admin settings · image credits. All deterministic (seeded PRNG, `DEMO_NOW` = 2026-12-11 18:00 Kigali).

## Visual loop

`npm run screenshots -- --route <path> --name <name>` writes `docs/screenshots/<name>-390.png` and `-1440.png`. Open them next to the matching file in `design-references/`, list differences (spacing, radius, size, weight, alignment, shadow, image framing), fix, repeat.
