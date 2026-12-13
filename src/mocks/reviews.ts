/**
 * 26 reviews on the 7 rated businesses: 21 published, 3 pending, 2 hidden.
 * Business ratings are computed from the published ones (average to 1 decimal and their count),
 * so the numbers shown on cards always agree with the review list.
 */
import type { ID, Review, ReviewStatus } from '@/types'
import { daysAgoIso } from './helpers'
import { BIZ } from './ids'

interface ReviewSpec {
  businessId: ID
  reviewer: string
  rating: number
  comment: string
  status: ReviewStatus
  /** days before DEMO_NOW */
  daysAgo: number
}

const KAC = BIZ.kacyiru
const KIM = BIZ.kimironko
const KIH = BIZ.kimihurura
const MUS = BIZ.musanze
const GIK = BIZ.gikondo
const NYA = BIZ.nyamirambo
const NIB = BIZ.niboye

const SPECS: ReviewSpec[] = [
  {
    businessId: KAC,
    reviewer: 'Jeanne M.',
    rating: 5,
    comment:
      'Bought a 2019 RAV4 here. The papers were ready on the day and the car matched the photos.',
    status: 'published',
    daysAgo: 96,
  },
  {
    businessId: KAC,
    reviewer: 'Patrice K.',
    rating: 4,
    comment:
      'They told me about the small dent on the rear bumper before I came to view. The price was negotiable within reason.',
    status: 'published',
    daysAgo: 74,
  },
  {
    businessId: KAC,
    reviewer: 'Aimable N.',
    rating: 5,
    comment:
      'Jean Claude explained the customs and plate transfer steps clearly. The handover took about two hours.',
    status: 'published',
    daysAgo: 51,
  },
  {
    businessId: KAC,
    reviewer: 'Divine U.',
    rating: 5,
    comment:
      'I wanted a white Hilux and they found one within a week. They sent a video of the engine running.',
    status: 'published',
    daysAgo: 33,
  },
  {
    businessId: KAC,
    reviewer: 'Claude R.',
    rating: 4,
    comment:
      'The car was clean and as described. My only complaint is that they replied late on Sunday.',
    status: 'published',
    daysAgo: 18,
  },
  {
    businessId: KAC,
    reviewer: 'Solange I.',
    rating: 5,
    comment:
      'Test drove the Prado and it felt very smooth. I am still comparing it with one other dealer.',
    status: 'pending',
    daysAgo: 2,
  },
  {
    businessId: KIM,
    reviewer: 'Fidele B.',
    rating: 5,
    comment:
      'Bought a Vitz for my daughter. They let my mechanic check it first and there was no pressure to decide.',
    status: 'published',
    daysAgo: 82,
  },
  {
    businessId: KIM,
    reviewer: 'Marie Rose T.',
    rating: 4,
    comment: 'Fair prices on Toyota hatchbacks. I waited a few days for the copy of the logbook.',
    status: 'published',
    daysAgo: 47,
  },
  {
    businessId: KIM,
    reviewer: 'Gilbert H.',
    rating: 4,
    comment: 'They answered on WhatsApp within the hour and sent extra photos of the engine bay.',
    status: 'published',
    daysAgo: 22,
  },
  {
    businessId: KIH,
    reviewer: 'Vincent S.',
    rating: 5,
    comment:
      'I viewed the Range Rover Sport twice before buying. The service book and the paint were exactly as advertised.',
    status: 'published',
    daysAgo: 66,
  },
  {
    businessId: KIH,
    reviewer: 'Annick G.',
    rating: 4,
    comment:
      'Clear USD pricing and a written quote. Getting the plates took a few days longer than promised.',
    status: 'published',
    daysAgo: 39,
  },
  {
    businessId: KIH,
    reviewer: 'Thierry D.',
    rating: 5,
    comment: 'Professional team. They arranged an independent inspection when I asked for one.',
    status: 'published',
    daysAgo: 15,
  },
  {
    businessId: KIH,
    reviewer: 'Anonymous visitor',
    rating: 1,
    comment: 'Rude staff, do not go. The same car is cheaper somewhere else.',
    status: 'hidden',
    daysAgo: 27,
  },
  {
    businessId: MUS,
    reviewer: 'Damascene N.',
    rating: 4,
    comment:
      'Good selection of pickups for farm work. I drove from Rubavu to see the Hilux and the trip was worth it.',
    status: 'published',
    daysAgo: 58,
  },
  {
    businessId: MUS,
    reviewer: 'Beata M.',
    rating: 4,
    comment:
      'Straightforward dealer. The test drive on the Musanze to Kinigi road showed the Pajero pulls well.',
    status: 'published',
    daysAgo: 29,
  },
  {
    businessId: MUS,
    reviewer: 'Janvier C.',
    rating: 5,
    comment:
      'Helpful service and a fair price. I would recommend them to anyone in the Northern Province.',
    status: 'pending',
    daysAgo: 4,
  },
  {
    businessId: GIK,
    reviewer: 'Olive K.',
    rating: 5,
    comment:
      'They fitted Brembo pads on my Prado the same afternoon. The part number was correct, no guessing.',
    status: 'published',
    daysAgo: 88,
  },
  {
    businessId: GIK,
    reviewer: 'Celestin B.',
    rating: 5,
    comment:
      'They checked my clutch kit against the OEM number before selling it, which saved me a wrong purchase.',
    status: 'published',
    daysAgo: 61,
  },
  {
    businessId: GIK,
    reviewer: 'Henriette U.',
    rating: 4,
    comment:
      'Fair prices, but the shop is crowded on Saturday mornings. Go on a weekday if you can.',
    status: 'published',
    daysAgo: 35,
  },
  {
    businessId: GIK,
    reviewer: 'Albert P.',
    rating: 5,
    comment:
      'Genuine Aisin clutch for my Corolla, with a warranty card. Delivery in Kigali was the same day.',
    status: 'published',
    daysAgo: 12,
  },
  {
    businessId: GIK,
    reviewer: 'Visitor',
    rating: 3,
    comment: 'I meant to review another shop, please ignore this one.',
    status: 'hidden',
    daysAgo: 20,
  },
  {
    businessId: NYA,
    reviewer: 'Yves A.',
    rating: 5,
    comment: 'Found a headlamp for a Vitz that two other shops did not have.',
    status: 'published',
    daysAgo: 70,
  },
  {
    businessId: NYA,
    reviewer: 'Rose W.',
    rating: 4,
    comment:
      'Good stock of Toyota filters. A couple of items were out of stock but they ordered them for the next day.',
    status: 'published',
    daysAgo: 31,
  },
  {
    businessId: NYA,
    reviewer: 'Elie G.',
    rating: 4,
    comment: 'The staff were honest about the difference between genuine and aftermarket pads.',
    status: 'pending',
    daysAgo: 3,
  },
  {
    businessId: NIB,
    reviewer: 'Chantal V.',
    rating: 5,
    comment:
      'Quick service. The oil and air filter set for my Hilux was in stock and clearly priced.',
    status: 'published',
    daysAgo: 44,
  },
  {
    businessId: NIB,
    reviewer: 'Obed T.',
    rating: 4,
    comment: 'Good range of MANN and Sakura filters. The shop is easy to find near Niboye market.',
    status: 'published',
    daysAgo: 16,
  },
]

export function buildReviews(): Review[] {
  return SPECS.map((spec, index) => ({
    id: `rev-${String(index + 1).padStart(3, '0')}`,
    businessId: spec.businessId,
    reviewerName: spec.reviewer,
    rating: spec.rating,
    comment: spec.comment,
    status: spec.status,
    createdAt: daysAgoIso(spec.daysAgo + 0.3),
  }))
}

/** Rating of a business from its published reviews, or undefined ("Not rated"). */
export function ratingOf(businessId: ID): { avg: number; count: number } | undefined {
  const published = SPECS.filter((s) => s.businessId === businessId && s.status === 'published')
  if (published.length === 0) return undefined
  const sum = published.reduce((total, s) => total + s.rating, 0)
  return { avg: Math.round((sum / published.length) * 10) / 10, count: published.length }
}
