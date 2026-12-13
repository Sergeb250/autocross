# Primitives (`src/components/ui`)

shadcn/ui components restyled to the AUTOCROSS tokens, white and gold only (`docs/DECISIONS.md` D-001). Every one of them is shown in every state on `/dev/ui` (development builds only).

Shared rules, true for every file here:

- **Selected state**: `gold-soft` fill, `gold` border, bold `gold-ink` label. Bold labels reserve their width (`stableLabel` / `StableText`), so neighbours never shift.
- **Checked controls** (checkbox, radio, switch) fill with `gold-ink`. The light `gold` is used only for borders, rings, dots, the slider range and focus.
- **Focus**: the global `:focus-visible` rule in `src/index.css` draws a 2px gold ring with a 2px offset. No primitive removes it without a replacement (inside clipping containers use `focus-ring-inset`).
- **Targets**: 44px minimum. Smaller visuals (40px buttons, 20px checkboxes) carry an invisible `after:` hit area.
- **Copy**: no hardcoded English. Accessible names come from core keys (`common.close`, `a11y.*`) or from props.
- No `dark:` classes. Tailwind's default colour, radius, shadow and text scales are cleared, so only tokens compile.

| Component | Import | Notes |
|---|---|---|
| Button | `@/components/ui/button` | see below |
| Input, Textarea | `@/components/ui/input`, `textarea` | 48px, `surface-2` fill, radius 16, `aria-invalid` turns the border danger with a soft tint. `fieldClassName` is exported for custom fields |
| Label | `@/components/ui/label` | 13/18 semibold `ink-2`; wraps a control for a larger target |
| Select | `@/components/ui/select` | trigger `size="md"` (48px field) or `"sm"` (40px toolbar, e.g. sort); list is a white panel with 44px rows and a gold-ink check |
| Checkbox | `@/components/ui/checkbox` | 20px, radius 6, `checked="indeterminate"` supported |
| RadioGroup | `@/components/ui/radio-group` | 20px circles, gold-ink when selected |
| Switch | `@/components/ui/switch` | gold-ink track when on |
| Slider | `@/components/ui/slider` | pass two values for a range; `thumbLabels` names the thumbs (defaults: Min / Max) |
| Toggle, ToggleGroup | `@/components/ui/toggle`, `toggle-group` | chip toggles; `size` `sm` 40 / `md` 44 / `icon`; ToggleGroup `spacing={0}` joins items into one segmented pill |
| InputOTP | `@/components/ui/input-otp` | 6 slots in two groups; show `auth.demoCode` under it |
| Form | `@/components/ui/form` | react-hook-form + zod bindings: `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage` |
| Dialog | `@/components/ui/dialog` | radius 28, float shadow, `bg-scrim` overlay, 44px close circle (`showCloseButton`) |
| AlertDialog | `@/components/ui/alert-dialog` | `size="default" \| "sm"`, `AlertDialogMedia` icon circle, `AlertDialogAction variant` |
| Sheet | `@/components/ui/sheet` | `side` top/right/bottom/left, radius 28 on the open edge, 280ms; `SheetHeader`, `SheetBody` (scrolls), `SheetFooter` |
| Drawer | `@/components/ui/drawer` | vaul mobile sheet with a 40×4 handle, max 92dvh, `DrawerBody` scrolls, 280ms (timing in `index.css`) |
| Popover | `@/components/ui/popover` | white panel, radius 16, `PopoverHeader/Title/Description` |
| DropdownMenu | `@/components/ui/dropdown-menu` | 44px rows, gold-soft highlight, checkbox and radio items, `variant="destructive"`, sub-menus |
| Command | `@/components/ui/command` | cmdk; `CommandItem checked` marks the chosen row; `CommandDialog` for a search dialog. cmdk scrolls its selected row into view on mount, so do not mount a long list open below the fold |
| Tooltip | `@/components/ui/tooltip` | white panel with the float shadow; the provider is in `src/app/app.tsx` |
| Toaster (sonner) | `@/components/ui/sonner` | rendered once by the root layout; call `toast()`, `toast.success()`, `toast.error()` from `sonner` |
| Tabs | `@/components/ui/tabs` | see below |
| Pagination | `@/components/ui/pagination` | `PaginationLink isActive`, `PaginationPrevious/Next` (label from the dictionary, `asChild` for router links) |
| Breadcrumb | `@/components/ui/breadcrumb` | `BreadcrumbLink asChild` for router links |
| Badge | `@/components/ui/badge` | see below |
| Avatar | `@/components/ui/avatar` | `size` sm 32 / md 40 / lg 56; initials in gold-ink on gold-soft; `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount` |
| Card | `@/components/ui/card` | `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` |
| Accordion | `@/components/ui/accordion` | hairline separated rows, chevron turns gold-ink on hover |
| Table | `@/components/ui/table` | `TableNumericCell` right-aligns with tabular figures; `data-state="selected"` rows are gold-soft |
| Skeleton | `@/components/ui/skeleton` | warm white block with a gold-soft sheen; stops under reduced motion |
| ScrollArea | `@/components/ui/scroll-area` | slim hairline thumb; add `<ScrollBar orientation="horizontal" />` for horizontal |
| Separator | `@/components/ui/separator` | line colour, horizontal or vertical |
| Carousel | `@/components/ui/carousel` | see below |
| Chart | `@/components/ui/chart` | see below |

