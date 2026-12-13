import { BadgeCheckIcon, CheckIcon } from 'lucide-react'
import { Fragment } from 'react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableNumericCell,
  TableRow,
} from '@/components/ui/table'
import { formatMoney, formatNumber } from '@/lib/money'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'
import { DISTRICTS, SAMPLE_LISTINGS, SLIDES, type SampleStatus } from './sample-data'

const STATUS_BADGE: Record<
  SampleStatus,
  { variant: 'success' | 'warning' | 'neutral'; label: string }
> = {
  published: { variant: 'success', label: 'Published' },
  submitted: { variant: 'warning', label: 'Submitted' },
  changes_requested: { variant: 'warning', label: 'Changes requested' },
  sold: { variant: 'neutral', label: 'Sold' },
}

function SlideWell({ title, year, district }: { title: string; year: number; district: string }) {
  return (
    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-card bg-surface-2 p-6 text-center">
      <span className="text-h3 text-muted">{title}</span>
      <span className="text-small text-muted">
        {year} · {district}
      </span>
    </div>
  )
}

/** Badge, avatar, card, accordion, table, skeleton, scroll area, carousel and separator. */
function DataBlock() {
  return (
    <DevBlock
      id="data"
      title="Data display"
      description="Status colours appear only where they carry meaning (published, pending, rejected). Numbers use tabular figures."
    >
      <DevGroup title="Badge">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="gold" dot>
            Featured
          </Badge>
          <Badge variant="neutral">Used</Badge>
          <Badge variant="outline">New</Badge>
          <Badge variant="success" dot>
            In stock
          </Badge>
          <Badge variant="warning">Pending review</Badge>
          <Badge variant="danger">Out of stock</Badge>
          <Badge variant="gold">
            <BadgeCheckIcon strokeWidth={1.75} />
            Verified seller
          </Badge>
        </div>
      </DevGroup>

      <DevGroup title="Avatar">
        <div className="flex flex-wrap items-start gap-6">
          <Specimen label="sm · md · lg">
            <div className="flex items-center gap-3">
              <Avatar size="sm">
                <AvatarFallback>AU</AvatarFallback>
              </Avatar>
              <Avatar size="md">
                <AvatarFallback>JH</AvatarFallback>
              </Avatar>
              <Avatar size="lg">
                <AvatarFallback>GI</AvatarFallback>
              </Avatar>
            </div>
          </Specimen>
          <Specimen label="With badge (verified)">
            <Avatar size="lg">
              <AvatarFallback>KM</AvatarFallback>
              <AvatarBadge>
                <CheckIcon strokeWidth={2.5} />
              </AvatarBadge>
            </Avatar>
          </Specimen>
          <Specimen label="Group with count">
            <AvatarGroup>
              <Avatar>
                <AvatarFallback>DM</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>PN</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>EN</AvatarFallback>
              </Avatar>
              <AvatarGroupCount>+4</AvatarGroupCount>
            </AvatarGroup>
          </Specimen>
        </div>
      </DevGroup>

      <DevGroup title="Card and separator">
        <SpecimenGrid min="18rem">
          <Card>
            <CardHeader>
              <CardTitle>Kigali Auto Centre</CardTitle>
              <CardDescription>Dealer · Kicukiro · Joined March 2023</CardDescription>
              <CardAction>
                <Badge variant="gold">
                  <BadgeCheckIcon strokeWidth={1.75} />
                  Verified
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="text-body text-ink-2">
              Business registration checked with RDB. Vehicles are not inspected by AUTOCROSS.
            </CardContent>
            <CardFooter>
              <Button variant="secondary" size="sm">
                View seller
              </Button>
            </CardFooter>
          </Card>
          <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
            <div className="flex h-6 items-center gap-4 text-small text-ink-2">
              <span>2019</span>
              <Separator orientation="vertical" />
              <span>SUV</span>
              <Separator orientation="vertical" />
              <span>Kicukiro</span>
            </div>
            <Separator />
            <p className="text-small text-muted">
              Horizontal and vertical separators in the line colour.
            </p>
          </div>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Accordion">
        <Accordion type="single" collapsible defaultValue="accident" className="max-w-2xl">
          <AccordionItem value="accident">
            <AccordionTrigger>Accident history</AccordionTrigger>
            <AccordionContent>No accidents reported. Seller-provided.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="service">
            <AccordionTrigger>Service history</AccordionTrigger>
            <AccordionContent>
              Full dealer service history, last service at 84,000 km.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="origin" disabled>
            <AccordionTrigger>Origin and customs (disabled)</AccordionTrigger>
            <AccordionContent>Imported used from Japan, duties paid at RRA.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </DevGroup>

      <DevGroup title="Table">
        <Table>
          <TableCaption>Sample inventory rows for styling only.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Listing</TableHead>
              <TableHead>Ref</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead className="text-right">Price</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SAMPLE_LISTINGS.map((row, index) => (
              <TableRow key={row.ref} data-state={index === 0 ? 'selected' : undefined}>
                <TableCell>
                  <span className="font-semibold text-ink">{row.title}</span>
                  <span className="block text-small text-muted">{row.district}</span>
                </TableCell>
                <TableCell className="font-mono text-mono text-ink-2">{row.ref}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_BADGE[row.status].variant}>
                    {STATUS_BADGE[row.status].label}
                  </Badge>
                </TableCell>
                <TableNumericCell>{formatNumber(row.views)}</TableNumericCell>
                <TableNumericCell>
                  {formatMoney({ amountMinor: row.priceRwf, currency: 'RWF' })}
                </TableNumericCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DevGroup>

      <DevGroup title="Skeleton">
        <div className="grid max-w-3xl items-start gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-card border border-line p-4">
            <Skeleton className="aspect-[4/3] rounded-tile" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="flex flex-col gap-3 rounded-card border border-line p-4">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </DevGroup>

      <DevGroup title="Scroll area">
        <SpecimenGrid min="18rem">
          <Specimen label="Vertical (districts)" className="items-stretch">
            <ScrollArea className="h-48 rounded-tile border border-line">
              <ul className="p-2">
                {DISTRICTS.map((district, index) => (
                  <Fragment key={district}>
                    {index > 0 ? <Separator className="my-1" /> : null}
                    <li className="px-2 py-1.5 text-body text-ink-2">{district}</li>
                  </Fragment>
                ))}
              </ul>
            </ScrollArea>
          </Specimen>
          <Specimen label="Horizontal (chips)" className="items-stretch">
            <ScrollArea className="w-full rounded-tile border border-line">
              <div className="flex w-max gap-2 p-3">
                {DISTRICTS.slice(0, 12).map((district) => (
                  <Badge key={district} variant="outline" className="h-8 px-3">
                    {district}
                  </Badge>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="Carousel with dots"
        description="Swipe, drag or use the arrow keys. Dots: 6px soft gold pills, the current one 20×6 gold-ink."
      >
        <div className="max-w-xl">
          <Carousel>
            <CarouselContent>
              {SLIDES.map((slide) => (
                <CarouselItem key={slide.title}>
                  <SlideWell {...slide} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
            <CarouselDots className="mt-3" />
          </Carousel>
        </div>
        <Specimen label="Peeking slides, 85% basis" className="items-stretch">
          <Carousel className="max-w-xl">
            <CarouselContent>
              {SLIDES.map((slide) => (
                <CarouselItem key={slide.title} className="basis-[85%]">
                  <SlideWell {...slide} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselDots className="mt-3" />
          </Carousel>
        </Specimen>
      </DevGroup>
    </DevBlock>
  )
}

export { DataBlock }
