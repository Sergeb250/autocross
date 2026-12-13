# Services: mock API and query hooks

Screens read and change data **only** through the query hooks in `src/services/queries` (import from `@/services/queries`). The hooks call the service functions in `src/services/*.ts`, which behave like the future REST API. Components never import `src/mocks` or `src/store/overlay` (ESLint enforces the first).

```
component → hook (src/services/queries) → service fn (src/services/<domain>.ts)
          → getDb(): seed (src/mocks, lazy) merged with the persisted overlay (src/store)
          → writes go to the overlay (localStorage) and IndexedDB (photos)
```

Response types live in `src/services/types.ts` (views such as `CarView`, `PartView`, `SellerProfile`) and `src/types` (data model, `CarSearchParams`, `CarFacets`, …).

---

## 1. Conventions

### Envelope

Every service function returns a Promise of `{ data, meta? }` (`ApiResponse<T>` in `src/types/api.ts`). Paginated lists return `Paginated<T>` = `{ data: T[], meta: { page, pageSize, total } }`, 24 per page by default (60 max).

**Hooks unwrap `data`**: `useCar(slug).data` is a `CarView`. The two paginated search hooks (`useCarSearch`, `usePartSearch`) return the whole envelope so the pager can read `meta`.

### Errors

Failures reject with `ApiError` (`src/services/api.ts`): `{ code, message, details, status }`.

| code | status | when |
|---|---|---|
| `validation_error` | 422 | zod rejected the input; `details.issues = [{ path, message, code }]`, or `details.reason` (e.g. `file_type`) |
| `bad_request` | 400 | malformed request |
| `unauthorized` | 401 | a visitor called something that needs a login → open the login sheet (`useRequireAuth`) |
| `forbidden` | 403 | wrong role, not the owner, suspended (`details.reason`) |
| `not_found` | 404 | missing, or not visible to the caller (drafts of other people) |
| `conflict` | 409 | abuse rules and duplicates (`details.reason`: `already_reported`, `already_saved`, `limit`, `not_available`, …) |
| `rate_limited` | 429 | reserved |
| `internal` | 500 | unexpected errors and simulated failures |

- `isApiError(e)`, `e.reason` (the `details.reason` string, if any).
- `apiErrorKey(e)` → dictionary key: `t(apiErrorKey(error))` gives "Log in to continue.", "This listing is no longer available.", … (`errors.*`).
- Show `ErrorState` with a retry (`query.refetch()`) when a query fails.

### Latency

`LATENCY_RANGE` in `src/config/demo.ts`: 150–400 ms per call, 0 in tests.

### Simulated failures (error states)

Set a comma-separated list of service names in sessionStorage under `autocross:fail`:

```js
sessionStorage.setItem('autocross:fail', 'cars.search')      // one call
sessionStorage.setItem('autocross:fail', 'cars.*,parts.get') // a whole service + one call
sessionStorage.setItem('autocross:fail', '*')                 // everything
sessionStorage.removeItem('autocross:fail')                   // back to normal
```

Matching calls reject with `ApiError('internal', 'Simulated failure for <name>.', { reason: 'simulated' })`. The name of each call is given in the tables below (`cars.search`, `favorites.add`, …).

### Roles, ownership and privacy (enforced in the services, like a server)

- The session (`role`, `userId`) lives in the app store; services read it with `getActor()`.
- Public reads list `published` listings only. A detail page (`cars.get`, `parts.get`, `byIds`, favorites, recently viewed) also opens `sold` and `out_of_stock` listings (show the status). Drafts, submitted, paused, rejected, expired and archived listings are visible only to the owner, members of the listing's business and staff (moderator, admin); everyone else gets `not_found`.
- **Privacy**: public views never contain `statusHistory`, `moderation` or a business `tin`. `vinPrivate` and `plateNumberPrivate` are present on a `CarView` only for the owner, active members of the listing's business, moderators and admins. Everyone else gets `vinProvided` / `plateProvided` booleans → show "Hidden for privacy".
- Seller phone numbers are never in listing or seller views: `enquiries.contact()` releases them (and records the tap).
- Nobody approves their own listing (lib/status `canTransition` → `self_approval`).

### Ids, slugs and labels

