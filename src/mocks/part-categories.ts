/**
 * Spare-parts category tree: exactly 10 top-level categories (the slugs are also the image keys
 * "part-<slug>" in scripts/image-targets.json) with 2 to 5 subcategories each.
 *
 * Ids: top level 'cat-<slug>', subcategories 'cat-<top slug>-<sub slug>'.
 * Kinyarwanda names were drafted for the demo and need a native review.
 */
import type { ID, PartCategory } from '@/types'

export const TOP_CATEGORY_SLUGS = [
  'engine',
  'filters',
  'brakes',
  'suspension-steering',
  'electrical-lighting',
  'cooling',
  'transmission-clutch',
  'body-mirrors',
  'tyres-wheels',
  'batteries',
] as const

export type TopCategorySlug = (typeof TOP_CATEGORY_SLUGS)[number]

interface SubSpec {
  slug: string
  en: string
  rw: string
}

interface TopSpec {
  slug: TopCategorySlug
  icon: string
  en: string
  rw: string
  subs: SubSpec[]
}

const TREE: TopSpec[] = [
  {
    slug: 'engine',
    icon: 'cog',
    en: 'Engine',
    rw: 'Moteri', // TODO(native-review)
    subs: [
      { slug: 'spark-plugs', en: 'Spark plugs and ignition', rw: "Bujiyi n'ibyo gutwika" }, // TODO(native-review)
      { slug: 'timing-kits', en: 'Timing belts and chains', rw: 'Imikandara ya moteri' }, // TODO(native-review)
      { slug: 'gaskets-seals', en: 'Gaskets and seals', rw: "Garasi n'amasigara" }, // TODO(native-review)
      { slug: 'engine-mounts', en: 'Engine mounts', rw: 'Imitsi ya moteri' }, // TODO(native-review)
      { slug: 'belts-pulleys', en: 'Drive belts and pulleys', rw: "Imikandara n'ibizunguruka" }, // TODO(native-review)
    ],
  },
  {
    slug: 'filters',
    icon: 'filter',
    en: 'Filters',
    rw: 'Amafiliti', // TODO(native-review)
    subs: [
      { slug: 'oil-filters', en: 'Oil filters', rw: 'Filiti ya peteroli ya moteri' }, // TODO(native-review)
      { slug: 'air-filters', en: 'Air filters', rw: "Filiti y'umwuka" }, // TODO(native-review)
      { slug: 'fuel-filters', en: 'Fuel filters', rw: 'Filiti ya mazutu na lisansi' }, // TODO(native-review)
      { slug: 'cabin-filters', en: 'Cabin filters', rw: "Filiti y'imbere mu modoka" }, // TODO(native-review)
    ],
  },
  {
    slug: 'brakes',
    icon: 'disc-3',
    en: 'Brakes',
    rw: 'Feri', // TODO(native-review)
    subs: [
      { slug: 'brake-pads', en: 'Brake pads', rw: 'Amapadi ya feri' }, // TODO(native-review)
      { slug: 'brake-discs', en: 'Brake discs', rw: 'Amadisiki ya feri' }, // TODO(native-review)
      { slug: 'brake-calipers', en: 'Brake calipers', rw: 'Amakaliperi ya feri' }, // TODO(native-review)
      {
        slug: 'brake-shoes-drums',
        en: 'Brake shoes and drums',
        rw: "Amasabuniye n'ingoma za feri",
      }, // TODO(native-review)
    ],
  },
  {
    slug: 'suspension-steering',
    icon: 'waves',
    en: 'Suspension and steering',
    rw: "Amasoko n'ivolanti", // TODO(native-review)
    subs: [
      { slug: 'shock-absorbers', en: 'Shock absorbers', rw: 'Amasoko y’imodoka (shock)' }, // TODO(native-review)
      { slug: 'control-arms', en: 'Control arms and bushes', rw: "Amaboko y'amasoko" }, // TODO(native-review)
      { slug: 'tie-rod-ends', en: 'Tie rod ends and racks', rw: "Imitwe y'ivolanti" }, // TODO(native-review)
      { slug: 'wheel-bearings', en: 'Wheel bearings and hubs', rw: "Amapuliye y'ibiziga" }, // TODO(native-review)
      { slug: 'stabiliser-links', en: 'Stabiliser links', rw: "Imitambiko y'amasoko" }, // TODO(native-review)
    ],
  },
  {
    slug: 'electrical-lighting',
    icon: 'zap',
    en: 'Electrical and lighting',
    rw: "Amashanyarazi n'amatara", // TODO(native-review)
    subs: [
      { slug: 'headlamps', en: 'Headlamps', rw: "Amatara y'imbere" }, // TODO(native-review)
      { slug: 'tail-lamps', en: 'Tail lamps', rw: "Amatara y'inyuma" }, // TODO(native-review)
      { slug: 'alternators', en: 'Alternators', rw: 'Alternateri' }, // TODO(native-review)
      { slug: 'starter-motors', en: 'Starter motors', rw: 'Demarere' }, // TODO(native-review)
      { slug: 'sensors', en: 'Sensors and switches', rw: "Ibyuma bipima n'ibyo guhindura" }, // TODO(native-review)
    ],
  },
  {
    slug: 'cooling',
    icon: 'thermometer',
    en: 'Cooling',
    rw: 'Gukonjesha', // TODO(native-review)
    subs: [
      { slug: 'radiators', en: 'Radiators', rw: 'Radiyateri' }, // TODO(native-review)
      { slug: 'water-pumps', en: 'Water pumps', rw: "Pompe y'amazi" }, // TODO(native-review)
      { slug: 'thermostats', en: 'Thermostats', rw: 'Termosita' }, // TODO(native-review)
      { slug: 'radiator-fans', en: 'Radiator fans', rw: 'Ventilateri za radiyateri' }, // TODO(native-review)
    ],
  },
  {
    slug: 'transmission-clutch',
    icon: 'settings-2',
    en: 'Transmission and clutch',
    rw: "Ibyuma bya gearbox n'ikilaci", // TODO(native-review)
    subs: [
      { slug: 'clutch-kits', en: 'Clutch kits', rw: "Ibikoresho by'ikilaci" }, // TODO(native-review)
      { slug: 'clutch-cylinders', en: 'Clutch cylinders', rw: "Silenderi z'ikilaci" }, // TODO(native-review)
      { slug: 'cv-joints', en: 'CV joints and driveshafts', rw: "Imitwe y'imitambiko" }, // TODO(native-review)
      { slug: 'gearbox-mounts', en: 'Gearbox mounts', rw: 'Imitsi ya gearbox' }, // TODO(native-review)
    ],
  },
  {
    slug: 'body-mirrors',
    icon: 'car-front',
    en: 'Body and mirrors',
    rw: "Umubiri w'imodoka n'indorerwamo", // TODO(native-review)
    subs: [
      { slug: 'side-mirrors', en: 'Side mirrors', rw: "Indorerwamo z'ku ruhande" }, // TODO(native-review)
      { slug: 'bumpers', en: 'Bumpers', rw: 'Pare-choc' }, // TODO(native-review)
      { slug: 'grilles', en: 'Grilles', rw: 'Amagirili' }, // TODO(native-review)
      { slug: 'wiper-blades', en: 'Wiper blades', rw: 'Ibihanagura ibirahuri' }, // TODO(native-review)
    ],
  },
  {
    slug: 'tyres-wheels',
    icon: 'circle-dot',
    en: 'Tyres and wheels',
    rw: "Amapine n'ibiziga", // TODO(native-review)
    subs: [
      { slug: 'tyres', en: 'Tyres', rw: 'Amapine' }, // TODO(native-review)
      { slug: 'alloy-wheels', en: 'Alloy wheels', rw: "Ibiziga by'alumini" }, // TODO(native-review)
      { slug: 'wheel-nuts-studs', en: 'Wheel nuts and studs', rw: "Imisumari y'ibiziga" }, // TODO(native-review)
    ],
  },
  {
    slug: 'batteries',
    icon: 'battery-charging',
    en: 'Batteries',
    rw: 'Amabateri', // TODO(native-review)
    subs: [
      { slug: 'car-batteries', en: 'Car batteries', rw: "Amabateri y'imodoka" }, // TODO(native-review)
      { slug: 'battery-terminals', en: 'Terminals and cables', rw: "Ibihuza ry'ibateri n'insinga" }, // TODO(native-review)
      { slug: 'battery-chargers', en: 'Battery chargers', rw: 'Ibyo kwishyuza amabateri' }, // TODO(native-review)
    ],
  },
]

export function topCategoryId(slug: TopCategorySlug): ID {
  return `cat-${slug}`
}

export function subCategoryId(top: TopCategorySlug, sub: string): ID {
  return `cat-${top}-${sub}`
}

export function buildPartCategories(): PartCategory[] {
  const rows: PartCategory[] = []
  for (const top of TREE) {
    rows.push({
      id: topCategoryId(top.slug),
      parentId: null,
      slug: top.slug,
      name: { en: top.en, rw: top.rw },
      icon: top.icon,
    })
    for (const sub of top.subs) {
      rows.push({
        id: subCategoryId(top.slug, sub.slug),
        parentId: topCategoryId(top.slug),
        slug: sub.slug,
        name: { en: sub.en, rw: sub.rw },
      })
    }
  }
  return rows
}
