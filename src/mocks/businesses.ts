/**
 * 12 fictional businesses ("neighbourhood + trade" names that do not match real companies):
 * 5 dealers, 5 parts shops and 2 wholesalers; 8 verified, 2 pending, 2 unverified; 7 rated.
 * Ratings come from the published reviews in reviews.ts.
 */
// TODO(native-review): the Kinyarwanda business descriptions below were drafted without a native review.
import { slugify } from '@/lib/utils'
import type {
  Business,
  BusinessMember,
  BusinessMemberRole,
  BusinessType,
  ContactChannel,
  ID,
  LocalizedText,
  OpeningHours,
  Verification,
  VerificationScopeKind,
  Weekday,
} from '@/types'
import { kigaliIso, monogramOf, phoneNumber } from './helpers'
import { BIZ, USR, type BizKey } from './ids'
import { sectorLocationId } from './locations'
import { ratingOf } from './reviews'

const MON_FRI: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri']
const MON_SAT: Weekday[] = [...MON_FRI, 'sat']

function hours(days: Weekday[], open: string, close: string): OpeningHours[] {
  return days.map((day) => ({ day, open, close }))
}

interface VerifiedBy {
  kind: VerificationScopeKind
  /** Kigali date of the check */
  on: string
}

interface BusinessRow {
  key: BizKey
  name: string
  type: BusinessType
  owner: ID
  description: LocalizedText
  /** [district, sector] */
  where: [string, string]
  address: string
  /** phone sequence number, unique across the seed */
  n: number
  /** separate WhatsApp number (sequence number) when it differs from the phone */
  waN?: number
  channels: ContactChannel[]
  hours: OpeningHours[]
  tin?: string
  verified?: VerifiedBy
  status: 'verified' | 'pending' | 'unverified'
  joined: string
}