- Cars `car-…`/`AX-1042`, parts `PX-2210`, businesses `biz-<slug>`, users `usr-<first>-<last>`, locations `loc-<district>[-<sector>]`, makes `make-<slug>`, models (generations) as in `scripts/image-targets.json` (e.g. `toyota-rav4-xa50`).
- `/sellers/:slug`: a business slug, or an individual seller's user id without `usr-` (`eric-niyonzima`).
- Labels in views (`vehicle.make.name`, facet labels, saved-search labels) are English data; interface strings come from i18n.

---

## 2. URL state (`src/lib/search-params.ts`)

Filters, sort, view and page live in the URL. Use `parseCarSearch(searchParams)` / `parsePartSearch(...)` to read, `carSearchString(state)` / `partSearchString(state)` (raw commas) or `serializeCarSearch(state)` to write, `carQueryOf(state)` / `partQueryOf(state)` to get the service params (drops `view`), `patchCarSearch(state, patch)` (resets the page), `resetCarFilters(state)`, `carFilterChips(state, names)` / `removeCarFilter(state, chip)` for the active-filter chips, `countCarFilters(state)`, `createSearchNames({ catalogue, districts, categories, locale })` for chip labels, `describeCarSearch(state, names)` for an English summary (the part versions exist for all of these).

| Car param | field | | Part param | field |
|---|---|---|---|---|
| `q` | q | | `q` | q |
| `make` | make slug | | `cat` | category slug |
| `model` | nameplate slug (`rav4`) | | `sub` | subcategory slug |
| `gen` | generation (model id) | | `brand` | brands, comma list |
| `variant` | variant id | | `pcond` | part conditions |
| `cond` | `new` \| `used` | | `origin` | `oem`, `aftermarket` |
| `pmin` `pmax` `cur` | price (MAJOR units of `cur`, RWF default) | | `pmin` `pmax` `cur` | price |
| `ymin` `ymax` | year | | `avail` | `in_stock`, `to_order` |
| `kmin` `kmax` | mileage km | | `seller` | `parts_shop`, `wholesaler`, `dealer` |
| `fuel` `tx` | fuels, transmissions | | `verified=1` | verified sellers only |
| `emin` `emax` | engine cc | | `dist` | district slugs |
| `body` `drive` `col` | body types, drives, colour families | | `vmake` `vmodel` `vyear` `vvariant` | the buyer's vehicle |
| `dist` | district slugs | | `univ=1` | include universal-fit parts |
| `seller` | `dealer`, `individual` | | `sort` | `relevance` (default), `newest`, `price_asc` |
| `verified=1` `neg=1` `featured=1` | flags | | `view` `page` | `grid` \| `list`, page |
| `sort` | `newest` (default), `price_asc`, `price_desc`, `mileage_asc` | | | |
| `view` `page` | `grid` \| `list`, page | | | |

Defaults are omitted, invalid values dropped, lists sorted; `parse(serialize(x))` round-trips. `sellerId` and `pageSize` are service-only (seller pages, carousels).

---

## 3. Service functions (public and buyer side)

Signatures are TypeScript; every function is `async` and returns the envelope. "Login" means visitors get `unauthorized`.

### cars (`src/services/cars.ts`)

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `search(params: CarSearchParams = {})` | `GET /api/v1/cars` | `Paginated<CarView>` | published only; filters, sort, 24/page; `q` understands "rav 4 2019", "hilux 2.8", refs "AX-1004" |
| `count(params)` | `GET /api/v1/cars/count` | `number` | live "Show 128 cars" |
| `facets(params)` | `GET /api/v1/cars/facets` | `CarFacets` | each dimension ignores its own filter |
| `priceHistogram(params, currency = 'RWF')` | `GET /api/v1/cars/price-histogram` | `PriceHistogram` | all filters except price, in `currency` |
| `get(slugOrId)` | `GET /api/v1/cars/:slug` | `CarView` | visibility and private fields as in §1 |
| `similar(id, { limit = 8 })` | `GET /api/v1/cars/:id/similar` | `CarView[]` | same nameplate first, then same body within ±35 % of the price |
| `featured({ limit = 12 })` | `GET /api/v1/cars/featured` | `CarView[]` | `featuredUntil` in the future, newest first |
| `newArrivals({ make?, limit = 12 })` | `GET /api/v1/cars?sort=newest` | `CarView[]` | `make` is a make slug |
| `alsoAvailable(id)` | `GET /api/v1/cars/:id/also-available` | `CarView[]` | the same seller's other published units of the same nameplate ("Also available in" swatches) |
| `byIds(ids)` | `GET /api/v1/cars?ids=` | `CarView[]` | given order; hidden or missing ids skipped |

