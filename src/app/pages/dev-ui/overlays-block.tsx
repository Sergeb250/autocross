import {
  CarFrontIcon,
  FlagIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  Share2Icon,
  SlidersHorizontalIcon,
  Trash2Icon,
  WrenchIcon,
} from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'
import { MAKES, PROVINCES } from './sample-data'

const REPORT_REASONS = [
  'Already sold',
  'Wrong price',
  'Photos are not of this car',
  'Scam or fraud',
]

function DistrictCommand() {
  return (
    <Command>
      <CommandInput placeholder="Find a district" aria-label="Find a district" />
      <CommandList className="max-h-64">
        <CommandEmpty>No district matches</CommandEmpty>
        {PROVINCES.slice(0, 2).map((province, index) => (
          <React.Fragment key={province.key}>
            {index > 0 ? <CommandSeparator /> : null}
            <CommandGroup heading={province.name}>
              {province.districts.map((district) => (
                <CommandItem key={district} value={district} checked={district === 'Kicukiro'}>
                  <MapPinIcon strokeWidth={1.75} />
                  {district}
                </CommandItem>
              ))}
            </CommandGroup>
          </React.Fragment>
        ))}
      </CommandList>
    </Command>
  )
}

/** Dialog, alert dialog, sheet, drawer, popover, menu, command, tooltip and toasts. */
function OverlaysBlock() {
  const [commandOpen, setCommandOpen] = React.useState(false)
  const [sort, setSort] = React.useState('newest')
  const [verifiedOnly, setVerifiedOnly] = React.useState(true)

  return (
    <DevBlock
      id="overlays"
      title="Overlays"
      description="Dialogs and alert dialogs are radius 28 with the float shadow over the warm scrim; sheets slide from an edge with radius 28 on the open edge; the drawer has a 40×4 handle. Popovers, menus and lists are white panels with radius 16. The popover and tooltip below are pinned open; the rest open from their triggers."
    >
      <DevGroup title="Modal surfaces">
        <SpecimenGrid min="12rem">
          <Specimen label="Dialog">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <FlagIcon strokeWidth={1.75} />
                  Report listing
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Report this listing</DialogTitle>
                  <DialogDescription>
                    Reports go to the AUTOCROSS moderators. The seller does not see who reported.
                  </DialogDescription>
                </DialogHeader>
                <RadioGroup defaultValue={REPORT_REASONS[0]} aria-label="Reason">
                  {REPORT_REASONS.map((reason, index) => (
                    <Label key={reason} htmlFor={`dev-report-${index}`}>
                      <RadioGroupItem id={`dev-report-${index}`} value={reason} />
                      {reason}
                    </Label>
                  ))}
                </RadioGroup>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={() => toast.success('Report sent to the moderators')}>
                      Send report
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </Specimen>
          <Specimen label="Alert dialog">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2Icon strokeWidth={1.75} />
                  Delete draft
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent size="sm">
                <AlertDialogHeader>
                  <AlertDialogMedia>
                    <Trash2Icon strokeWidth={1.75} />
                  </AlertDialogMedia>
                  <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Toyota RAV4 2019 and its 9 photos are removed from this browser.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep draft</AlertDialogCancel>
                  <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </Specimen>
          <Specimen label="Sheet · right">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="secondary">
                  <SlidersHorizontalIcon strokeWidth={1.75} />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                  <SheetDescription>128 cars match in All Rwanda.</SheetDescription>
                </SheetHeader>
                <SheetBody className="flex flex-col gap-4">
                  {MAKES.map((entry) => (
                    <Label key={entry.make} htmlFor={`dev-sheet-${entry.make}`}>
                      <Checkbox
                        id={`dev-sheet-${entry.make}`}
                        defaultChecked={entry.make === 'Toyota'}
                      />
                      {entry.make}
                      <span className="font-medium text-muted">{entry.models.join(', ')}</span>
                    </Label>
                  ))}
                </SheetBody>
                <SheetFooter>
                  <Button variant="secondary">Reset</Button>
                  <Button>Show 128 cars</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </Specimen>
          <Specimen label="Sheet · bottom">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="secondary">
                  <Share2Icon strokeWidth={1.75} />
                  Share
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom">
                <SheetHeader>
                  <SheetTitle>Share this car</SheetTitle>
                  <SheetDescription>Toyota Land Cruiser Prado 2018 · Gasabo</SheetDescription>
                </SheetHeader>
                <SheetBody className="flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => toast('Link copied')}>
                    Copy link
                  </Button>
                  <Button variant="secondary">Send on WhatsApp</Button>
                </SheetBody>
              </SheetContent>
            </Sheet>
          </Specimen>
          <Specimen label="Drawer (vaul)">
            <Drawer>
              <DrawerTrigger asChild>
                <Button variant="secondary">
                  <SlidersHorizontalIcon strokeWidth={1.75} />
                  Sort and filter
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Sort by</DrawerTitle>
                  <DrawerDescription>Applies to the 128 cars in Kigali City.</DrawerDescription>
                </DrawerHeader>
                <DrawerBody>
                  <RadioGroup value={sort} onValueChange={setSort} aria-label="Sort by">
                    {[
                      ['newest', 'Newest'],
                      ['price_asc', 'Price low to high'],
                      ['price_desc', 'Price high to low'],
                      ['mileage_asc', 'Lowest mileage'],
                    ].map(([value, label]) => (
                      <Label key={value} htmlFor={`dev-drawer-${value}`}>
                        <RadioGroupItem id={`dev-drawer-${value}`} value={value} />
                        {label}
                      </Label>
                    ))}
                  </RadioGroup>
                </DrawerBody>
                <DrawerFooter>
                  <DrawerClose asChild>
                    <Button size="lg">Show 128 cars</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </Specimen>
          <Specimen label="Command dialog">
            <Button variant="secondary" onClick={() => setCommandOpen(true)}>
              <MapPinIcon strokeWidth={1.75} />
              Choose district
            </Button>
            <CommandDialog open={commandOpen} onOpenChange={setCommandOpen} title="Choose district">
              <DistrictCommand />
            </CommandDialog>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="Anchored panels"
        description="The menu, the select and the command list open from their triggers (cmdk scrolls its selected row into view, so it is never mounted open on this page)."
      >
        <SpecimenGrid min="15rem" className="pb-36">
          <Specimen label="Popover (pinned open)">
            <Popover open>
              <PopoverTrigger asChild>
                <Button variant="secondary">Transmission · 2</Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                side="bottom"
                avoidCollisions={false}
                onOpenAutoFocus={(event) => event.preventDefault()}
              >
                <PopoverHeader>
                  <PopoverTitle>More transmissions</PopoverTitle>
                  <PopoverDescription>
                    CVT and dual-clutch are less common in Rwanda.
                  </PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>
          </Specimen>
          <Specimen label="Tooltip (pinned open)">
            <Tooltip open>
              <TooltipTrigger asChild>
                <Button variant="text">Negotiable only</Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="start" avoidCollisions={false}>
                Sellers who accept offers below the asking price
              </TooltipContent>
            </Tooltip>
          </Specimen>
          <Specimen label="Dropdown menu">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="More actions"
                  data-testid="open-menu"
                >
                  <MoreHorizontalIcon strokeWidth={1.75} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-60">
                <DropdownMenuLabel>Listing</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Share2Icon strokeWidth={1.75} />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CarFrontIcon strokeWidth={1.75} />
                  Compare
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <WrenchIcon strokeWidth={1.75} />
                  Find parts (disabled)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={verifiedOnly}
                  onCheckedChange={(value) => setVerifiedOnly(value === true)}
                >
                  Verified sellers only
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  <DropdownMenuRadioItem value="newest">Newest</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="price_asc">Price low to high</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  <FlagIcon strokeWidth={1.75} />
                  Report
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="Toasts (sonner)"
        description="Top centre, white with the float shadow. Status colours only on the icon."
      >
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => toast('Link copied')}>
            Default
          </Button>
          <Button variant="secondary" onClick={() => toast.success('Saved to favorites')}>
            Success
          </Button>
          <Button
            variant="secondary"
            onClick={() => toast.warning('Stock last updated 9 days ago. Confirm with the seller.')}
          >
            Warning
          </Button>
          <Button
            variant="secondary"
            onClick={() => toast.error('Each photo must be 8 MB or smaller')}
          >
            Error
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast('Demo mode: call +250 788 123 456', {
                description: 'Links do not open in the demo, so mock numbers are never dialled.',
                action: { label: 'Copy', onClick: () => undefined },
              })
            }
          >
            With description and action
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const id = toast.loading('Submitting for review')
              window.setTimeout(() => toast.success('Submitted for review', { id }), 1200)
            }}
          >
            Loading then success
          </Button>
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { OverlaysBlock }