const ROWS: BusinessRow[] = [
  {
    key: 'kacyiru',
    name: 'Kacyiru Auto Studio',
    type: 'dealer',
    owner: USR.jeanClaude,
    description: {
      en: 'Toyota-focused dealer in Kacyiru selling imported and locally used SUVs and pickups. Every car is listed with its mileage, service history and customs status, and viewings are by appointment on weekdays.',
      rw: "Dukorera i Kacyiru, tugurisha imodoka za Toyota, cyane cyane SUV na pickup, izaturutse hanze n'izimaze gukoreshwa mu gihugu. Buri modoka igaragaza ibirometero, amateka ya serivisi n'uko imisoro yishyuwe.", // TODO(native-review)
    },
    where: ['Gasabo', 'Kacyiru'],
    address: 'KG 11 Ave, near the Kacyiru roundabout',
    n: 101,
    channels: ['call', 'whatsapp'],
    hours: [...hours(MON_SAT, '08:00', '18:00'), { day: 'sun', open: '10:00', close: '15:00' }],
    tin: '106482915',
    verified: { kind: 'business_registration', on: '2026-11-14' },
    status: 'verified',
    joined: '2025-06-03',
  },
  {
    key: 'kimironko',
    name: 'Kimironko Car Centre',
    type: 'dealer',
    owner: USR.olivier,
    description: {
      en: 'Family-run lot near Kimironko market with Toyota hatchbacks, sedans and compact SUVs for Kigali commuters. A mechanic of your choice is welcome to check any car before you decide.',
    },
    where: ['Gasabo', 'Kimironko'],
    address: 'KG 194 St, Kimironko, behind the market',
    n: 102,
    waN: 112,
    channels: ['call', 'whatsapp'],
    hours: hours(MON_SAT, '08:30', '18:30'),
    tin: '107219364',
    verified: { kind: 'business_registration_premises', on: '2026-10-19' },
    status: 'verified',
    joined: '2025-08-11',
  },
  {
    key: 'kimihurura',
    name: 'Kimihurura Prestige Motors',
    type: 'dealer',
    owner: USR.sandrine,
    description: {
      en: 'Premium SUV and saloon specialist in Kimihurura with Range Rover, Mercedes-Benz, Land Cruiser and Patrol stock. Prices are quoted in USD or RWF and a written quote comes with every viewing.',
    },
    where: ['Gasabo', 'Kimihurura'],
    address: 'KG 7 Ave, Kimihurura, near the roundabout',
    n: 103,
    channels: ['whatsapp'],
    hours: [...hours(MON_FRI, '09:00', '18:00'), { day: 'sat', open: '09:00', close: '16:00' }],
    tin: '105873042',
    verified: { kind: 'business_registration', on: '2026-10-06' },
    status: 'verified',
    joined: '2025-05-19',
  },
  {
    key: 'musanze',
    name: 'Musanze Highland Motors',
    type: 'dealer',
    owner: USR.emmanuel,
    description: {
      en: 'Dealer in Muhoza serving the Northern Province with pickups and SUVs suited to rural roads. Test drives start from the yard on the Kigali to Musanze road.',
      rw: "Dukorera i Muhoza, tugurisha pickup na SUV zikwiriye imihanda yo mu cyaro mu Ntara y'Amajyaruguru. Kugerageza imodoka bitangirira ku kibuga cyacu ku muhanda wa Kigali–Musanze.", // TODO(native-review)
    },
    where: ['Musanze', 'Muhoza'],
    address: 'RN4 Kigali–Musanze road, Muhoza, opposite the bus park',
    n: 104,
    channels: ['call', 'whatsapp'],
    hours: [...hours(MON_SAT, '08:00', '17:30'), { day: 'sun', open: '12:00', close: '16:00' }],
    tin: '108341267',
    verified: { kind: 'business_registration_premises', on: '2026-11-03' },
    status: 'verified',
    joined: '2025-09-24',
  },
  {
    key: 'rubavu',
    name: 'Rubavu Lakeside Autos',
    type: 'dealer',
    owner: USR.josiane,
    description: {
      en: 'Used-car yard in Gisenyi with Toyota pickups and SUVs for the Western Province and the Goma border trade. A second yard in Kamembe, Rusizi, shows selected stock.',
      rw: "Ikibuga cy'imodoka zakoreshejwe i Gisenyi, gifite pickup na SUV za Toyota ku bakiriya bo mu Ntara y'Iburengerazuba. Ikindi kibuga i Kamembe muri Rusizi kirimo imodoka zimwe na zimwe.", // TODO(native-review)
    },
    where: ['Rubavu', 'Gisenyi'],
    address: 'Corniche road, Gisenyi, near the main roundabout',
    n: 105,
    waN: 115,
    channels: ['call', 'whatsapp'],
    hours: hours(MON_SAT, '08:00', '18:00'),
    tin: '109526380',
    status: 'pending',
    joined: '2026-01-13',
  },
  {
    key: 'gikondo',
    name: 'Gikondo Brake & Clutch Centre',
    type: 'parts_shop',
    owner: USR.grace,
    description: {
      en: 'Brake and clutch specialists in Gikondo stocking Toyota Genuine, Aisin, Brembo and Bosch parts for Japanese pickups and SUVs. Fitting advice is free and every part is matched to its OEM number before sale.',
      rw: "Dukora kandi tugurisha ibikoresho bya feri n'iby'ikilaci i Gikondo, harimo Toyota Genuine, Aisin, Brembo na Bosch. Mbere yo kugurisha dukurikiza nimero ya OEM kugira ngo igice gihuze n'imodoka.", // TODO(native-review)
    },
    where: ['Kicukiro', 'Gikondo'],
    address: 'KK 15 Rd, Gikondo, next to the industrial area',
    n: 106,
    waN: 116,
    channels: ['call', 'whatsapp'],
    hours: [...hours(MON_SAT, '07:30', '18:00')],
    tin: '104658923',
    verified: { kind: 'business_registration_premises', on: '2026-11-09' },
    status: 'verified',
    joined: '2025-07-15',
  },
  {
    key: 'nyamirambo',
    name: 'Nyamirambo Auto Spares',
    type: 'parts_shop',
    owner: USR.theogene,
    description: {
      en: 'Long-standing Nyamirambo shop for Toyota and Nissan spares: filters, lamps, mirrors, suspension arms and body parts. New and good used parts are labelled clearly with their condition.',
      rw: "Iduka rya kera i Nyamirambo ricuruza ibikoresho by'imodoka za Toyota na Nissan: amafiliti, amatara, indorerwamo, n'ibindi. Ibishya n'ibyakoreshejwe bimeze neza biragaragaza uko bimeze.", // TODO(native-review)
    },
    where: ['Nyarugenge', 'Nyamirambo'],
    address: 'KN 107 St, Nyamirambo, near the Mount Kigali junction',
    n: 107,
    channels: ['call', 'whatsapp'],
    hours: [...hours(MON_SAT, '08:00', '18:30'), { day: 'sun', open: '09:00', close: '13:00' }],
    tin: '103390471',
    verified: { kind: 'business_registration', on: '2026-10-28' },
    status: 'verified',
    joined: '2025-06-27',
  },
  {
    key: 'niboye',
    name: 'Niboye Filter & Oil Depot',
    type: 'parts_shop',
    owner: USR.chantal,
    description: {
      en: 'Oil, air, fuel and cabin filters from MANN-FILTER, Sakura and Toyota Genuine, with engine oil and spark plugs for routine servicing. Pickup is from Niboye and delivery within Kigali is available.',
    },
    where: ['Kicukiro', 'Niboye'],
    address: 'KK 3 Ave, Niboye, by the market',
    n: 108,
    channels: ['call', 'whatsapp'],
    hours: hours(MON_SAT, '07:45', '17:45'),
    tin: '110274856',
    verified: { kind: 'business_registration', on: '2026-11-21' },
    status: 'verified',
    joined: '2025-10-08',
  },
  {
    key: 'butare',
    name: 'Butare Tyre & Battery Centre',
    type: 'parts_shop',
    owner: USR.innocent,
    description: {
      en: 'Tyres, wheel alignment and car batteries for drivers in Huye and the Southern Province. Exide batteries are tested before they leave the shop.',
      rw: "Amapine, gusubiranya ibiziga n'amabateri y'imodoka ku bakoresha imodoka i Huye no mu Ntara y'Amajyepfo. Amabateri ya Exide arageragezwa mbere yo kuyatwara.", // TODO(native-review)
    },
    where: ['Huye', 'Ngoma'],
    address: 'Near the Huye main market, Ngoma sector',
    n: 109,
    channels: ['call'],
    hours: [...hours(MON_SAT, '08:00', '17:30')],
    tin: '111508632',
    status: 'pending',
    joined: '2026-02-02',
  },
  {
    key: 'remera',
    name: 'Remera Lights & Auto Electrics',
    type: 'parts_shop',
    owner: USR.beatrice,
    description: {
      en: 'Headlamps, tail lamps, alternators, starter motors and wiring repairs in Remera. Most items are new aftermarket parts, with a few used units marked as such.',
    },
    where: ['Gasabo', 'Remera'],
    address: 'KG 11 Ave, Remera, near the taxi park',
    n: 110,
    channels: ['call', 'whatsapp'],
    hours: hours(MON_SAT, '08:30', '18:00'),
    status: 'unverified',
    joined: '2026-04-17',
  },
  {
    key: 'muhima',
    name: 'Muhima Auto Parts Wholesale',
    type: 'wholesaler',
    owner: USR.samuel,
    description: {
      en: 'Wholesale supplier of brake pads, filters, belts and shock absorbers to garages and shops in Kigali and the provinces. Minimum order quantities apply and bulk prices are quoted on WhatsApp.',
    },
    where: ['Nyarugenge', 'Muhima'],
    address: 'KN 5 Rd, Muhima, close to Nyabugogo',
    n: 111,
    waN: 121,
    channels: ['call', 'whatsapp'],
    hours: [...hours(MON_FRI, '07:30', '17:30'), { day: 'sat', open: '08:00', close: '14:00' }],
    tin: '102947518',
    verified: { kind: 'business_registration_premises', on: '2026-10-14' },
    status: 'verified',
    joined: '2025-07-30',
  },
  {
    key: 'gatenga',
    name: 'Gatenga Tyre & Battery Wholesale',
    type: 'wholesaler',
    owner: USR.marieClaire,
    description: {
      en: 'Tyres and 12 V batteries sold by the carton or pallet to garages and fleet owners. Stock comes in monthly and prices depend on the quantity.',
    },
    where: ['Kicukiro', 'Gatenga'],
    address: 'KK 28 Ave, Gatenga, near the market',
    n: 113,
    channels: ['call', 'whatsapp'],
    hours: hours(MON_SAT, '08:00', '17:00'),
    status: 'unverified',
    joined: '2026-05-06',
  },
]