`CarView` = the car minus private fields + `featured`, `vehicle { make, model { generation }, variant { trim, engineCode? } }`, `location: Location`, `seller: SellerSummary`, `vinProvided`, `plateProvided`, and for owners/staff `vinPrivate?`, `plateNumberPrivate?`. Media are sorted by `sortOrder`.

### parts (`src/services/parts.ts`)

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `search(params: PartSearchParams = {})` | `GET /api/v1/parts` | `Paginated<PartView>` | published only; `vehicle` filters on fitment records only (plus universal-fit when `includeUniversal`); results carry `fit` when a record matches |
| `count(params)` | `GET /api/v1/parts/count` | `number` | |
| `facets(params)` | `GET /api/v1/parts/facets` | `PartFacets` | category tree, brands, condition, origin, availability, seller type, district, `verified`, `universal` |
| `priceHistogram(params, currency)` | `GET /api/v1/parts/price-histogram` | `PriceHistogram` | |
| `get(slugOrId, { vehicle? })` | `GET /api/v1/parts/:slug` | `PartView` | `fit` set when `vehicle` matches a record |
| `fitments(id)` | `GET /api/v1/parts/:id/fitments` | `PartFitmentRow[]` | make, model, generation, variant (engine code, cc, fuel), `years`, `notes`, `source`, `sourceKey`; empty for universal fit |
| `alternatives(id, { limit = 8 })` | `GET /api/v1/parts/:id/alternatives` | `PartView[]` | same catalogue entry or a shared OEM/alt number first, then same subcategory with an overlapping fitment; cheapest first |
| `popular({ limit = 8 })` | `GET /api/v1/parts/popular` | `PartView[]` | most viewed |
| `byIds(ids, { vehicle? })` | `GET /api/v1/parts?ids=` | `PartView[]` | |

`PartView` = the part minus `statusHistory`/`moderation` + `featured`, `category`, `subcategory?` (`{ id, slug, name: { en, rw } }`), `location` (pickup), `seller`, `stock: { state, labelKey, count, tone, stale, updatedAt }` → `t(stock.labelKey, { count: stock.count })` ("Only 2 left", "Confirm availability with seller" when stock is older than `staleStockDays`), `discountedPrice?`, `fit?: { vehicleLabel, source, sourceKey, exactVariant, yearFrom, yearTo, notes? }` → `t('fitment.fitsWithSource', { vehicle: fit.vehicleLabel, source: t(fit.sourceKey) })`.

**Never infer fit from the name.** A FitBadge appears only when `fit` is set. Universal-fit parts have `universalFit: true` and no `fit`.

### vehicles, categories, locations

| Function | Endpoint | Returns |
|---|---|---|
| `vehicles.makes({ withListingsOnly? })` | `GET /api/v1/vehicles/makes` | `MakeOption[]` (A–Z, `count` = published cars) |
| `vehicles.models(makeIdOrSlug)` | `GET /api/v1/vehicles/makes/:id/models` | `ModelOption[]` (generations; `label` "RAV4 (XA50, 2018–)", `count`) |
| `vehicles.variants(modelId)` | `GET /api/v1/vehicles/models/:id/variants` | `VehicleVariant[]` (by engine size) |
| `vehicles.years(modelId)` | `GET /api/v1/vehicles/models/:id/years` | `number[]` newest first (open generations run to the current year) |
| `vehicles.catalogue()` | `GET /api/v1/vehicles/catalogue` | `{ makes, models, variants }` (selectors, `createSearchNames`) |
| `categories.partCategories()` | `GET /api/v1/part-categories` | `CategoryFacet[]` tree with published-part counts |
| `locations.list()` | `GET /api/v1/locations` | `Location[]` (districts and sectors) |
| `locations.districts()` | `GET /api/v1/locations/districts` | `DistrictOption[]` `{ slug, name, province, cars, parts }` by province |

