import { Gallery, GhostTitle, ImageWell, ListingImage, Podium } from '@/components/media'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'
import { CAR_PRADO, CAR_RAV4 } from './listing-fixtures'
import { photos } from './photo-fixtures'

const [RAV4_COVER] = photos('toyota-rav4-xa50-01')

/** ImageWell, ListingImage, GhostTitle, Podium and Gallery. */
function MediaBlock() {
  return (
    <DevBlock
      id="media"
      title="Media"
      description="Listing photos (srcSet, blur placeholder, ImageWell fallback), the GhostTitle and Podium stage and the swipe gallery (src/components/media)."
    >
      <DevGroup
        title="ListingImage and ImageWell"
        description="Every photo falls back to the ImageWell: no photo, a failed load, or an upload still resolving."
      >
        <SpecimenGrid min="14rem">
          <Specimen label="Loaded · srcSet + sizes" className="w-full">
            <ListingImage
              media={RAV4_COVER}
              sizes="240px"
              className="aspect-[4/3] w-full rounded-tile"
            />
          </Specimen>
          <Specimen label="Upload resolving · blur" className="w-full">
            <ListingImage
              media={{ ...RAV4_COVER!, url: 'idb:pending' }}
              resolveSrc={() => undefined}
              className="aspect-[4/3] w-full rounded-tile"
            />
          </Specimen>
          <Specimen label="Failed load → ImageWell" className="w-full">
            <ListingImage
              media={{ ...RAV4_COVER!, url: '/images/missing-960.webp', srcSet: undefined }}
              fallback={{ make: 'Toyota', model: 'RAV4' }}
              className="aspect-[4/3] w-full rounded-tile"
            />
          </Specimen>
          <Specimen label="No photo · make + model" className="w-full">
            <ImageWell make="Suzuki" model="Swift" className="aspect-[4/3] rounded-tile" />
          </Specimen>
          <Specimen label="No photo · part name" className="w-full">
            <ImageWell label="Rear brake shoe set" className="aspect-[4/3] rounded-tile" />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="GhostTitle on the Podium"
        description="7% gold-ink model name, clipped by the card; framed photo on the turntable (D-006)."
      >
        <SpecimenGrid min="20rem">
          <Specimen label="Card stage" className="w-full">
            <div className="relative w-full overflow-hidden rounded-sheet border border-line bg-glow px-5 pt-6 pb-4">
              <GhostTitle className="top-2">Prado</GhostTitle>
              <Podium contentClassName="px-[7%]">
                <ListingImage
                  media={CAR_PRADO.media[0]}
                  sizes="360px"
                  className="aspect-[16/10] rounded-tile border-4 border-surface shadow-card"
                />
              </Podium>
            </div>
          </Specimen>
          <Specimen label="Bare podium · wide" className="w-full">
            <div className="w-full overflow-hidden rounded-sheet bg-glow px-8 py-10">
              <Podium spread="wide" />
            </div>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="Gallery"
        description="Exterior | Interior | Engine only for kinds present, 3/12 counter, arrows from 768px, thumbnails from 1024px. Arrow keys move photos."
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <Specimen label="Framed · three sections" className="w-full">
            <Gallery media={CAR_RAV4.media} title="Toyota RAV4 2019" className="w-full" />
          </Specimen>
          <div className="flex flex-col gap-8">
            <Specimen label="Hero · one section (no tabs)" className="w-full">
              <Gallery
                media={CAR_PRADO.media}
                title="Toyota Land Cruiser Prado 2019"
                variant="hero"
                thumbnails={false}
                className="w-full"
              />
            </Specimen>
            <Specimen label="No photos" className="w-full">
              <Gallery
                media={[]}
                title="Suzuki Swift 2017"
                fallback={{ make: 'Suzuki', model: 'Swift' }}
                aspectClassName="aspect-[16/9]"
                className="w-full"
              />
            </Specimen>
          </div>
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { MediaBlock }
