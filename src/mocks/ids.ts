/**
 * Stable ids shared by the seed modules. Business ids are 'biz-<slug of the name>'; user ids are
 * 'usr-<first>-<last>' (the six demo accounts come from src/config/demo.ts).
 */
import { DEMO_ACCOUNTS } from '@/config/demo'
import type { ID } from '@/types'

/** Short key -> business id. */
export const BIZ = {
  kacyiru: 'biz-kacyiru-auto-studio',
  kimironko: 'biz-kimironko-car-centre',
  kimihurura: 'biz-kimihurura-prestige-motors',
  musanze: 'biz-musanze-highland-motors',
  rubavu: 'biz-rubavu-lakeside-autos',
  gikondo: 'biz-gikondo-brake-and-clutch-centre',
  nyamirambo: 'biz-nyamirambo-auto-spares',
  niboye: 'biz-niboye-filter-and-oil-depot',
  butare: 'biz-butare-tyre-and-battery-centre',
  remera: 'biz-remera-lights-and-auto-electrics',
  muhima: 'biz-muhima-auto-parts-wholesale',
  gatenga: 'biz-gatenga-tyre-and-battery-wholesale',
} as const satisfies Record<string, ID>

export type BizKey = keyof typeof BIZ

/** Short key -> user id. */
export const USR = {
  aline: DEMO_ACCOUNTS.buyer,
  eric: DEMO_ACCOUNTS.individual_seller,
  jeanClaude: DEMO_ACCOUNTS.dealer,
  grace: DEMO_ACCOUNTS.parts_shop,
  patrick: DEMO_ACCOUNTS.moderator,
  diane: DEMO_ACCOUNTS.admin,
  olivier: 'usr-olivier-ndayisaba',
  sandrine: 'usr-sandrine-uwimana',
  emmanuel: 'usr-emmanuel-nsengiyumva',
  josiane: 'usr-josiane-mukashema',
  theogene: 'usr-theogene-habyarimana',
  chantal: 'usr-chantal-mukamurenzi',
  innocent: 'usr-innocent-bizimana',
  beatrice: 'usr-beatrice-uwamahoro',
  samuel: 'usr-samuel-hakizimana',
  marieClaire: 'usr-marie-claire-umutoni',
  alexis: 'usr-alexis-mugisha',
  clarisse: 'usr-clarisse-uwera',
  kevin: 'usr-kevin-mutabazi',
  esperance: 'usr-esperance-nyirahabimana',
  fabrice: 'usr-fabrice-kamanzi',
  pacifique: 'usr-pacifique-habineza',
  yvonne: 'usr-yvonne-mukeshimana',
  jeanPierre: 'usr-jean-pierre-ntirenganya',
} as const satisfies Record<string, ID>

export type UsrKey = keyof typeof USR
