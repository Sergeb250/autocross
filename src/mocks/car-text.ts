// TODO(native-review): every Kinyarwanda string in this file was drafted for the demo and needs a native review.
/**
 * Seller-written text, paint names and inspection wording for the car listings. Descriptions are
 * two to three sentences in the seller's voice: first person for individuals, "we" for dealers.
 */
import type { Rng } from '@/lib/prng'
import type { Colour, ColourFamily, LocalizedText, ServiceHistory } from '@/types'

/** 1234567 -> "1,234,567" (no Intl, so the seed never depends on the runtime locale). */
export function groupDigits(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// ---------------------------------------------------------------------------------------------
// paint and trim colours

const FAMILY_HEX: Record<ColourFamily, string> = {
  white: '#F2F1EC',
  black: '#1C1C1E',
  silver: '#BFC2C6',
  grey: '#6B6E73',
  blue: '#23406E',
  red: '#8E1B20',
  green: '#2F4F3A',
  brown: '#5B4636',
  beige: '#C9B99A',
  gold: '#B8975A',
  orange: '#C25A1E',
  yellow: '#D8B93A',
}

type Paint = readonly [name: string, family: ColourFamily]

const PAINTS: Record<string, readonly Paint[]> = {
  Toyota: [
    ['Super White II', 'white'],
    ['White Pearl Crystal Shine', 'white'],
    ['Attitude Black Mica', 'black'],
    ['Silver Metallic', 'silver'],
    ['Graphite Metallic', 'grey'],
    ['Dark Blue Mica', 'blue'],
    ['Red Mica Metallic', 'red'],
    ['Dark Green Mica', 'green'],
  ],
  Lexus: [
    ['Starfire Pearl', 'white'],
    ['Obsidian', 'black'],
    ['Atomic Silver', 'silver'],
    ['Nebula Gray Pearl', 'grey'],
    ['Deep Blue Mica', 'blue'],
  ],
  Nissan: [
    ['Brilliant White Pearl', 'white'],
    ['Super Black', 'black'],
    ['Brilliant Silver', 'silver'],
    ['Gun Metallic', 'grey'],
    ['Deep Blue Pearl', 'blue'],
  ],
  Mitsubishi: [
    ['White Diamond', 'white'],
    ['Black Mica', 'black'],
    ['Sterling Silver', 'silver'],
    ['Titanium Grey', 'grey'],
  ],
  Suzuki: [
    ['Pure White Pearl', 'white'],
    ['Midnight Black Pearl', 'black'],
    ['Premium Silver Metallic', 'silver'],
    ['Burning Red Pearl Metallic', 'red'],
    ['Speedy Blue Metallic', 'blue'],
  ],
  Subaru: [
    ['Crystal White Pearl', 'white'],
    ['Crystal Black Silica', 'black'],
    ['Ice Silver Metallic', 'silver'],
    ['Dark Grey Metallic', 'grey'],
    ['Dark Blue Pearl', 'blue'],
  ],
  Hyundai: [
    ['Polar White', 'white'],
    ['Phantom Black', 'black'],
    ['Silky Silver', 'silver'],
    ['Shimmering Silver', 'silver'],
    ['Aqua Blue', 'blue'],
    ['Fiery Red', 'red'],
  ],
  Kia: [
    ['Snow White Pearl', 'white'],
    ['Aurora Black Pearl', 'black'],
    ['Sparkling Silver', 'silver'],
    ['Steel Grey', 'grey'],
    ['Perennial Grey', 'grey'],
  ],
  Volkswagen: [
    ['Pure White', 'white'],
    ['Deep Black Pearl', 'black'],
    ['Reflex Silver', 'silver'],
    ['Indium Grey', 'grey'],
    ['Atlantic Blue', 'blue'],
  ],
  'Mercedes-Benz': [
    ['Polar White', 'white'],
    ['Obsidian Black', 'black'],
    ['Iridium Silver', 'silver'],
    ['Selenite Grey', 'grey'],
    ['Cavansite Blue', 'blue'],
  ],
  'Land Rover': [
    ['Fuji White', 'white'],
    ['Santorini Black', 'black'],
    ['Indus Silver', 'silver'],
    ['Corris Grey', 'grey'],
    ['Loire Blue', 'blue'],
  ],
  Isuzu: [
    ['Splash White', 'white'],
    ['Onyx Black', 'black'],
    ['Mercury Silver', 'silver'],
    ['Obsidian Grey Mica', 'grey'],
  ],
  BYD: [
    ['Skiing White', 'white'],
    ['Surf Blue', 'blue'],
    ['Boulder Grey', 'grey'],
    ['Parkour Red', 'red'],
  ],
}

const FAMILY_WEIGHT: Partial<Record<ColourFamily, number>> = {
  white: 30,
  black: 18,
  silver: 18,
  grey: 14,
  blue: 8,
  red: 5,
  green: 2,
}

export function pickExteriorColour(rng: Rng, make: string): Colour {
  const paints = PAINTS[make] ?? PAINTS['Toyota']!
  const families = Array.from(new Set(paints.map((p) => p[1])))
  const family = rng.weighted(families.map((fam) => [fam, FAMILY_WEIGHT[fam] ?? 3] as const))
  const [name] = rng.pick(paints.filter((p) => p[1] === family))
  return { name, hex: FAMILY_HEX[family], family }
}

const PREMIUM_MAKES = new Set(['Lexus', 'Mercedes-Benz', 'Land Rover'])

export function pickInteriorColour(rng: Rng, make: string, upperTrim: boolean): Colour {
  const premium = PREMIUM_MAKES.has(make) || upperTrim
  if (premium) {
    return rng.weighted<Colour>([
      [{ name: 'Black leather', hex: '#1E1E20', family: 'black' }, 52],
      [{ name: 'Beige leather', hex: '#CDBFA3', family: 'beige' }, 30],
      [{ name: 'Brown leather', hex: '#5A3E2B', family: 'brown' }, 12],
      [{ name: 'Cream leather', hex: '#E8DFC8', family: 'beige' }, 6],
    ])
  }
  return rng.weighted<Colour>([
    [{ name: 'Black fabric', hex: '#1E1E20', family: 'black' }, 40],
    [{ name: 'Grey fabric', hex: '#8A8C90', family: 'grey' }, 34],
    [{ name: 'Beige fabric', hex: '#CDBFA3', family: 'beige' }, 12],
    [{ name: 'Black leather', hex: '#1E1E20', family: 'black' }, 14],
  ])
}

// ---------------------------------------------------------------------------------------------
// descriptions

export interface DescriptionContext {
  year: number
  make: string
  model: string
  trim: string
  km: number
  dealer: boolean
  /** sector or district shown in the text */
  place: string
  service: ServiceHistory
  customsCleared: boolean
  fresh: boolean
  negotiable: boolean
  /** nameplate slug, for the model-specific line */
  slug: string
  bodyType: string
}

const MODEL_LINES: Record<string, string[]> = {
  rav4: ['It is comfortable and light on fuel for daily driving in Kigali.'],
  'land-cruiser-prado': ['It is strong on upcountry roads and parts are easy to find.'],
  'land-cruiser-300': ['It is the latest Land Cruiser with the full option pack.'],
  hilux: ['The double cab has a strong tray and a tough suspension for rural roads.'],
  fortuner: ['It has seven seats, a high driving position and good ground clearance.'],
  rush: ['Seven seats and a small engine make it practical for a family on a budget.'],
  corolla: ['A reliable saloon with cheap parts and servicing.'],
  vitz: ['A small hatchback that is cheap to run and easy to park in town.'],
  harrier: ['The cabin is quiet and the ride is smooth on long trips.'],
  prius: ['The hybrid system is very economical in Kigali traffic.'],
  'range-rover-sport': ['The air suspension and the cabin are in excellent condition.'],
  gle: ['The cabin is spacious and the ride is very comfortable.'],
  patrol: ['The V8 pulls strongly and it has plenty of space for the whole family.'],
  'atto-3': ['It is fully electric and charges at home overnight.'],
  forester: ['Symmetrical all-wheel drive gives good grip on wet and gravel roads.'],
  amarok: ['The double cab handles loads and rough roads well.'],
}

const BODY_LINES: Record<string, string[]> = {
  suv: ['It is a roomy SUV with good ground clearance.'],
  sedan: ['It is a comfortable saloon for the city and long trips.'],
  hatchback: ['It is light on fuel and easy to park in town.'],
  pickup: ['It is a working pickup with a solid load bed.'],
}

function serviceSentence(ctx: DescriptionContext): string {
  const we = ctx.dealer
  switch (ctx.service) {
    case 'full_dealer':
      return we
        ? 'The full dealer service record is available to see.'
        : 'I serviced it at the dealer on schedule and kept all the receipts.'
    case 'full_independent':
      return we
        ? 'It comes with a full service record from an independent garage.'
        : 'I serviced it on schedule at the same garage and I have the receipts.'
    case 'partial':
      return we
        ? 'Some service records are available, and we serviced it before putting it on sale.'
        : 'I have some service receipts and I changed the oil and filters recently.'
    default:
      return we
        ? 'There is no service book, so we changed the oil and filters before listing it.'
        : 'There is no service book, but I change the oil every 5,000 km.'
  }
}

export function describeEnglish(ctx: DescriptionContext, rng: Rng): string {
  const km = ctx.fresh ? 'under 50' : groupDigits(ctx.km)
  const name = `${ctx.year} ${ctx.make} ${ctx.model}`
  const opener = ctx.dealer
    ? rng.pick([
        `We are offering a ${name} ${ctx.trim} with ${km} km.`,
        `This ${name} is in our ${ctx.place} showroom with ${km} km on the clock.`,
        `${name} ${ctx.trim}, ${km} km, available at our yard in ${ctx.place}.`,
      ])
    : rng.pick([
        `I am selling my ${name} ${ctx.trim}, ${km} km.`,
        `Selling my ${name}, which has done ${km} km and has been driven in ${ctx.place}.`,
        `My ${name} ${ctx.trim} is for sale because I am moving to a bigger car.`,
      ])
  const middle = ctx.fresh
    ? ctx.dealer
      ? 'It is brand new, supplied with the dealer paperwork and no previous owners.'
      : 'It is brand new and has never been registered.'
    : serviceSentence(ctx)
  const lines = MODEL_LINES[ctx.slug] ?? BODY_LINES[ctx.bodyType] ?? []
  const modelLine = lines.length > 0 && rng.bool(0.55) ? rng.pick(lines) : undefined
  const closing = ctx.dealer
    ? ctx.customsCleared
      ? rng.pick([
          'Customs duties are paid and the plates are ready for transfer.',
          'Viewing is by appointment, and you are welcome to bring your own mechanic.',
        ])
      : 'It has just arrived and customs clearance is in progress, so viewing is possible before the papers are final.'
    : rng.pick([
        'Serious buyers only, you are welcome to bring a mechanic.',
        'Call or send a WhatsApp message to arrange a viewing.',
      ])
  const sentences = [opener, middle]
  if (modelLine && sentences.length < 3) sentences.push(modelLine)
  else sentences.push(closing)
  return sentences.join(' ')
}

export function describeKinyarwanda(ctx: DescriptionContext, rng: Rng): string {
  const km = ctx.fresh ? 'bitarenga 50' : groupDigits(ctx.km)
  const name = `${ctx.make} ${ctx.model}`
  const opener = ctx.dealer
    ? rng.pick([
        `Turagurisha ${name} ${ctx.trim} yo mu mwaka wa ${ctx.year}, imaze gukora ibirometero ${km}.`,
        `${name} yo mu mwaka wa ${ctx.year} iri ku kibuga cyacu i ${ctx.place}, ifite ibirometero ${km}.`,
      ])
    : rng.pick([
        `Ngurisha ${name} ${ctx.trim} yanjye yo mu mwaka wa ${ctx.year}, imaze gukora ibirometero ${km}.`,
        `Nshaka kugurisha ${name} yo mu mwaka wa ${ctx.year}, imaze gukora ibirometero ${km}.`,
      ])
  const middle = ctx.fresh
    ? 'Ni nshya kandi nta wundi mukoresha yigeze ibamo.'
    : ctx.service === 'full_dealer' || ctx.service === 'full_independent'
      ? 'Serivisi zose zarakozwe kandi inyandiko zazo zirahari.'
      : ctx.service === 'partial'
        ? 'Serivisi zimwe zarakozwe kandi inyandiko zazo zirahari.'
        : "Nta nyandiko za serivisi zihari, ariko amavuta n'amafiliti byahinduwe mbere yo kuyigurisha."
  const closing = !ctx.customsCleared
    ? 'Yamaze kugera mu gihugu, imisoro iracyakorwa.'
    : ctx.negotiable
      ? 'Igiciro kirashobora kuganirwaho.'
      : rng.pick([
          'Imisoro yose yarishyuwe kandi impapuro ziteguye guhindurirwa nyirayo.',
          'Kuyireba bikorwa nyuma yo guhamagara cyangwa kwandika kuri WhatsApp.',
        ])
  return [opener, middle, closing].join(' ')
}

export type LanguageChoice = 'en' | 'both' | 'rw'

/**
 * Exact split across the listings: 60% English only, 24% both, 16% Kinyarwanda only. Rows in
 * `fixed` keep their language and are taken out of the pool first.
 */
export function languageChoices(
  rng: Rng,
  count: number,
  fixed: Readonly<Record<number, LanguageChoice>> = {},
): LanguageChoice[] {
  const en = Math.round(count * 0.6)
  const rw = Math.round(count * 0.16)
  const both = count - en - rw
  const left: Record<LanguageChoice, number> = { en, both, rw }
  for (const choice of Object.values(fixed)) left[choice] -= 1
  const pool: LanguageChoice[] = [
    ...Array.from({ length: left.en }, () => 'en' as const),
    ...Array.from({ length: left.both }, () => 'both' as const),
    ...Array.from({ length: left.rw }, () => 'rw' as const),
  ]
  const shuffled = rng.shuffle(pool)
  let next = 0
  return Array.from({ length: count }, (_, index) => fixed[index] ?? shuffled[next++]!)
}

export function buildDescription(
  ctx: DescriptionContext,
  language: LanguageChoice,
  rng: Rng,
): LocalizedText {
  const out: LocalizedText = {}
  if (language !== 'rw') out.en = describeEnglish(ctx, rng)
  if (language !== 'en') out.rw = describeKinyarwanda(ctx, rng)
  return out
}

// ---------------------------------------------------------------------------------------------
// known issues and inspections

const KNOWN_ISSUES: readonly LocalizedText[] = [
  {
    en: 'Small scratch on the rear bumper, not repainted.',
    rw: 'Agashishi gato inyuma kuri pare-choc, ntikarasiribwa.',
  },
  { en: 'Air conditioning cools but needs a gas refill soon.' },
  {
    en: 'Left rear tyre is worn and will need replacing soon.',
    rw: 'Ipine y’inyuma y’ibumoso irashaje, izakenera guhindurwa vuba.',
  },
  { en: 'Small chip on the windscreen, passenger side.' },
  { en: 'Light oil seep at the valve cover gasket, dry after a week of driving.' },
  { en: 'Driver seat leather shows light wear on the side bolster.' },
  {
    en: 'Front right door has a repainted panel after a parking knock.',
    rw: "Urugi rw'imbere ruri iburyo rwasiribwe nyuma yo kugongwa ruhagaze.",
  },
  { en: 'One electric window switch is slow and needs a new contact.' },
]

export function pickKnownIssue(rng: Rng): LocalizedText {
  return { ...rng.pick(KNOWN_ISSUES) }
}

const INSPECTORS = [
  'Gikondo Motor Diagnostics',
  'Kimironko Auto Check Centre',
  'Remera Vehicle Check Station',
  'Nyarugenge Pre-purchase Garage',
] as const

export function pickInspector(rng: Rng): string {
  return rng.pick(INSPECTORS)
}

const INSPECTION_SUMMARIES: readonly LocalizedText[] = [
  {
    en: 'No fault codes found. Brakes, suspension and steering are within tolerance and the engine runs evenly.',
    rw: "Nta makosa ya moteri yagaragaye. Feri, amasoko n'ivolanti biri mu rugero rwiza.",
  },
  {
    en: 'Body shows no signs of structural repair. Oil and coolant levels are correct and there are no leaks.',
  },
  {
    en: 'Compression is even across all cylinders. Tyres are above half tread and the battery tests healthy.',
    rw: 'Umuvuduko wa moteri ungana kuri silenderi zose. Amapine afite ubuso burenga kimwe cya kabiri kandi ibateri irakora neza.',
  },
]

export function pickInspectionSummary(rng: Rng): LocalizedText {
  return { ...rng.pick(INSPECTION_SUMMARIES) }
}