function verificationOf(row: BusinessRow): Verification {
  if (row.status === 'verified' && row.verified) {
    const at = kigaliIso(row.verified.on, '10:00')
    return {
      status: 'verified',
      scope: { kind: row.verified.kind, checkedAt: at },
      verifiedAt: at,
    }
  }
  return { status: row.status }
}

export function buildBusinesses(): Business[] {
  return ROWS.map((row): Business => {
    const [district, sector] = row.where
    const business: Business = {
      id: BIZ[row.key],
      slug: slugify(row.name),
      ownerUserId: row.owner,
      name: row.name,
      type: row.type,
      monogram: monogramOf(row.name),
      description: row.description,
      phone: phoneNumber(row.n),
      whatsapp: phoneNumber(row.waN ?? row.n),
      publicChannels: row.channels,
      address: row.address,
      locationId: sectorLocationId(district, sector),
      hours: row.hours,
      verification: verificationOf(row),
      joinedAt: kigaliIso(row.joined, '09:00'),
      status: 'active',
    }
    if (row.tin) business.tin = row.tin
    const rating = ratingOf(business.id)
    if (rating) business.rating = rating
    return business
  })
}

function member(
  businessId: ID,
  userId: ID,
  role: BusinessMemberRole,
  joined: string,
  status: BusinessMember['status'] = 'active',
): BusinessMember {
  return { businessId, userId, role, status, joinedAt: kigaliIso(joined, '09:30') }
}

export function buildMembers(): BusinessMember[] {
  const rows: BusinessMember[] = ROWS.map((row) =>
    member(BIZ[row.key], row.owner, 'owner', row.joined),
  )
  rows.push(
    member(BIZ.kimironko, USR.jeanClaude, 'manager', '2026-01-12'),
    member(BIZ.kacyiru, USR.alexis, 'staff', '2025-11-12'),
    member(BIZ.kimironko, USR.clarisse, 'staff', '2026-01-29'),
    member(BIZ.gikondo, USR.kevin, 'staff', '2025-12-04'),
  )
  rows.push({
    ...member(BIZ.kacyiru, USR.jeanPierre, 'staff', '2026-12-08', 'invited'),
    invitedPhone: phoneNumber(24),
  })
  return rows
}