Selector chain: make → `models(make.id)` → `years(model.id)` → `variants(model.id)`; the result is a `VehicleSelection { makeId, modelId, year, variantId? }`.

### sellers, search

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `sellers.get(slug)` | `GET /api/v1/sellers/:slug` | `SellerProfile` | business or individual seller; verification scope, `joinedAt`, `activeCars`/`activeParts`, hours with `openNow`/`today`/`nextOpen` (Kigali, demo clock), location, public channels only, published reviews; never the TIN or phone numbers |
| `sellers.verified({ limit = 8 })` | `GET /api/v1/sellers?verified=1` | `SellerStripItem[]` | verified active businesses, most listings first |
| `sellers.reviews(businessId)` | `GET /api/v1/sellers/:id/reviews` | `Review[]` | published only, newest first |
| `search.suggest(q, scope = 'all', { limit = 5, locale })` | `GET /api/v1/search/suggest` | `{ models, parts, sellers }` of `Suggestion { kind, id, label, sublabel?, href, count?, verified?, businessType? }` | scope `cars` leaves parts out, `parts` leaves models out |

`SellerSummary` (on every listing): `{ kind: 'business' | 'individual', id, slug, name, businessType?, monogram, verified, verification { status, scope? { kind, checkedAt } }, rating? { avg, count }, locationId, district?, publicChannels, joinedAt }`. No `rating` means "Not rated".

### favorites (login)

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `favorites.ids()` | `GET /api/v1/me/favorites/ids` | `ListingRef[]` | `[]` for visitors |
| `favorites.list()` | `GET /api/v1/me/favorites` | `FavoriteView[]` `{ listingType, listingId, createdAt, listing: ListingView }` | login; newest first; sold cars stay with their status |
| `favorites.add(ref)` | `POST /api/v1/me/favorites` | `Favorite` | login; idempotent; `not_found` for listings the user cannot see |
| `favorites.remove(ref)` | `DELETE /api/v1/me/favorites/:type/:id` | `{ removed }` | login; idempotent |

`ListingView` = `{ listingType: 'car', listing: CarView } | { listingType: 'part', listing: PartView }`.

### savedSearches (login)

`query` is the results page's search string without `?`, page and view (`make=toyota&model=rav4&ymin=2018`); it is stored canonical.

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `savedSearches.list()` | `GET /api/v1/me/saved-searches` | `SavedSearchView[]` | newest first; `newMatchCount` (published after `lastViewedAt`), `totalCount`, `href` ("Run" link) |
| `savedSearches.create({ category, query, label?, alertEnabled? })` | `POST /api/v1/me/saved-searches` | `SavedSearchView` | automatic English label, e.g. "Toyota RAV4 · 2018+ · under RWF 30M"; conflict `already_saved` (details.id) or `limit` (50) |
| `savedSearches.update(id, { alertEnabled?, label? })` | `PATCH /api/v1/me/saved-searches/:id` | `SavedSearchView` | own searches only (`not_found` otherwise) |
| `savedSearches.markViewed(id)` | `POST /api/v1/me/saved-searches/:id/viewed` | `SavedSearchView` | call on "Run"; resets `newMatchCount` |
| `savedSearches.remove(id)` | `DELETE /api/v1/me/saved-searches/:id` | `{ removed }` | |

