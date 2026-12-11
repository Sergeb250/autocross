# Progress

Tick items as they are finished. Notes on blocked items and fallbacks go at the bottom.

## Phase 1 · Foundation

- [x] Vite + React 19 + TypeScript (strict) project in the repository root, configs written by hand
- [x] Dependencies installed (TypeScript pinned to 6.0.3, see D-002)
- [x] Design tokens in `src/index.css` (white and gold, D-001), Urbanist self-hosted
- [x] shadcn/ui primitives added
- [ ] shadcn/ui primitives restyled to the tokens (no default look left)
- [x] Types (`src/types`), config (`src/config`), money/dates/clock/PRNG
- [x] i18n core: provider, `useT`, `useFormat`, typed en/rw, namespaces merged at startup, rw lazy-loaded
- [x] Store skeleton (locale, terms, session, overrides)
- [x] Router with every §9 route as a lazy shell, guards, route handles
- [ ] Image pipeline: `scripts/fetch-images.mjs`, review, `scripts/optimize-images.mjs`, credits
- [ ] Seed data (`src/mocks`)
- [ ] Services, query hooks, store overlay, IndexedDB photos, unit tests
- [ ] Shared composites (§3 signature components)
- [ ] Layouts: Public (TopNav, BottomNav, footer), Dashboard, Admin
- [ ] Static pages, `/credits`, 404
- [ ] `/dev/ui` with every token and component state; screenshots compared with references
- [ ] Phase 1 gate: typecheck, lint, test, build; commit

## Routes (§9)

- [ ] First-run gate (EN/RW → terms → phone → OTP → agree)
- [ ] `/` Home (mobile + desktop)
- [ ] `/cars` (mobile list + FilterSheet; desktop FilterPanel + grid/list)
- [ ] `/cars/:slug`
- [ ] `/showroom`
- [ ] `/parts`
- [ ] `/parts/:slug`
- [ ] `/sellers/:slug`
- [ ] `/favorites`
- [ ] `/saved-searches`
- [ ] `/account`
- [ ] `/login`
- [ ] `/register`
- [ ] `/recover`
- [ ] `/sell`
- [ ] `/sell/car` (+ edit mode)
- [ ] `/sell/part` (+ edit mode)
- [ ] `/dashboard` overview
- [ ] `/dashboard/inventory`
- [ ] `/dashboard/enquiries`
- [ ] `/dashboard/performance`
- [ ] `/dashboard/business`
- [ ] `/dashboard/team`
- [ ] `/dashboard/verification`
- [ ] `/admin` dashboard
- [ ] `/admin/review`
- [ ] `/admin/reports`
- [ ] `/admin/verification`
- [ ] `/admin/users`
- [ ] `/admin/businesses`
- [ ] `/admin/catalogue`
- [ ] `/admin/promotions`
- [ ] `/admin/localization`
- [ ] `/admin/audit`
- [ ] `/admin/settings`
- [ ] `/about`, `/contact`, `/help`, `/safety`, `/terms`, `/privacy`
- [ ] `/credits`
- [ ] 404
- [ ] `/dev/ui` (development only)

## Done criteria (§11)

- [ ] Every route complete with mock data at 375, 390, 768, 1280 and 1440 px, no horizontal scroll, loading/empty/error states on every list
- [ ] Filters, sort, view and pagination correct; survive reload and the back button
- [ ] Flow: first-run gate → search → filter → detail → "Show contacts" records an enquiry that appears in the seller dashboard
- [ ] Flow: sell wizard (photo upload, reordering) → submit → review queue → approve publishes to /cars
- [ ] Flow: "Return for changes" shows the reason in the seller dashboard; every decision writes an audit entry
- [ ] Flow: a report reaches the reports queue
- [ ] Flow: on /parts, vehicle selection filters by real fitment records only
- [ ] Favorites, saved searches, enquiries, drafts and uploaded photos persist across reloads; "Reset demo" clears them
- [ ] EN/RW switches every interface string
- [ ] Unit tests: filtering, sorting, pagination; search parser; fitment matching and source labels; stale-stock rule; formatMoney; role and ownership guards; status transitions (no self-approval)
- [ ] Playwright smoke tests for the flows above
- [ ] typecheck, lint, test, build pass; no console errors, React warnings or broken images
- [ ] Final visual pass: Home, Cars (mobile + desktop), filter sheet, car detail, Showroom, Parts, seller dashboard compared with the references

## Notes

- No Python on this machine, so no `rembg` cut-outs: featured cards and the Showroom use the framed photo (brief fallback, D-006).