## Button

```tsx
import { Button } from '@/components/ui/button'

<Button>Show contacts</Button>
<Button variant="secondary" size="sm">Save search</Button>
<Button size="lg" trailingChevron className="w-full">Contact seller</Button>
<Button size="icon" aria-label={t('a11y.addFavorite')}><HeartIcon strokeWidth={1.75} /></Button>
<Button asChild variant="text"><Link to="/cars">{t('common.seeAll')}</Link></Button>
<Button loading>Submitting</Button>
```

- `variant`: `primary` (default; white pill, gold-ink label, gold border, card shadow; hover gold-soft, pressed gold-press), `secondary` (white, hairline border, ink label; hover gold border), `ghost` and `text` (gold-ink label, gold-soft on hover; `text` is compact), `destructive` (white, danger label).
- `size`: `lg` 52px (mobile primary call to action), `md` 44px (default), `sm` 40px, `icon` 44px circle, `icon-sm` 40px circle.
- `loading` shows a spinner, sets `aria-busy` and blocks clicks while keeping the colours. `disabled` uses surface-2, muted text and a hairline border. With `asChild` a disabled link gets `aria-disabled` and leaves the tab order.
- `trailingChevron` adds a chevron that nudges right on hover.

## Tabs

```tsx
<Tabs defaultValue="exterior">
  <TabsList>{/* segmented (default) */}
    <TabsTrigger value="exterior">Exterior</TabsTrigger>
    <TabsTrigger value="interior">Interior</TabsTrigger>
  </TabsList>
</Tabs>

<Tabs defaultValue="cars">
  <TabsList variant="underline">
    <TabsTrigger value="cars">Cars</TabsTrigger>
  </TabsList>
</Tabs>
```

- `segmented`: warm white track; the active segment is gold-soft with a gold border and a bold gold-ink label.
- `underline`: page tabs; the active tab has a gold-ink label and a 2px gold rule. Works vertically (`orientation="vertical"`).

## Badge

```tsx
<Badge variant="gold" dot>{t('common.featured')}</Badge>
<Badge variant="success" dot>{t('stock.inStock')}</Badge>
```

24px pill, 11/14 bold uppercase, +0.08em tracking. Variants: `neutral`, `gold`, `outline`, `success`, `warning`, `danger` (status colours only where they carry meaning). `dot` adds a 6px dot in the text colour; `asChild` for links.

## Carousel and CarouselDots

```tsx
<Carousel opts={{ loop: false }} setApi={setApi}>
  <CarouselContent>
    {photos.map((photo) => (
      <CarouselItem key={photo.id} className="basis-[85%]">…</CarouselItem>
    ))}
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
  <CarouselDots className="mt-3" />
</Carousel>
```

- Embla, snapping one slide (or one group) at a time; swipe, drag or the arrow keys.
- State (`selectedIndex`, `snapCount`, `canScrollPrev/Next`) is read from Embla's events with `useSyncExternalStore`, so there is no effect copying it into React state. `useCarousel()` exposes it plus `scrollTo` for custom counters ("3/12").
- `CarouselPrevious` / `CarouselNext`: 44px white circles with gold-ink chevrons inside the edges; `label` overrides the dictionary name.
- `CarouselDots`: one pill per snap point, inactive 6px soft gold, the current one a 20×6 gold-ink pill; nothing renders for a single page. `getLabel(index)` overrides "Go to slide {index}".

## Chart

```tsx
const config = {
  views: { label: t('…views'), color: chartColors.views },
  taps: { label: t('…taps'), color: chartColors.taps, dashed: true },
} satisfies ChartConfig

<ChartContainer config={config} className="aspect-auto h-72 w-full">
  <AreaChart data={rows}>
    <CartesianGrid vertical={false} stroke={chartColors.grid} />
    <XAxis dataKey="label" tickLine={false} axisLine={false} />
    <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
    <Area dataKey="views" stroke="var(--color-views)" fill={chartColors.viewsFill} fillOpacity={1} />
    <Line dataKey="taps" stroke="var(--color-taps)" strokeDasharray={CHART_DASH} dot={false} />
    <ChartLegend content={<ChartLegendContent />} />
  </AreaChart>
</ChartContainer>
```

Views in solid gold-ink with a 10% fill, contact taps in dashed gold, gridlines in the line colour, muted 13px ticks. Recharts is heavy: import charts only from dashboard and admin chunks.