### recentlyViewed (anyone)

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `recentlyViewed.list({ limit = 20 })` | `GET /api/v1/me/recently-viewed` | `RecentlyViewedView[]` | per user, or per device for visitors; newest first |
| `recentlyViewed.record(ref)` | `POST /api/v1/me/recently-viewed` | `{ recorded }` | dedupes, max 20; counts a view on the listing (not for the seller's own listing) |

### enquiries and reports

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `enquiries.contact({ listingType, listingId, channel })` | `POST /api/v1/enquiries` | `ContactResult` = `SellerContact { name, phone?, whatsapp?, channels }` + `{ enquiryId, merged }` | anyone (visitors by device id); `channel` `call` \| `whatsapp` \| `show_contacts`; only the seller's PUBLIC channels; repeat taps by the same person on the same listing and channel within 10 minutes of the last tap merge (`tapCount + 1`, `lastTapAt`); new enquiries notify the seller and count a contact tap; conflict `not_available` for unpublished listings; sellers tapping their own listing get the details without an enquiry |
| `reports.create({ listingType, listingId, reason, note? })` | `POST /api/v1/reports` | `Report` | login; one report per listing per user (conflict `already_reported`); forbidden `own_listing` |
| `reports.hasReported(ref)` | `GET /api/v1/me/reports` | `boolean` | |

Record the enquiry BEFORE opening a link; in demo mode show the number in a toast instead (`lib/contact`: `telHref`, `whatsappHref`, `whatsappMessage`, `formatPhone`).

### media (sell wizard uploads)

| Function | Endpoint | Returns | Rules |
|---|---|---|---|
| `media.validateFiles(files)` | (client) | `{ accepted: File[], errors: { fileName, code: 'file_type' \| 'file_size', messageKey }[] }` | sync; jpg, png, webp, avif; 8 MB each; show `t(error.messageKey)` inline |
| `media.upload(file, { kind?, alt?, sortOrder? })` | `POST /api/v1/media` | `Media` with `url: 'idb:<key>'` | login; resized to 1600 px max, WebP (original kept where the browser cannot encode); Blob in IndexedDB; validation `file_type` / `file_size` / `file_unreadable` |
| `media.remove(url)` | `DELETE /api/v1/media?url=` | `{ removed }` | idb photos only |
| `media.resolveUrl(url)` | (client) | `string \| null` | prefer `useMediaSrc` in components |

Constants: `ACCEPTED_IMAGE_TYPES`, `ACCEPT_ATTRIBUTE` (for `<input accept>`), `MAX_FILE_BYTES`, `MAX_IMAGE_EDGE`, `CAR_PHOTOS_MIN` (4), `CAR_PHOTOS_MAX` (20).

### settings, support

| Function | Endpoint | Returns |
|---|---|---|
| `settings.publicSettings()` | `GET /api/v1/settings/public` | `{ listingExpiryDays, staleStockDays, fxRwfPerUsd, termsVersion }` |
| `support.imageCredits()` | `GET /api/v1/credits` | `ImageCredit[]` |
| `support.sendMessage(input)` | `POST /api/v1/support/messages` | support reference "SUP-…" |

### Account services (auth, me)

Owned by the account services workstream (`src/services/auth.ts`, `src/services/me.ts`; JSDoc on each function is authoritative). Summary:

- `auth.loginDemo(role)`, `auth.viewAs(role)` (audit `role.viewed_as`), `auth.requestOtp(phone)` (returns the demo code), `auth.verifyOtp({ phone, code, … })` (code `246810`; validation `invalid_code`), `auth.acceptTerms(...)` (first-run gate, does not sign in), `auth.loginWithEmail({ email, password })` (existing e-mail, 8+ characters), `auth.register(...)` (conflict `phone_taken` / `email_taken`), `auth.recover({ phoneOrEmail })` (always a "REC-…" reference), `auth.logout()`, `auth.resetDemo({ full? })` ("Reset demo": overlay, localization edits, session and IndexedDB photos; `full` also clears language and terms).
- `me.session()` → `SessionInfo { role, userId, current: CurrentUser | null }`, `me.notifications()` → `{ items, unreadCount }`, `me.markNotificationsRead(ids | 'all')`, `me.updateProfile(...)`, `me.preferences()`, `me.updatePreferences(...)`, `me.requestDeletion()`, `me.enquiryHistory()`, `me.blockedSellers()`, `me.blockSeller(id)`, `me.unblockSeller(id)`, `me.setPublicChannels(...)`.
- Notification text: `notificationText(t, notification)` from `src/lib/notifications.ts`.

### Seller dashboard and admin services

Added by the seller and admin services workstreams (`src/services/seller-*.ts`, `src/services/admin/`), on this framework: every write goes through `src/services/records.ts` (`changeListingStatus`, `auditEntry`, `notificationFor`), so status rules, audit entries and notifications stay consistent. Their sections follow below as they land.

---

## 4. Query hooks (`@/services/queries`)

Keys start with the domain (`cars`, `parts`, `sellers`, `catalogue`, `search`, `me`, `settings`, `support`, …). User-dependent data carries the session scope `[role, userId]` in its key (`useSessionScope()`), so a role switch never shows another role's cache.

**Invalidation**: mutations built with `useServiceMutation` invalidate **every** query on success (active queries refetch in the background; data stays on screen). A session change or "Reset demo" also invalidates everything (`src/app/query-client.ts`). Media mutations do not invalidate (they do not change the database).

### Listings and sellers (`queries/listings.ts`)

| Hook | Params | Returns (`data`) | Notes |
|---|---|---|---|
| `useCarSearch(params)` | `CarSearchParams` | `Paginated<CarView>` (envelope) | keeps the previous page while loading |
| `useCarCount(params)` | | `number` | keepPreviousData |
| `useCarFacets(params)` | | `CarFacets` | keepPreviousData |
| `useCarPriceHistogram(params, currency?)` | | `PriceHistogram` | keepPreviousData |
| `useCar(slug)` | slug \| undefined | `CarView` | session-scoped (owners and staff get private fields) |
| `useSimilarCars(id, limit = 8)` | | `CarView[]` | |
| `useFeaturedCars(limit = 6)` | | `CarView[]` | |
| `useNewArrivals({ make?, limit? })` | | `CarView[]` | keepPreviousData (make chips) |
| `useAlsoAvailable(id)` | | `CarView[]` | |
| `useCarsByIds(ids)` | | `CarView[]` | disabled for `[]` |
| `usePartSearch(params)` | `PartSearchParams` | `Paginated<PartView>` (envelope) | keeps the previous page |
| `usePartCount(params)`, `usePartFacets(params)`, `usePartPriceHistogram(params, currency?)` | | `number`, `PartFacets`, `PriceHistogram` | keepPreviousData |
| `usePart(slug, vehicle?)` | | `PartView` | `fit` when `vehicle` matches |
| `usePartFitments(id)` | | `PartFitmentRow[]` | |
| `usePartAlternatives(id, limit = 8)` | | `PartView[]` | |
| `usePopularParts(limit = 8)` | | `PartView[]` | |
| `usePartsByIds(ids, vehicle?)` | | `PartView[]` | |
| `useSeller(slug)` | | `SellerProfile` | |
| `useVerifiedSellers(limit = 8)` | | `SellerStripItem[]` | |
| `useSellerReviews(businessId)` | | `Review[]` | |

### Catalogue (`queries/catalogue.ts`), long stale time

`useMakes({ withListingsOnly? })`, `useModels(makeId)`, `useVariants(modelId)`, `useModelYears(modelId)` (each disabled until its parent id is set), `useVehicleCatalogue()`, `useLocations()`, `useDistricts()`, `usePartCategories()`, `useSuggestions(q, scope = 'all', locale = 'en')` (disabled for empty text).

### Buyer (`queries/buyer.ts`)

| Hook | Returns / variables | Notes |
|---|---|---|
| `useFavoriteIds()` | `ListingRef[]` | `[]` for visitors |
| `useFavoriteSet()` | `Set<"car:<id>" \| "part:<id>">` | heart state in lists |
| `useIsFavorite(ref)` | `boolean` | |
| `useFavorites()` | `FavoriteView[]` | signed in only |
| `useToggleFavorite()` | `mutate({ listingType, listingId, favorite: boolean })` | **optimistic** (ids cache flips at once, rolled back on error); wrap in `useRequireAuth('favorite', …)` |
| `useSavedSearches()` | `SavedSearchView[]` | signed in only |
| `useCreateSavedSearch()` | `mutate({ category, query, label?, alertEnabled? })` | conflict `already_saved` |
| `useUpdateSavedSearch()` | `mutate({ id, alertEnabled?, label? })` | |
| `useMarkSavedSearchViewed()` | `mutate(id)` | on "Run" |
| `useDeleteSavedSearch()` | `mutate(id)` | |
| `useRecentlyViewed(limit = 12)` | `RecentlyViewedView[]` | visitors too |
| `useRecordView()` | `mutate(ref)` | call once per detail-page visit |
| `useContactSeller()` | `mutateAsync({ listingType, listingId, channel })` → `ContactResult` | visitors too |
| `useReportListing()` | `mutate({ listingType, listingId, reason, note? })` | conflict `already_reported` |
| `useHasReported(ref)` | `boolean` | |

### Media and settings (`queries/media.ts`)

| Hook | Returns | Notes |
|---|---|---|
| `useMediaSrc(media)` | `{ src, srcSet, loading }` | seed photos pass through with their `srcSet`; `idb:` uploads become object URLs, revoked when no component shows them |
| `useUploadMedia()` | `mutateAsync({ file, kind?, alt?, sortOrder? })` → `Media` | no invalidation |
| `useRemoveMedia()` | `mutate(url)` | no invalidation |
| `usePublicSettings()` | `PublicSettings` | 5-minute stale time |

### Support (`queries/support.ts`)

`useImageCredits()`, `useSendSupportMessage()`. Account, seller and admin hooks live in `queries/account.ts`, `queries/seller.ts` and `queries/admin.ts` (owned by those workstreams).

### Session in components

Read the session with `useAppStore((s) => s.session)` (role, userId) for rendering decisions; gate actions with `useRequireAuth()` from `src/components/auth/auth-gate`.

---

## 5. Persistence (overlay)

`useAppStore` (`src/store/app-store.ts`, localStorage key `autocross-demo`, version 1) holds `locale`, `termsAcceptance`, `session`, `visitorId`, `localizationOverrides` and `data: DataOverlay` (`src/store/overlay.ts`). Only services write `data` (`write(recipe)` in `src/services/db.ts`); everything in one recipe is one store update.

```ts
interface DataOverlay {
  records: {            // whole records by id; a seed id replaces the seed record, other ids are new
    cars, parts, users, businesses, enquiries, reports, verificationCases, reviews,
    promotions, notifications, drafts, makes, models, variants, partCategories, partCatalog
  }
  lists: {              // per-owner lists that replace the owner's seed rows once changed
    favorites      /* owner: user id */,  savedSearches /* user id */,
    recentlyViewed /* user id or visitor id */, members /* business id */
  }
  auditLogs: AuditLog[]                       // append-only
  notificationReadAt: Record<id, ISODateTime>
  settings: Partial<AdminSettings>            // admin Settings patch
  preferences: Record<userId, UserPreferences>
  stats: Record<"car:<id>:<YYYY-MM-DD>", { views, contactTaps }>  // added to listing counters and daily stats
  garage: { vehicles: GarageVehicle[], activeId }                  // /parts "Your vehicle"
}
```

`getDb()` loads the seed once (`import('@/mocks')`, kept out of the first chunk), merges it with the overlay and memoises the result per overlay version. Uploaded photo Blobs live in IndexedDB (`autocross-media`/`photos`, `src/store/photo-store.ts`). "Reset demo" (`auth.resetDemo`) clears the overlay, the photos and (through the session change) the query cache.

---

## 6. Writing a new service (for the seller and admin workstreams)

```ts
/** POST /api/v1/things — what it does; roles; error reasons. */
export function create(input: ThingInput): Promise<ApiResponse<Thing>> {
  return call('things.create', async () => {          // latency + simulated failures
    const value = parseInput(thingSchema, input)       // zod → validation_error
    const db = await getDb()
    const actor = requireSeller(getActor(db))          // requireUser / requireRole / requireStaff
    // ownership: lib/permissions (canEditListing, canManageBusiness, …)
    // status changes: records.changeListingStatus (lib/status rules, history, audit, notification)
    write((w) => { w.upsert('things', thing); w.appendAudit(auditEntry({ … })) })
    return ok(thing)
  })
}
```

Then add a hook in `src/services/queries/<area>.ts` with `useQuery` (session-scoped key when the data depends on the user) or `useServiceMutation`, and document both here.

## 7. Tests

`npx vitest run src/services src/lib`. Service tests use a small fixture seed (`src/services/testing/fixture-seed.ts`) and the harness `resetServices()` / `actAs(role)` / `advanceClock(ms)` from `src/services/testing/harness.ts` (frozen demo clock, empty overlay, latency 0). Inject another seed with `setSeedForTests(seed)` from `src/services/db.ts`.
