# AUTOCROSS — Frontend MVP build brief (for Claude Code)

Build **AUTOCROSS**, a Rwanda-first marketplace for cars and spare parts, as a complete, production-grade **React** frontend that runs entirely on **mock data, with no backend**. Every screen, flow and role in this brief must be built and working. It has to look and feel like a shipped product from a top design studio and match the screenshots in `design-references/`. It must not look like a template or a generic AI build.

Brand name: **AUTOCROSS**. Keep it in one constant (`src/config/brand.ts`) so it can be renamed. Tagline: "Cars. Spare parts. One trusted marketplace."

---

## 0. How to work

1. Before writing code, read this file, `CLAUDE.md` and `docs/blueprint.md` (the product blueprint; use it for field-level detail, but where it conflicts with this brief, this brief wins for MVP scope). Then open every image in `design-references/`.
2. Write `docs/PLAN.md` (phases, routes, shared components, mock datasets, workstream ownership) and `docs/PROGRESS.md` (a checklist of every route in §9 and every item in §11). Tick items as you finish them. Record judgement calls in `docs/DECISIONS.md` instead of stopping to ask.
3. The build is long and your context may be compacted. Before each phase or screen, re-read the relevant sections of this file and the matching reference image.
4. Phases:
   - **Phase 1: Foundation (lead, sequential).** Project setup, all dependencies, tokens, fonts, restyled shadcn/ui, shared components, types, all mock data, mock services, store, i18n, layouts and the router. Register every route from §9 with a lazy import of its page module under `src/features/<workstream>/`, each starting as a minimal shell. End the phase with a development-only `/dev/ui` page that shows every token and shared component in every state. Screenshot it and compare it with the references before moving on.
   - **Phase 2: Screens (parallel).** Six workstreams (§10). If you can run subagents or parallel workflows, give each workstream to its own agent. Otherwise build them in order. A workstream edits only its own `src/features/<name>/` folder, including its own i18n namespace files. Shared components, tokens, types, mocks, services, `package.json` and the router are owned by the lead and frozen during Phase 2. A workstream that needs a change reports it to the lead instead of copying or forking shared code. Workstreams don't install packages.
   - **Phase 3: Integration and QA (lead, sequential).** Cross-flow wiring, tests, the visual comparison pass, polish and the final checks in §11.
