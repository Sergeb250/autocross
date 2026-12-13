import { FlagIcon } from 'lucide-react'
import {
  ContactActions,
  FavoriteButton,
  ListingMenu,
  ReportDialog,
  ShareButton,
} from '@/components/listing'
import { Button } from '@/components/ui/button'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'
import { CAR_PRADO, CAR_RAV4, CONTACT_REVEALED } from './listing-fixtures'

const contactProps = {
  listingType: 'car' as const,
  listingId: CAR_RAV4.id,
  listingRef: CAR_RAV4.ref,
  contactTitle: 'Toyota RAV4 2019',
}

/** Favorite, share, ⋯ menu, report and contact actions. */
function ActionsBlock() {
  return (
    <DevBlock
      id="actions"
      title="Listing actions"
      description="Every contact tap records an enquiry. In demo mode tel: and wa.me links never open; a toast shows the number. The fixture listings are not in the mock database, so taps here answer “not found”."
    >
      <DevGroup
        title="FavoriteButton, ShareButton, ListingMenu"
        description="Optimistic heart with aria-pressed; visitors get the login sheet first."
      >
        <SpecimenGrid min="9rem">
          <Specimen label="Circle · off">
            <FavoriteButton listingType="car" listingId={CAR_RAV4.id} variant="circle" />
          </Specimen>
          <Specimen label="Circle · saved">
            <FavoriteButton listingType="car" listingId={CAR_PRADO.id} variant="circle" />
          </Specimen>
          <Specimen label="Square · off">
            <div className="rounded-tile bg-surface-2 p-3">
              <FavoriteButton listingType="car" listingId={CAR_RAV4.id} />
            </div>
          </Specimen>
          <Specimen label="Square · saved">
            <div className="rounded-tile bg-surface-2 p-3">
              <FavoriteButton listingType="car" listingId={CAR_PRADO.id} />
            </div>
          </Specimen>
          <Specimen label="Disabled">
            <FavoriteButton listingType="car" listingId={CAR_RAV4.id} variant="circle" disabled />
          </Specimen>
          <Specimen label="Share · circle">
            <ShareButton title="Toyota RAV4 2019" url="/cars/toyota-rav4-2019-ax-1042" />
          </Specimen>
          <Specimen label="Share · pill">
            <ShareButton
              title="Toyota RAV4 2019"
              url="/cars/toyota-rav4-2019-ax-1042"
              variant="button"
            />
          </Specimen>
          <Specimen label="⋯ menu">
            <ListingMenu
              listingType="car"
              listingId={CAR_RAV4.id}
              title="Toyota RAV4"
              href="/cars/toyota-rav4-2019-ax-1042"
              variant="circle"
            />
          </Specimen>
          <Specimen label="Report">
            <ReportDialog
              listingType="car"
              listingId={CAR_RAV4.id}
              trigger={
                <Button variant="text" size="sm">
                  <FlagIcon aria-hidden="true" strokeWidth={1.75} />
                  Report
                </Button>
              }
            />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="ContactActions"
        description="bar: sticky detail bar · reveal: phone cards · pill: desktop grid cards (popover)."
      >
        <SpecimenGrid min="19rem">
          <Specimen label="Bar · lg (phone)" className="w-full">
            <ContactActions {...contactProps} size="lg" className="w-full" />
          </Specimen>
          <Specimen label="Bar · md (desktop)" className="w-full">
            <ContactActions {...contactProps} className="w-full" />
          </Specimen>
          <Specimen label="Bar · WhatsApp only" className="w-full">
            <ContactActions {...contactProps} channels={['whatsapp']} className="w-full" />
          </Specimen>
          <Specimen label="Bar · disabled" className="w-full">
            <ContactActions {...contactProps} disabled className="w-full" />
          </Specimen>
          <Specimen label="Reveal · idle" className="w-full">
            <ContactActions {...contactProps} variant="reveal" className="w-full" />
          </Specimen>
          <Specimen label="Reveal · revealed" className="w-full">
            <ContactActions
              {...contactProps}
              variant="reveal"
              revealedContact={CONTACT_REVEALED}
              className="w-full"
            />
          </Specimen>
          <Specimen label="Pill (popover)">
            <ContactActions {...contactProps} variant="pill" revealedContact={CONTACT_REVEALED} />
          </Specimen>
          <Specimen label="No public channels" className="w-full">
            <ContactActions {...contactProps} channels={[]} />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>
    </DevBlock>
  )
}

export { ActionsBlock }
