# App shell, brand and feedback components

Brand (`src/components/brand`), feedback (`src/components/feedback`) and shell (`src/components/shell`) components, plus the layouts in `src/app/layouts`. All of them are on `/dev/ui` under "App shell". White and gold only (D-001); every string comes from the dictionaries (core keys and the `shell` namespace).

## Layout contract

- **Pages own their `<main id="main">`** (Home already does). Layouts never render `<main>`, so landmarks never nest. Layouts wrap the routed page in `PageContent` (`#content`), which the skip link targets.
- **Pages own their phone header.** Home renders its own (wordmark, EN/RW, Log in); other pages render `MobileHeader` (or `StaticPage`, which includes one). The public layout adds no header below 768px.
- **Route handle** (`src/app/route-handle.ts`): `hideBottomNav` hides the floating bar (detail pages with a sticky contact bar, wizards); `hideFooter` hides the footer.
- **Bottom spacing**: when the bottom nav shows, the public layout adds a 96px + safe-area spacer under the footer so nothing is hidden behind the bar. Sticky bars inside pages that hide the bottom nav handle their own safe area (`pb-safe`).

| Layout | File | What it renders |
|---|---|---|
| `PublicLayout` | `src/app/layouts/public-layout.tsx` | `SkipLink`, `NavigationProgress`, `TopNav` (≥768), page, `Footer` unless `hideFooter`, `BottomNav` (<768) unless `hideBottomNav`, `AuthGateRedirect` |
| `DashboardLayout` | `src/app/layouts/dashboard-layout.tsx` | `RequireRole` seller roles → `PortalShell` with `DASHBOARD_NAV` and `NewListingMenu` |
| `AdminLayout` | `src/app/layouts/admin-layout.tsx` | `RequireRole` staff roles → `PortalShell` with `ADMIN_NAV`, filtered by `canRoleSee` (moderators: Review queue, Reports, Verification) |

The sidebar link lists live in `src/app/layouts/portal-nav.ts`.

## Brand

### Wordmark · `@/components/brand/wordmark`

AUTOCROSS (from `BRAND.name`, never translated) in Urbanist 800, uppercase, tracking −0.04em, ink, followed by a gold square on the baseline.

| Prop | Type | Default | |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 18px (headers, sidebars), 24px (top nav, footer), 32px |
| `link` | `boolean` | `true` | links to Home with the label "AUTOCROSS home"; pass `false` inside another link |

```tsx
<Wordmark size="sm" />
```

### IconCircle · `@/components/brand/icon-circle`

44px white circle with the card shadow for back, share, heart, search and bell. Icons inherit the colour (ink; gold-ink on hover and when active).

| Prop | Type | |
|---|---|---|
| `label` | `string` (required) | accessible name |
| `dot` | `boolean` | gold unread dot (bell) |
| `count` | `number` | small gold-soft count pill (favorites); hidden at 0, "99+" above 99 |
| `active` | `boolean` | gold-soft fill, gold border, gold-ink icon (saved heart). An open Radix trigger (`data-state=open`) gets the same look |
| `compact` | `boolean` | 40px with a 44px hit area |
| `asChild` | `boolean` | render a router `Link` |

States: default, hover (gold-ink icon), pressed (gold-soft), active, disabled (muted, no shadow), focus ring.

```tsx
<IconCircle label={t('common.back')} onClick={goBack}><ChevronLeftIcon strokeWidth={1.75} /></IconCircle>
<IconCircle asChild label={t('nav.favorites')} count={12}><Link to="/favorites"><HeartIcon strokeWidth={1.75} /></Link></IconCircle>
```

### LanguageSwitch · `@/components/brand/language-switch`

Writes the locale to the persisted store through the i18n provider.

- `variant="full"` (default): globe + EN and RW buttons (`aria-pressed`), the current one gold-soft and bold. Footer, account page.
- `variant="compact"`: one 40px pill with the globe and the current code; a tap switches to the other language. Top nav, phone headers.

