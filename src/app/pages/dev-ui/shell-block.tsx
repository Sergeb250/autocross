import {
  BellIcon,
  CarFrontIcon,
  ChevronLeftIcon,
  HeartIcon,
  SearchIcon,
  SearchXIcon,
  Share2Icon,
} from 'lucide-react'
import { Link } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { BottomNav } from '@/components/shell/bottom-nav'
import { DistrictSelector } from '@/components/shell/district-selector'
import { MobileHeader } from '@/components/shell/mobile-header'
import { NavSearch } from '@/components/shell/nav-search'
import { NewListingMenu } from '@/components/shell/new-listing-menu'
import { NotificationsBell } from '@/components/shell/notifications-bell'
import { PageHeader } from '@/components/shell/page-header'
import { Button } from '@/components/ui/button'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'

/** Wordmark, IconCircle, LanguageSwitch, EmptyState, ErrorState and the shell pieces. */
function BrandBlock() {
  return (
    <DevBlock
      id="brand"
      title="Brand and feedback"
      description="The wordmark is never translated. IconCircles are 44px white circles with the card shadow; the bell shows a gold dot for unread notifications."
    >
      <DevGroup title="Wordmark">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
          <Specimen label="sm · 18">
            <Wordmark size="sm" link={false} />
          </Specimen>
          <Specimen label="md · 24 (top nav)">
            <Wordmark size="md" link={false} />
          </Specimen>
          <Specimen label="lg · 32">
            <Wordmark size="lg" link={false} />
          </Specimen>
        </div>
      </DevGroup>

      <DevGroup title="IconCircle">
        <SpecimenGrid min="8rem">
          <Specimen label="Default">
            <IconCircle label="Back">
              <ChevronLeftIcon strokeWidth={1.75} />
            </IconCircle>
          </Specimen>
          <Specimen label="Hover">
            <IconCircle label="Share" className="text-gold-ink" tabIndex={-1}>
              <Share2Icon strokeWidth={1.75} />
            </IconCircle>
          </Specimen>
          <Specimen label="Active (saved)">
            <IconCircle label="Remove from favorites" active>
              <HeartIcon strokeWidth={1.75} className="fill-current" />
            </IconCircle>
          </Specimen>
          <Specimen label="Unread dot">
            <IconCircle label="Notifications, 3 unread" dot>
              <BellIcon strokeWidth={1.75} />
            </IconCircle>
          </Specimen>
          <Specimen label="Count">
            <IconCircle label="Favorites, 12 saved" count={12}>
              <HeartIcon strokeWidth={1.75} />
            </IconCircle>
          </Specimen>
          <Specimen label="Compact · 40">
            <IconCircle label="Search" compact>
              <SearchIcon strokeWidth={1.75} />
            </IconCircle>
          </Specimen>
          <Specimen label="Disabled">
            <IconCircle label="Share" disabled>
              <Share2Icon strokeWidth={1.75} />
            </IconCircle>
          </Specimen>
          <Specimen label="asChild link">
            <IconCircle asChild label="Favorites">
              <Link to="/favorites">
                <HeartIcon strokeWidth={1.75} />
              </Link>
            </IconCircle>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="Language switch"
        description="Switches the interface language for the whole app."
      >
        <div className="flex flex-wrap items-center gap-6">
          <Specimen label="Full (footer, account)">
            <LanguageSwitch />
          </Specimen>
          <Specimen label="Compact (top nav, headers)">
            <LanguageSwitch variant="compact" />
          </Specimen>
        </div>
      </DevGroup>

      <DevGroup title="Empty and error states">
        <SpecimenGrid min="20rem">
          <EmptyState
            icon={SearchXIcon}
            title="No cars match these filters"
            body="Try a wider price range or remove “Diesel” to see 34 more cars."
            actions={
              <>
                <Button variant="secondary">Reset filters</Button>
                <Button variant="text">Save search</Button>
              </>
            }
          />
          <ErrorState onRetry={() => undefined} />
          <EmptyState
            icon={CarFrontIcon}
            title="No favorites yet"
            body="Tap the heart on a car or part to keep it here."
            variant="plain"
            titleAs="h3"
            className="rounded-card bg-surface-2"
          />
          <ErrorState
            retrying
            onRetry={() => undefined}
            variant="plain"
            titleAs="h3"
            className="rounded-card bg-surface-2"
          />
        </SpecimenGrid>
      </DevGroup>
    </DevBlock>
  )
}

/** Page headers and the navigation pieces, shown at every width. */
function ShellBlock() {
  return (
    <DevBlock
      id="shell"
      title="Shell"
      description="The top nav (768px and up) is at the top of this page; the bottom nav floats at the bottom on phones. Below, each piece is drawn inline at every width so it can be checked on desktop."
    >
      <DevGroup title="Page header (desktop)">
        <div className="rounded-card border border-line px-6">
          <PageHeader
            showOnMobile
            breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Help' }]}
            eyebrow="Support"
            title="Help"
            description="Answers about buying, selling, verification and reporting."
            actions={<Button variant="secondary">Contact support</Button>}
            className="pt-6 md:pt-6"
          />
        </div>
      </DevGroup>

      <DevGroup title="Mobile header">
        <div className="max-w-sm rounded-card border border-line bg-canvas">
          <MobileHeader
            title="Toyota RAV4 2019"
            titleAs="p"
            className="md:grid"
            actions={
              <>
                <IconCircle label="Share">
                  <Share2Icon strokeWidth={1.75} />
                </IconCircle>
                <IconCircle label="Save to favorites">
                  <HeartIcon strokeWidth={1.75} />
                </IconCircle>
              </>
            }
          />
        </div>
      </DevGroup>

      <DevGroup title="Top nav pieces">
        <SpecimenGrid min="16rem">
          <Specimen label="District selector">
            <DistrictSelector />
          </Specimen>
          <Specimen label="District selector, compact">
            <DistrictSelector compact />
          </Specimen>
          <Specimen label="Notifications bell (2 unread)">
            <NotificationsBell unread={2} />
          </Specimen>
          <Specimen label="New listing menu (dashboard)">
            <NewListingMenu />
          </Specimen>
        </SpecimenGrid>
        <Specimen label="Search pill with scope" className="max-w-[520px] items-stretch">
          <NavSearch />
        </Specimen>
      </DevGroup>

      <DevGroup title="Bottom nav (phones)">
        <div className="relative max-w-sm rounded-card bg-surface-2 p-3">
          <BottomNav className="static inset-auto md:block" />
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { BrandBlock, ShellBlock }
