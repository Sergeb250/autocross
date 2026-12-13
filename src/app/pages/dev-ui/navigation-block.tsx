import { CarFrontIcon, LayoutGridIcon, ListIcon, WrenchIcon } from 'lucide-react'
import { Link } from 'react-router'
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'

/** Tabs in both looks, toggle groups, pagination and breadcrumb. */
function NavigationBlock() {
  return (
    <DevBlock
      id="navigation"
      title="Navigation"
      description="Selected states are gold-soft with a gold border and a bold gold-ink label; underline tabs use a 2px gold rule. Bold labels never shift their neighbours."
    >
      <DevGroup title="Tabs">
        <SpecimenGrid min="19rem">
          <Specimen label="Segmented (gallery switch)" className="items-stretch">
            <Tabs defaultValue="exterior">
              <TabsList>
                <TabsTrigger value="exterior">Exterior</TabsTrigger>
                <TabsTrigger value="interior">Interior</TabsTrigger>
                <TabsTrigger value="engine">Engine</TabsTrigger>
                <TabsTrigger value="video" disabled>
                  Video
                </TabsTrigger>
              </TabsList>
              <TabsContent value="exterior" className="text-small text-muted">
                12 exterior photos
              </TabsContent>
              <TabsContent value="interior" className="text-small text-muted">
                6 interior photos
              </TabsContent>
              <TabsContent value="engine" className="text-small text-muted">
                2 engine photos
              </TabsContent>
            </Tabs>
          </Specimen>
          <Specimen label="Segmented with icons (Cars | Spare parts)" className="items-stretch">
            <Tabs defaultValue="cars">
              <TabsList className="w-full">
                <TabsTrigger value="cars">
                  <CarFrontIcon strokeWidth={1.75} />
                  Cars
                </TabsTrigger>
                <TabsTrigger value="parts">
                  <WrenchIcon strokeWidth={1.75} />
                  Spare parts
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </Specimen>
          <Specimen label="Underline (page tabs)" className="items-stretch">
            <Tabs defaultValue="cars">
              <TabsList variant="underline">
                <TabsTrigger value="cars">Cars · 14</TabsTrigger>
                <TabsTrigger value="parts">Parts · 32</TabsTrigger>
                <TabsTrigger value="reviews">Reviews · 7</TabsTrigger>
              </TabsList>
            </Tabs>
          </Specimen>
          <Specimen label="Underline, vertical" className="items-stretch">
            <Tabs defaultValue="profile" orientation="vertical" className="flex-row">
              <TabsList variant="underline">
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="language">Language</TabsTrigger>
                <TabsTrigger value="privacy">Privacy</TabsTrigger>
              </TabsList>
            </Tabs>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Toggle group">
        <SpecimenGrid min="19rem">
          <Specimen label="Chips, single (fuel)">
            <ToggleGroup type="single" defaultValue="diesel" aria-label="Fuel">
              <ToggleGroupItem value="petrol">Petrol</ToggleGroupItem>
              <ToggleGroupItem value="diesel">Diesel</ToggleGroupItem>
              <ToggleGroupItem value="hybrid">Hybrid</ToggleGroupItem>
              <ToggleGroupItem value="electric" disabled>
                Electric
              </ToggleGroupItem>
            </ToggleGroup>
          </Specimen>
          <Specimen label="Chips, multiple (body type)">
            <ToggleGroup type="multiple" defaultValue={['suv', 'pickup']} aria-label="Body type">
              <ToggleGroupItem value="suv">SUV</ToggleGroupItem>
              <ToggleGroupItem value="sedan">Sedan</ToggleGroupItem>
              <ToggleGroupItem value="pickup">Pickup</ToggleGroupItem>
              <ToggleGroupItem value="van">Van</ToggleGroupItem>
            </ToggleGroup>
          </Specimen>
          <Specimen label="Joined (transmission)">
            <ToggleGroup
              type="single"
              spacing={0}
              defaultValue="automatic"
              aria-label="Transmission"
            >
              <ToggleGroupItem value="manual">Manual</ToggleGroupItem>
              <ToggleGroupItem value="automatic">Automatic</ToggleGroupItem>
            </ToggleGroup>
          </Specimen>
          <Specimen label="Icons (grid / list)">
            <ToggleGroup
              type="single"
              spacing={0}
              defaultValue="grid"
              size="icon"
              aria-label="View"
            >
              <ToggleGroupItem value="grid" aria-label="Grid">
                <LayoutGridIcon strokeWidth={1.75} />
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="List">
                <ListIcon strokeWidth={1.75} />
              </ToggleGroupItem>
            </ToggleGroup>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Pagination">
        <Specimen label="Page 3 of 12, and page 1 with Previous disabled">
          <div className="flex flex-col gap-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#navigation" />
                </PaginationItem>
                {[1, 2, 3, 4].map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink href="#navigation" isActive={page === 3}>
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#navigation">12</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#navigation" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
            <Pagination aria-label="Pagination, first page">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious aria-disabled="true" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink isActive href="#navigation">
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#navigation">2</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#navigation" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </Specimen>
      </DevGroup>

      <DevGroup title="Breadcrumb">
        <SpecimenGrid min="19rem">
          <Specimen label="Full trail">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/cars">Cars</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Toyota RAV4 2019</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </Specimen>
          <Specimen label="Collapsed">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbEllipsis />
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Brake pads 04465-42180</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>
    </DevBlock>
  )
}

export { NavigationBlock }