## Feedback

### EmptyState · `@/components/feedback/empty-state`

| Prop | Type | |
|---|---|---|
| `icon` | `LucideIcon` (required) | shown in a 56px gold-soft circle |
| `title` | `string` (required) | |
| `body` | `ReactNode` | say which filter to relax or what to do next |
| `actions` | `ReactNode` | buttons or links |
| `variant` | `'card' \| 'plain'` | card (white, hairline border) or no frame |
| `titleAs` | `'h2' \| 'h3' \| 'p'` | default `h2` |

```tsx
<EmptyState icon={SearchXIcon} title={…} body={…} actions={<Button variant="secondary" onClick={reset}>{t('common.reset')}</Button>} />
```

### ErrorState · `@/components/feedback/error-state`

`role="alert"`. Defaults: title `errors.generic`, body `errors.loadFailed`. Props: `onRetry` (shows "Try again"; pass the query's `refetch`), `retrying` (spinner), `actions`, `variant`, `titleAs`. The route error boundary (`src/app/route-error-boundary.tsx`) uses it.

```tsx
if (query.isError) return <ErrorState onRetry={() => query.refetch()} retrying={query.isFetching} />
```

## Shell

### TopNav · `@/components/shell/top-nav`

Desktop and tablet (≥768px), 72px, white, sticky, hairline bottom border, `container-app`.

- ≥1280: wordmark · Cars · Spare parts · Showroom (active: gold-ink + 2px gold underline) · district selector · search pill (520px max, scope select inside) · "+ Sell" · favorites heart · bell · avatar menu or "Log in" · divider · EN/RW.
- 1024–1279: the search pill becomes a search circle opening a search dialog; the district selector shows only its pin.
- 768–1023: Showroom and the Sell label drop (Sell becomes a 40px plus circle).

"+ Sell" calls `useRequireAuth()('sell', …)` and then opens `/sell`.

Slots (all optional; `PublicLayout` passes them once the services wiring exists):

| Prop | Type | |
|---|---|---|
| `renderSearchSuggestions` | `(ctx: { query, scope, close }) => ReactNode` | grouped suggestions under the search pill (and in the search dialog). Return `null` for no panel; call `close()` after navigating |
| `favoritesCount` | `number` | count pill on the heart |
| `unreadNotifications` | `number` | gold dot on the bell |
| `notificationsContent` | `ReactNode` | notifications popover body (list, "Mark all as read") |
| `user` | `{ name: string; avatarUrl?: string }` | avatar initials and menu header (otherwise the role name) |
| `accountMenuItems` | `ReactNode` | "View as" sub-menu and "Reset demo" (`DropdownMenuSub` / `DropdownMenuItem`) |

### NavSearch · `@/components/shell/nav-search`

The search pill on its own: `Cars | Spare parts` scope select, free text, gold-ink submit circle. Submit opens `/cars?q=` or `/parts?q=` (no `q` when empty). It starts from the current results page's `q` and scope; `TopNav` remounts it when `q` changes. Props: `renderSuggestions`, `autoFocus`, `onSubmitted`, `compact` (short "Try “RAV4 2019”" placeholders).

### DistrictSelector · `@/components/shell/district-selector`, `district-store.ts`, `districts.ts`

Light pill with MapPin and "All Rwanda" (or the district) that opens a searchable list of the 30 districts by province (`DISTRICTS_BY_PROVINCE`, province names from `enums.province.*`). `compact` shows only the pin. The choice is a preference saved in this browser:

```ts
const { district, districtName, setDistrict } = useDistrictPreference() // district: Location.districtSlug | null
resetDistrictPreference() // call from "Reset demo"
```

It is stored under its own key (`autocross-demo-district`), so "Reset demo" must call `resetDistrictPreference()`.

### NotificationsBell · `@/components/shell/notifications-bell`

Bell `IconCircle` with the gold dot when `unread > 0`, opening a 384px popover with a header ("Notifications", "2 unread"). Props: `unread`, `content` (popover body slot), `compact`. Without `content` it shows the empty state (visitors get a "Log in" prompt).

### AccountMenu · `@/components/shell/account-menu`

Visitors: a "Log in" pill to `/login?next=<current path>`. Signed-in roles: avatar `DropdownMenu` with Account, Favorites, Saved searches, Seller dashboard (seller roles), Admin (staff roles, moderators land on the review queue), `extraItems`, Log out (back to visitor, toast, leaves pages the visitor may not see). Props: `user`, `extraItems`.

### BottomNav · `@/components/shell/bottom-nav`

Phones only (<768px). White at 80% with `backdrop-blur-xl` (the only glass in the product), radius 28, float shadow, fixed 12px from the edges and above the home indicator. Home · Cars · Spare parts · Sell · Account (Ahabanza · Imodoka · Ibikoresho · Gurisha · Konti). Sell sits in a 40px white circle with a gold border; the current item has a gold-ink icon and a bold label (`aria-current="page"`). Cars is also current on `/showroom`; Account on `/favorites` and `/saved-searches`. Sell goes through the auth gate.

### Footer · `@/components/shell/footer`

Wordmark, tagline, support line (links to `/contact`), three link columns (Marketplace, Support, Company: About, Contact, Help, Safety, Terms, Privacy, Image credits), © year from the demo clock, full language switch.

### PageHeader · `@/components/shell/page-header`

Desktop page header: breadcrumb, optional eyebrow, H1, description and actions. Hidden below 768px unless `showOnMobile`.

```tsx
<PageHeader breadcrumb={[{ label: t('nav.home'), to: '/' }, { label: title }]} title={title} description={…} actions={<Button>…</Button>} />
```

### MobileHeader · `@/components/shell/mobile-header`

Phone header (hidden from 768px): back `IconCircle` (history back when the visitor came from inside the app, otherwise `backTo`, default `/`), centred title (h1 by default; text truncates), actions on the right. Props: `title`, `back`, `backTo`, `actions`, `titleAs`, `sticky` (solid white, never glass).

```tsx
<MobileHeader title={t('nav.favorites')} actions={<IconCircle label={t('common.share')}>…</IconCircle>} />
```

### PortalShell · `@/components/shell/portal-shell`

Frame of the seller dashboard and admin portal. ≥1024: 264px white sidebar (wordmark, portal name, `switcher` slot, links with optional count badges, "View marketplace"), and a top bar with `primaryAction`, bell, avatar menu and EN/RW. Below 1024: a top bar with a menu circle that opens the same links in a left sheet.

| Prop | Type | |
|---|---|---|
| `title` | `string` | sidebar caption and sheet title |
| `nav` | `PortalNavItem[]` | `{ to, label: TKey, icon, end?, countKey? }` |
| `counts` | `Partial<Record<string, number>>` | badges by `countKey`: dashboard `inventory`, `enquiries`; admin `review`, `reports`, `verification`, `promotions` |
| `switcher` | `ReactNode` | business switcher |
| `primaryAction` | `ReactNode` | e.g. `<NewListingMenu />` |
| `unreadNotifications`, `notificationsContent`, `user`, `accountMenuItems` | | as in TopNav |

### NewListingMenu · `@/components/shell/new-listing-menu`

Primary "New listing" button with a menu: Car → `/sell/car`, Spare part → `/sell/part`. Icon-only below 768px.

### NavigationProgress, SkipLink, PageContent, AuthGateRedirect

- `NavigationProgress`: 2px gold-ink bar across the top while a lazy route loads (`useNavigation`), after 120ms.
- `SkipLink` / `PageContent` (`skip-link.tsx`): "Skip to content", hidden until focused, jumps to `#content`.
- `AuthGateRedirect`: until a `LoginSheet` reads `useAuthGate`, a gated action from a visitor opens `/login?next=…` (`/sell` for the Sell intent, the current page otherwise). Remove it from `PublicLayout` when the login sheet exists.