5. Quality gates at the end of every phase: `typecheck`, `lint`, `test` and `build` all pass. Then commit with a clear message (run `git init` first if this isn't a repository).
6. Visual loop for every screen: run the dev server, capture Playwright screenshots at 390×844 and 1440×900 into `docs/screenshots/`, and open them beside the matching reference. List the differences (spacing, radius, size, weight, alignment, shadow, image framing), fix them, and repeat until the screen matches.
7. Finish everything. No stub pages, "coming soon" panels or TODOs visible in the UI. If something is truly blocked (for example, no network access for images), use the fallback this brief gives and note it in `docs/PROGRESS.md`.
8. Never delete or overwrite `BRIEF.md`, `CLAUDE.md`, `design-references/`, `docs/` or `photos/`. Create the Vite project in the repository root without a scaffolder that wipes existing files: scaffold in a temporary folder and move the files in, or write the config by hand. After setup, fill in the real commands in `CLAUDE.md`.

---

## 1. Product

- Buyers browse for free and contact sellers directly by phone or WhatsApp. There are no payments, cart, checkout, offers or bookings.
- Two catalogues, cars and spare parts, share one account system and one seller dashboard. One account can both buy and sell. Dealers, parts shops and wholesalers have business profiles with staff.
- Trust comes from verified sellers (verification never implies that a vehicle or part was inspected), clear listing details, a private VIN and plate number, and reporting with moderation.
- Users: buyers and mechanics in Kigali on mid-range Android phones and slow mobile data; dealers and parts shops managing stock on laptops; moderators reviewing listings at a desk.
- Languages: English and Kinyarwanda throughout.

---

## 2. Design references (`design-references/`)

These screenshots are the design spec. Match their layout, proportions, spacing, radii, type weights and component styling as closely as possible, then apply AUTOCROSS content and the palette in §3. Ignore their brand names, logos, people and sample text. Show car makes as text, never as manufacturer logos.

| File | What to take from it | Used for |
|---|---|---|
| `01-mobile-home-kit.png` | Greeting header, search with filter button, promo card, round make grid, "Top deals" chips | Mobile Home structure |
| `02-mobile-results-wishlist-filter.png` | Cards with specs top-right and a black CTA; wishlist cards with NEW/USED badges; Sort & Filter sheet with chips, histogram price slider, Reset/Apply | Mobile results, favorites, filter sheet |
| `03-mobile-showroom-detail.png` | **The quality bar for every screen.** Big headline, category pills, featured card with a huge faint model name behind the car and a round ↗ button; showroom with a turntable podium and "01 / 05" counter, stat row, colour swatches; detail screen with Exterior/Interior/360° switch, 2×2 spec tiles, sticky price and CTA; floating frosted bottom nav | Featured carousel, Showroom, car detail, bottom nav |
| `04-desktop-search-sidebar.png` | Tabs, location selector, filter sidebar, histogram price range, 3-column results | Desktop results layout |
| `05-desktop-catalogue-cards.png` | "Cars \| Spare parts" switch, selects, segmented toggles, colour swatches, active-filter chips, sort, grid/list toggle; cards with photo, heart, views count, TOP ribbon, "Show contacts" pill and grey price panel | Desktop top nav, filter panel, card anatomy |

---

## 3. Visual system: use these tokens exactly

Define them as CSS variables, map them into the Tailwind theme, and restyle every shadcn/ui primitive to them. Nothing should keep the default shadcn look.

**Colour: black, white and champagne gold**

| Token | Value | Use |
|---|---|---|
| canvas | #F4F4F1 | App background |
| surface | #FFFFFF | Cards, sheets, nav |
| surface-2 | #F7F7F5 | Inner panels, inputs, image wells |
| ink | #0B0B0C | Text, primary buttons, active pills |
| ink-2 | #3B3B40 | Secondary text |
| muted | #8B8B91 | Meta text, placeholders |
| line | #E8E8E4 | Borders, dividers |
| gold | #C8A96A | Accent only: featured ribbons, active dots, selected swatch rings, verified seals, focus rings |
| gold-soft | #F4ECDD | Gold-tinted backgrounds |
| gold-ink | #8C6A2E | Gold text on light surfaces (#C8A96A text on white fails contrast) |
| success | #1E9E5A on #E8F6EE | Available, in stock, published |
| warning | #B7791F on #FBF2E3 | Pending, stale stock |
| danger | #D14343 on #FCEBEB | Errors, rejected, out of stock |

Light theme only. There is one gradient only: the warm glow behind hero and detail cars, `radial-gradient(120% 70% at 50% 0%, #F1E4CC 0%, transparent 65%)`.

**Type.** Urbanist (`@fontsource-variable/urbanist`, self-hosted), weights 400–800.
Display 44/48 800 (mobile 32/36) · H1 32/38 700 · H2 24/30 700 · H3 18/24 700 · body 15/22 500 · small 13/18 500 · badge 11/14 700 uppercase, +0.08em tracking. Prices and specs use 700 with tabular figures and smaller muted units ("2,494 cc"). Listing refs and part numbers use ui-monospace at 13px.

**Radius.** Sheets and feature cards 28 · cards 22 · tiles, inputs and image wells 16 · small buttons 12 · pills and icon buttons fully round.

**Shadow (only two).** Card: `0 1px 2px rgb(16 16 20 / .04), 0 8px 24px rgb(16 16 20 / .06)`. Float: `0 16px 40px rgb(16 16 20 / .12)`. Desktop cards also get a 1px line border.

**Layout.** 4px grid · mobile gutter 20, designed at 390×844 · card padding 16–20 · section gap 32 · desktop container 1280 with 24px gutters · filter column 296. Breakpoints: mobile below 768 (bottom nav, sheets); tablet 768–1023 (top nav, two-column grid, filters in a sheet); desktop 1024 and up.

**Icons.** lucide-react with strokeWidth 1.75; 20px in nav, 18px inline, 16px for meta. WhatsApp buttons use the official glyph (`react-icons/si` SiWhatsapp). No other brand icons.

**Motion.** 150–250ms ease-out; sheets 280ms; carousels use scroll-snap; respect `prefers-reduced-motion`. No bounce, parallax or confetti.

**Status chips.** Draft: muted outline · submitted: warning · changes requested: warning · published: success · paused: ink-2 neutral · sold: ink · out of stock: danger · expired: muted · rejected: danger · archived: muted.

**Charts.** Views in ink with an 8% ink fill, contact taps in gold, gridlines in line colour, no decoration.

**Signature components.** Build each once in `src/components/` and reuse it everywhere.

- `GhostTitle`: the model name (e.g. PRADO) in Urbanist 800 at 120–180px (96px on mobile), uppercase, `rgb(11 11 12 / .05)`, behind the car and clipped by its card.
- `Podium`: an elliptical turntable under the car (white to #DADADD, soft inner shadow).
- `IconCircle`: a 44px white circle with the card shadow, for back, share, heart, search and bell (the bell shows a gold dot when there are unread notifications).
- `Button` variants: black pill primary (52px on mobile, 44px on desktop, optional chevron), outline pill secondary, text button.
- `Chip`: a 40px pill. Active is ink fill with white text; inactive is white with a line border. Removable chips have an X.
- `BottomNav` (mobile): white at 80% with backdrop-blur-xl, radius 28, float shadow, inset 12px from the screen edges and above the home indicator. Items: Home · Cars · Spare parts · Sell · Account. The Sell icon sits in a 40px black circle. Active item: ink icon and bold label.
- `TopNav` (desktop, 72px, white, bottom line): wordmark · Cars · Spare parts · Showroom · district selector (MapPin, "All Rwanda") · centred search pill (520px, scope select inside) · "+ Sell" light pill · favorites heart with count · bell with a notifications popover · avatar menu · divider · EN/RW with a globe icon.
- `Wordmark`: AUTOCROSS in Urbanist 800, uppercase, tracking −0.04em, followed by a 6px gold square. Favicon: a black rounded square with a gold A. No car pictogram.
- Also: `FeaturedCard`, `CarCard` (mobile, desktop grid and desktop list variants), `WishlistCard`, `PartCard`, `SpecTile`, `PriceTag`, `VerifiedBadge`, `FitBadge`, `StockLabel`, `StatusChip`, `ContactActions`, `FilterPanel`, `FilterSheet`, `HistogramRangeSlider`, `ColourSwatches`, `ActiveFilterChips`, `ImageWell`, `KpiTile`, `EmptyState`, `ErrorState`.

---

## 4. No AI slop: hard rules

- No purple, blue or rainbow gradients, gradient text, glowing blobs, neon, glass cards (glass is allowed only on the bottom nav), dark mode, or default-looking shadcn.
- No emoji, illustrations, AI-generated images or generic car pictograms as filler. Images come from §8. A listing without a photo shows an `ImageWell` (surface-2 with the make and model in muted text).
- No lorem ipsum, testimonials, "trusted by 10,000+" claims, press logos or invented statistics. Every number on screen is computed from the mock data.
- No generic landing-page sections: no three icon feature cards, no "Why choose us", no centred hero with two buttons.
- No UI for features without data. Hide the 360° tab without spin frames, hide video without a video, hide "Also available in" without matching units, and show "Not rated" instead of empty stars.
- Use real shadcn/ui components restyled to the tokens, not look-alikes: Sheet; Drawer (vaul) for mobile sheets; Dialog; AlertDialog; Tabs; ToggleGroup; Select; Command (searchable comboboxes); Slider (dual thumb); Checkbox; Switch; RadioGroup; Input; InputOTP; Textarea; Form (react-hook-form + zod); Carousel (embla); DropdownMenu; Popover; Tooltip; Badge; Avatar; Accordion; Table; Pagination; Skeleton; ScrollArea; Separator; Breadcrumb; Sonner; Chart (Recharts).
- Every interactive element has hover, active, focus-visible (2px gold ring with 2px offset), disabled and loading states. Touch targets are at least 44px.
- Copy is short, specific and local (RWF, districts, real model names), in sentence case, with no exclamation marks.

---

## 5. Stack and architecture (frontend only)

Vite · React 19 · TypeScript (strict) · React Router (data router, lazy route modules) · Tailwind CSS v4 · shadcn/ui · TanStack Query · Zustand (persist) · react-hook-form + zod · @dnd-kit · idb-keyval · date-fns + Intl · Recharts (via shadcn Chart) · Vitest + Testing Library · Playwright · ESLint + Prettier. Use current stable versions and follow each library's current documentation.

```
src/
  app/            router, providers, layouts (Public, Dashboard, Admin), route guards
  config/         brand.ts, demo settings
  components/ui/  shadcn primitives, restyled
  components/     shared composites (§3)
  features/       discovery, parts, account, sell, dashboard, admin (one folder per workstream)
  mocks/          seed datasets and generators (seeded PRNG), image credits
  services/       mock API, the only data access for the UI
  store/          persisted overlay of user actions
  lib/            money, dates, search parser, filter/sort/paginate, fitment matching, i18n core
  types/
scripts/          fetch-images, optimize-images, screenshots
```

- **Mock API (`src/services`).** Async functions with 150–400ms of simulated latency (0 in tests) that mirror the blueprint's REST contracts. Each function documents its future endpoint, for example `cars.search()` → `GET /api/v1/cars`. Responses use `{ data, meta: { page, pageSize, total } }`; errors use `{ code, message, details }`. Inputs are validated with zod. Services enforce roles and ownership: a seller edits only their own listings or their business's listings, and nobody approves their own listing. Reads merge the seed data with the persisted overlay; writes go to the overlay. Simple abuse rules: one report per listing per user, and repeat enquiries from the same user on the same channel within 10 minutes are merged. Components never import from `src/mocks`. Cover: cars (search, get, create, update, submit), parts (search, get, create, update, fitments), vehicles (makes, models, variants), sellers (get), favorites (add, remove), enquiries (create, list, update status), reports (create), me (listings, drafts, notifications), and admin (review queue and decisions, reports, verification, users, businesses, catalogue, promotions, localization, audit log, settings).
- **Data fetching.** A TanStack Query hook per service call; optimistic updates for favorites; invalidate on mutations; Skeleton loaders while loading; `ErrorState` with retry on failure.
- **Persistence.** User actions live in a Zustand store persisted to localStorage, versioned with a migration: favorites, saved searches, recently viewed, enquiries, reports, drafts, new and edited listings, status changes, moderation and verification decisions, audit entries, localization edits, role, language and terms acceptance. Uploaded photos are resized client-side (max 1600px, WebP) and stored as Blobs in IndexedDB. "Reset demo" clears both.
- **URL state.** Filters, sort, view and page live in search params, so results are shareable and the back button works. 24 results per page.
- **Demo roles.** An account menu item "View as" switches between Visitor, Buyer, Individual seller, Dealer, Parts shop, Moderator and Admin. Route guards and services follow the role. Switching role keeps the current page if the new role may see it; otherwise it goes to that role's home.
- **Money.** Integer minor units plus an ISO currency on every listing (RWF has 0 decimals, USD has 2). `formatMoney` gives "RWF 32,500,000" (cards may use "RWF 32.5M") and "$24,900". Never use floats for money.
- **Time.** Store ISO UTC and display in Africa/Kigali via Intl. Use `DEMO_NOW = 2026-12-11T18:00:00+02:00` and a seeded PRNG so data and relative times are stable.
- **Contact.** Call uses `tel:`. WhatsApp uses `https://wa.me/<number>?text=` with a prefilled message such as "Hello, I'm interested in Toyota RAV4 2019 (AX-1042) on AUTOCROSS. Is it still available?" Every Call, WhatsApp and "Show contacts" tap records an enquiry. While `VITE_DEMO_MODE=true` (the default) the link isn't opened; a toast shows the number instead, so mock numbers are never dialled.
- **Privacy.** Public service responses never include the VIN or plate number; screens show "Hidden for privacy". Only the owner and moderators receive them. Sellers choose which contact channels are public.
- **Uploads.** jpg, png, webp and avif only; 8 MB maximum each; 4–20 photos per car. Anything else gets an inline error.
- **Performance on slow networks.** Route-level code splitting (charts load only in the dashboard and admin chunks). Responsive `srcset` at 480/960/1440 widths in WebP, generated by `scripts/optimize-images.mjs` with sharp. `loading="lazy"`, `decoding="async"`, explicit width and height, tiny blur placeholders. Keep the first route's JavaScript small and check the build output.
- **Accessibility.** WCAG AA contrast, aria-labels on icon buttons, keyboard-friendly sheets and dialogs, visible focus.
- **Misc.** A page title for every route. SPA fallback config for Vercel (`vercel.json`) and Netlify (`public/_redirects`).

---

## 6. English and Kinyarwanda

- Typed dictionaries: a core `src/lib/i18n/en.ts` and `rw.ts`, plus one namespace per feature in `src/features/<name>/i18n/` (merged at startup, so parallel workstreams never edit the same file). Each `rw` dictionary must satisfy its `en` keys, so a missing translation fails typecheck.
- An `I18nProvider` with `useT()` (interpolation, plurals via Intl.PluralRules), a persisted locale, and an EN/RW switch in the top nav, mobile header, onboarding and account.
- Translate all interface text. Keep listing content separate: descriptions have `en` and `rw` fields, and the original language is labelled when only one exists. Never translate brand names, model codes, OEM numbers or VINs.
- Format numbers and dates per locale (fall back to en-RW if rw-RW isn't supported). Admin localization edits override dictionary strings at runtime.
- Use these terms exactly: Cars for sale = Imodoka zigurishwa · Spare parts = Ibikoresho by'imodoka · Contact seller = Vugana n'ugurisha · Price = Igiciro · Used = Yakoreshejwe · In stock = Birahari · Verified seller = Ugurisha wemejwe · Search = Shakisha · Good morning = Mwaramutse · Good evening = Mwiriwe · Bottom nav: Ahabanza · Imodoka · Ibikoresho · Gurisha · Konti.
- Mark every other Kinyarwanda string with `// TODO(native-review)` in the dictionary files (never in the UI) and list them in `docs/rw-review.md` for a fluent speaker.

---

## 7. Data model (`src/types`, mirrors the blueprint schema)

- `Location` {id, province, district, sector, displayName}
- `VehicleMake` {id, name, slug} → `VehicleModel` {id, makeId, name, generation, startYear, endYear, bodyType} → `VehicleVariant` {id, modelId, trim, engineCode?, engineCc, fuel, transmission, drive, hp?}
- `User` {id, name, phone, email?, role, preferredLanguage, locationId, createdAt}
- `Business` {id, slug, ownerUserId, name, type: dealer | parts_shop | wholesaler, monogram, description, phone, whatsapp, publicChannels, address, locationId, hours, tin?, verification {status, scope, verifiedAt?}, rating? {avg, count}, joinedAt}
- `BusinessMember` {businessId, userId, role: owner | manager | staff}
- `CarListing` {id, ref ("AX-1042"), slug, sellerUserId, businessId?, variantId, title, year, mileageKm, price {amountMinor, currency}, negotiable, financeAvailable, tradeInAccepted, vatInfo?, condition: new | used, bodyType, doors, seats, exteriorColour {name, hex}, interiorColour {name, hex}, steering, cylinders, engineCc, fuel, transmission, drive: 4×2 | 4×4 | AWD, hp?, originCountry, importStatus, customsCleared, accidentHistory, serviceHistory, previousOwners, inspection? {by, date, summary}, knownIssues, vinPrivate, plateNumberPrivate, media[], videoUrl?, locationId, viewingLocation, status, featuredUntil?, views, contactTaps, publishedAt, updatedAt, expiresAt, description {en?, rw?}}
- `PartListing` {id, ref ("PX-2210"), slug, sellerUserId, businessId, categoryId, subcategoryId, name {en, rw?}, brand, oemNumber, altNumbers[], barcode?, description, condition: new | used | refurbished | reconditioned, origin: oem | aftermarket, authenticity: genuine | aftermarket | unverified, countryOfManufacture, warrantyMonths, returnPolicy, wearNotes?, price, wholesalePrice?, minOrderQty, quantity, sku, stockUpdatedAt, discountPct?, bulkAvailable, media[], pickupLocationId, delivery {available, fee?, etaHours?}, universalFit, fitments[], status, featuredUntil?, views, contactTaps, publishedAt}
- `Fitment` {variantId, yearFrom, yearTo, notes, source: manufacturer_catalogue | verified_supplier | seller_provided | unverified_import}
- `Media` {id, url, kind: exterior | interior | engine | odometer | cutout | spin | part_number | packaging, alt, sortOrder, width, height, creditId?}
- `Enquiry` {id, listingType, listingId, sellerUserId, businessId?, buyerUserId?, channel: call | whatsapp | show_contacts, status: new | contacted | closed, createdAt}
- `Report` {id, listingType, listingId, reporterUserId?, reason, note, status: open | reviewing | actioned | dismissed, createdAt}
- `VerificationCase` {id, subjectType, subjectId, documents [{label, fileName}], status, reviewerId?, decisionNote?, createdAt}
- `Review` {id, businessId, reviewerName, rating, comment, status: pending | published | hidden, createdAt}
- `Promotion` {id, listingType, listingId, startsAt, endsAt, status: requested | active | ended | declined}
- `SavedSearch` {id, userId, category, label, filters, alertEnabled, createdAt}
- `Notification` {id, userId, type, payload, readAt?, createdAt}
- `AuditLog` {id, actorUserId, action, targetType, targetId, reason?, createdAt}
- Listing status flow: draft → submitted → published | changes_requested | rejected; later paused, sold, out_of_stock, expired, archived. Every change records who, when and why.

---

## 8. Mock data and images

All data is deterministic (seeded PRNG, fixed `DEMO_NOW`), dense and specific to Rwanda.

- **Locations.** All 30 districts in the 5 provinces. Kigali sectors including Remera, Kimihurura, Kacyiru, Kimironko, Gisozi, Kicukiro, Niboye, Gikondo, Kanombe, Nyarugenge, Muhima, Nyamirambo and Kimisagara. About 70% of listings are in Kigali; the rest are in Musanze, Rubavu, Huye, Rwamagana, Nyagatare, Rusizi and Muhanga.
- **Catalogue.** Toyota, Lexus, Nissan, Mitsubishi, Suzuki, Subaru, Mazda, Honda, Hyundai, Kia, Volkswagen, Mercedes-Benz, BMW, Land Rover, Isuzu, BYD; about 45 models and 80 variants with real trims, engine sizes, fuel, transmission and drive. Use engine codes only where you are certain (for example RAV4 XA40 2.5 = 2AR-FE, Land Cruiser Prado J150 2.8 diesel = 1GD-FTV, Hilux 2.4 diesel = 2GD-FTV, Vitz XP130 1.3 = 1NR-FE); otherwise leave the field empty. Never invent codes.
- **Businesses (12).** 5 car dealers (Kigali, Musanze, Rubavu), 5 parts shops (Nyarugenge, Gikondo, Kicukiro, Huye) and 2 wholesalers. Use fictional "neighbourhood + trade" names (for example Kacyiru Auto Studio, Gikondo Brake & Clutch Centre) that don't match real businesses. Each has a monogram, description, address, opening hours, staff and verification: 8 verified with an exact scope ("Business registration checked with RDB on 14 Nov 2026. Vehicles and parts are not inspected by AUTOCROSS."), 2 pending and 2 unverified. 7 have ratings; the rest are "Not rated".
- **Users (24).** Rwandan names (for example Aline Uwase, Eric Niyonzima, Diane Mukamana, Jean Claude Habimana, Grace Ingabire, Patrick Nshimiyimana), phones in +250 78/79/72/73 format, covering every role. The demo buyer, Aline Uwase (Remera, Gasabo), has 7 favorites, 3 saved searches (1 with alerts), 6 recently viewed listings and 5 enquiries.
- **Cars (58).** 48 published (6 featured), 4 submitted, 2 with changes requested, 2 paused, 1 sold and 1 draft. About 55% Toyota (RAV4, Land Cruiser Prado, Land Cruiser 300, Hilux, Corolla, Vitz, Fortuner, Rush, Harrier, Prius), plus Suzuki Swift, Hyundai Tucson and Santa Fe, Kia Sportage, VW Polo, T-Roc and Amarok, Mercedes-Benz C-Class and GLE, Range Rover Sport, Nissan X-Trail and Patrol, Mitsubishi Pajero, Subaru Forester, Isuzu D-Max, Lexus RX and BYD Atto 3. Years 2010–2026; roughly 12,000–20,000 km per year of age (new cars under 50 km); left-hand drive. Use plausible Kigali prices, for example Vitz 2014 RWF 9–12M, Corolla 2018 RWF 14–19M, RAV4 2019 RWF 24–33M, Hilux double cab 2020 RWF 38–52M, Prado 2019 diesel RWF 62–78M, Range Rover Sport 2019 RWF 95–125M. About 15% of dealer stock is priced in USD. Each car has 6–12 media items (exterior, interior, engine, odometer where photos exist), full specs, a two-to-three-sentence history written like a real seller, all flags, a viewing location, and 40–2,500 views with proportional contact taps.
- **Parts (64).** Categories: Engine, Filters, Brakes, Suspension & steering, Electrical & lighting, Cooling, Transmission & clutch, Body & mirrors, Tyres & wheels, Batteries. Brands such as Toyota Genuine, Denso, Bosch, NGK, Aisin, KYB, Brembo, MANN-FILTER, Sakura, Hella, Exide, Michelin and Bridgestone. OEM numbers in the correct manufacturer format, with a comment in the seed file marking them as demo values to replace with licensed catalogue data. A mix of new, used and refurbished, and of OEM and aftermarket. 1–6 fitments each with mixed sources; 10 universal-fit items; quantity 0–120; MOQ and wholesale prices for wholesalers; warranty 0–12 months; a returns policy; same-day Kigali delivery at RWF 1,500–5,000; 8 items whose stock was last updated more than 7 days ago.
- **Activity.** 30 days of daily views and contact taps for every listing, 140 enquiries, 9 reports, 6 verification cases (2 pending), 26 reviews (3 pending), 8 promotions (2 requested), 60 audit entries, notifications for the demo users, and admin settings.

**Images, in this order of preference:**

1. **Your photos.** If `photos/` contains images, use them first. They are named like `toyota-rav4-2019-1.jpg`; PNGs with transparent backgrounds are cut-outs.
2. **Real, freely licensed photos.** Otherwise write `scripts/fetch-images.mjs` to fetch photos from the Wikimedia Commons API (public domain, CC0, CC BY or CC BY-SA only) for every car model in the catalogue (2–6 each: three-quarter front, rear, interior and engine where available) and for each part category. Send a descriptive User-Agent and throttle requests. Save the files under `public/images/`, record author, licence and source URL in `src/mocks/image-credits.ts`, and list them on a `/credits` page linked from the footer. Open every downloaded image and discard any that show the wrong model, a heavily modified car, a person as the subject or a watermark, and prefer photos where the number plate is absent or unreadable. Reuse photos across listings of the same model.
3. **Fallback.** `ImageWell`.

Never use AI-generated images, `/placeholder.svg` or guessed image URLs. For the 6 featured cars, if you can install `rembg`, make transparent cut-outs for the Podium and credit them as derived from the original under the same licence. Otherwise featured cards show the framed photo.

---

## 9. Routes and screens (mobile-first)

**First-run gate (blueprint requirement).** On the first visit, show a full-screen sheet: EN/RW choice → plain-language terms summary (5 bullets, links to Terms and Privacy) → phone number (+250) → 6-digit InputOTP (demo code 246810 shown under the field) → "Agree and continue". Store the phone, terms version and time. Browsing needs nothing else, and visitors can contact sellers. Favorites, saved searches, reports and selling open a login sheet; the demo login switches the role to Buyer, or to Individual seller for Sell. "Reset demo" in Account clears everything.

**`/` Home.**
- Mobile: header. Visitors see the wordmark, an EN/RW pill and "Log in"; signed-in users see their avatar, "Good evening, Aline" and a district selector ("Remera, Gasabo" ▾). Both get search and bell IconCircles. Headline "Find your next car or the exact part." with the muted line "Verified dealers and parts shops across Rwanda." Search pill with a Cars | Spare parts scope and a black filter circle; search recognises model names and part numbers ("rav 4 2019", "04465-…") and shows grouped suggestions (models, parts, sellers). Body-type pills. FeaturedCard carousel (Featured badge with gold dot, heart, GhostTitle, Podium, title, "RWF 68,500,000 · 2.8L Diesel · 4×4", black ↗ circle, pill-shaped dots). "Browse by make": 4×2 round tiles with make names, plus More (an A–Z sheet with counts). "New arrivals" with make chips filtering a horizontal row. "Popular parts". "Shop parts by vehicle" (make → model → year). A black "Selling a car or parts?" card with "Start selling". A "Buy safely" card with three concrete tips and a link to /safety. Recently viewed.
- Desktop: split hero (headline and a structured search panel with a live "Show 1,248 cars" count | FeaturedCard with the glow), then a featured grid, makes, new arrivals, popular parts, shop by vehicle, a verified sellers strip, a safety banner and the footer (About, Contact, Help, Safety, Terms, Privacy, Credits, language).

**`/cars`.**
- Mobile: title and count, search, make chips, and a list of CarCards: title and year/trim top-left; mileage and transmission top-right with icons; image; NEW/USED and Featured badges; heart and a ⋯ menu (Share, Report); price with "Negotiable"; a black "Show contacts" pill that reveals phone and WhatsApp; verified seller and district. FilterSheet (Drawer): make → model → generation/trim, condition, histogram price range with an RWF/USD toggle, year, mileage, fuel, transmission, engine capacity, body type, drive, district, seller type, verified only, sort. Sticky footer: Reset and "Show 128 cars" with a live count.
- Desktop: FilterPanel with the Cars | Spare parts switch, a Verified sellers switch, make and model comboboxes, "Negotiable only" with a tooltip, year from/to, mileage from/to, transmission and fuel ToggleGroups with a "more" popover (a gold dot shows when a hidden option is active), histogram price range, engine capacity, body type, 4×4/AWD, exterior colour swatches with a check mark, seller type, district and Reset. Results header: title, count, sort (Newest, Price low to high, Price high to low, Lowest mileage), Save search, grid/list toggle. Removable active-filter chips. A three-column CarCard grid: 4:3 photo, white heart square, views pill with an eye icon, a Featured tab with a 1.5px gold border, title with an outline "Show contacts" pill, and a grey panel with the verified seller and stars (or "Not rated") on the left and the price on the right. List view uses a horizontal card. Pagination. Empty states say which filter to relax.

**`/cars/:slug`.**
- Mobile, following `03-mobile-showroom-detail.png`: glow hero; back, share and heart IconCircles; GhostTitle; swipe gallery with Exterior | Interior | Engine tabs (Video and 360° only when they exist) and a "3/12" counter. A content sheet (radius 28, handle) with: title and an "Available" pill; "2019 · SUV · Kicukiro"; 2×2 SpecTiles (engine, mileage, transmission, drive); colour row; "Also available in" swatches linking to the seller's other units of the same model; price with Negotiable, Finance and Trade-in tags; full spec list; History accordion (accident, service, known issues, origin and customs, owners, inspection), labelled "Seller-provided"; description with an EN/RW toggle; VIN and plate shown as "Hidden for privacy"; seller card (verification scope, joined date, active listings, hours); viewing location; safety note; Report (a Dialog with reasons); similar cars carousel. Sticky bar: Call (outline circle) and "WhatsApp seller" (black pill).
- Desktop: gallery in 7 columns, a sticky summary in 5 (price, tiles, contact actions, seller), details below.

**`/showroom`.** The featured cars one at a time, following the middle phone of `03`: body-type tabs, an "01 / 06" counter, a large uppercase model name, "2.8L Turbo Diesel · Pearl White", the Podium with a cut-out (or framed photo), a "Swipe to browse" chip, a three-stat row (engine, mileage, year; hp when known), colour swatches, a thumbnail strip, and "Details" (outline) and "WhatsApp" (black pill) buttons. Desktop: the car centre stage, stats on the right, thumbnails below.

**`/parts`.** Vehicle-first. A "Your vehicle" selector (make → model → year → engine) saved to a garage; category tiles; PartCards (image on surface-2, name, brand, OEM number with copy, condition and OEM/aftermarket chips, FitBadge, StockLabel, price, Show contacts). Filters: category tree, brand, condition, origin, price, availability (in stock / available to order), seller type, verified, district. Sort: relevance, newest, lowest price. Show a FitBadge only when a fitment record matches the selected variant and year, and always name its source ("Fits RAV4 2019 · Seller-provided"). Never infer fit from the model name. Stock last updated more than 7 days ago shows "Confirm availability with seller".

**`/parts/:slug`.** Identification (OEM and alternate numbers with copy, authenticity), a fitment table (vehicle, years, engine code, notes, source), price, MOQ, quantity, wholesale price, warranty and returns, pickup and delivery, photos including the part-number photo, seller card, Call/WhatsApp/favorite/share/report, and compatible alternatives.

**`/sellers/:slug`.** Cover, monogram, name, type, description, verified badge with the exact scope, joined date, active listings, hours, location and public channels; tabs Cars | Parts | Reviews (moderated; hidden when empty).

**Account area.**
- `/favorites`: WishlistCards following `02` (NEW/USED badge, heart, image, title, seller rating, price, district), with Cars | Parts tabs.
- `/saved-searches`: label, filter summary, new-match count, alerts switch, run, delete.
- `/account`: profile (display name, phone, email), language, security (sign-in method, recovery method), notification preferences, privacy (public channels for sellers, blocked sellers, request account deletion via AlertDialog), enquiry history, recently viewed, help and support, View as, Reset demo.
- `/login` (Phone + OTP | Email + password tabs). `/register` (display name, phone or email, preferred language, consent to the Terms and Privacy notice). `/recover` (account recovery with a link to support).

**`/sell`** → `/sell/car` and `/sell/part`, plus edit mode for existing listings. A stepper, per-step zod validation, autosaved drafts ("Draft saved 12:04"), resume from the dashboard, and a guard when leaving with unsaved changes.
- Car: vehicle (make → model → year → trim) → specs → price → history (VIN and plate marked private) → photos (dropzone, drag to reorder, set cover, label kind, retry failed uploads) → location and public channels → preview (the exact public card and detail page) → Submit for review.
- Part: identity → fitment rows or universal fit → condition and authenticity → price and stock → photos (including part-number and packaging photos) → pickup and delivery → preview → Submit for review.

**`/dashboard`** (Individual seller, Dealer, Parts shop). Sidebar (Overview, Inventory, Enquiries, Performance, Business profile, Team, Verification), business switcher, "New listing".
- Overview: KpiTiles (active listings, pending review, views in 30 days, contact taps in 30 days, each with the change against the previous 30 days), a views-vs-taps area chart, "Needs attention" (changes requested with the moderator's reason, expiring soon, low stock), latest enquiries.
- Inventory: Cars | Parts tabs; a table with thumbnail, title, ref, price, StatusChip, views, taps and last updated; row actions edit, pause/resume, mark sold, renew, archive; parts get an inline quantity stepper and stock switch; bulk actions.
- Enquiries: channel, listing, buyer or "Visitor", time, a status select, and the note "A WhatsApp tap shows contact intent, not a completed sale."
- Performance: a per-listing table and chart, and "Request featured placement" (creates a promotion request for admins).
- Business profile (logo, description, address, district/sector, hours, public channel toggles, TIN), Team (members and roles, invite by phone), Verification (status, scope, submitted documents).

**`/admin`** (Moderator, Admin). Sidebar (Dashboard, Review queue, Reports, Verification, Users, Businesses, Catalogue, Promotions, Localization, Audit log, Settings).
- Dashboard: pending review, open reports, pending verification, listings published in the last 7 days, active sellers; a trend chart.
- Review queue: a list and detail split view. Moderators see the private fields (VIN, plate number) and a checklist (photos match the listing, price plausible, plate number present and matching the photos, contact valid). Actions: Approve and publish / Return for changes (reason required, with presets) / Reject. Nobody approves their own listing.
- Reports (dismiss, take down, warn seller). Verification (documents open through a simulated 5-minute signed link; approval sets the public scope text). Users and Businesses (search, role badges, suspend). Catalogue (makes → models → variants; part categories with EN/RW names; parts catalogue entries with brand and OEM number). Promotions (requests, start/end dates, approve; listings then show a Featured label). Localization (an EN | RW key table with inline edit and a needs-review flag). Audit log (actor, action, target, reason, time; filterable). Settings (moderation mode: every listing or new sellers only; listing expiry in days; stale-stock threshold).
- Moderators see Review queue, Reports and Verification; admins see everything. Every admin action writes an audit entry.

**Other pages.** `/about`, `/contact`, `/help`, `/safety`, `/terms` and `/privacy` with short, real copy; `/credits` (image credits); a custom 404; `/dev/ui` in development only.

---

## 10. Workstreams

- **Lead (Phases 1 and 3):** setup, tokens, `src/components`, layouts, router, types, mocks, services, store, i18n core, `/dev/ui`, `/credits`, static pages, 404, test and Playwright setup, the image scripts, final QA.
- **A. Discovery:** `/`, `/cars`, `/cars/:slug`, `/showroom`.
- **B. Parts and sellers:** `/parts`, `/parts/:slug`, `/sellers/:slug`.
- **C. Account:** first-run gate, `/login`, `/register`, `/recover`, `/favorites`, `/saved-searches`, `/account`.
- **D. Sell:** `/sell`, `/sell/car`, `/sell/part`, edit mode.
- **E. Seller dashboard:** `/dashboard/*`.
- **F. Admin:** `/admin/*`.

---

## 11. Done criteria (every item must be true)

- Every route in §9 is complete with mock data at 375, 390, 768, 1280 and 1440px wide, with no horizontal scroll, and every list has loading, empty and error states.
- Filters, sort, view and pagination return correct results and survive reload and the back button.
- End-to-end flows work: first-run gate → search → filter → detail → "Show contacts" records an enquiry that appears in the seller's dashboard. Sell wizard (with photo upload and reordering) → submit → review queue → approve publishes the listing to /cars; "Return for changes" shows the reason in the seller dashboard; every decision writes an audit entry. A report reaches the reports queue. On /parts, vehicle selection filters by real fitment records only.
- Favorites, saved searches, enquiries, drafts and uploaded photos persist across reloads, and "Reset demo" clears them.
- EN/RW switches every interface string.
- Unit tests cover filtering, sorting and pagination; the search parser (model names, part numbers); fitment matching and source labels; the stale-stock rule; formatMoney (RWF, USD); role and ownership guards; and status transitions (including no self-approval). Playwright smoke tests cover the end-to-end flows above.
- typecheck, lint, test and build pass, with no console errors, React warnings or broken images.
- Final visual pass: Playwright screenshots of Home, Cars (mobile and desktop), the filter sheet, car detail, Showroom, Parts and the seller dashboard, compared side by side with the references, with every difference fixed.
