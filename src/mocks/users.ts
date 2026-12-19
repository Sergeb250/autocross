/**
 * 25 users covering every role. The seven DEMO_ACCOUNTS ids come from src/config/demo.ts.
 * Phones are fictional (+250 78/79/72/73 and 7 digits) and unique across users and businesses.
 */
import { DEMO_ACCOUNTS } from '@/config/demo'
import type { ID, Locale, Role, SignInMethod, User, Verification } from '@/types'
import { kigaliIso, phoneNumber } from './helpers'
import { districtLocationId, sectorLocationId } from './locations'

interface UserRow {
  id: ID
  name: string
  role: Role
  lang: Locale
  /** [district, sector?] */
  where: [string, string?]
  createdAt: string
  email?: boolean
  signIn?: SignInMethod
  /** identity verification for individual sellers */
  identity?: 'verified' | 'unverified'
  identityCheckedAt?: string
  /** phone sequence number (unique) */
  n: number
}

const ROWS: UserRow[] = [
  // the seven demo accounts
  {
    id: DEMO_ACCOUNTS.buyer,
    name: 'Aline Uwase',
    role: 'buyer',
    lang: 'en',
    where: ['Gasabo', 'Remera'],
    createdAt: '2026-02-09',
    email: true,
    n: 1,
  },
  {
    id: DEMO_ACCOUNTS.individual_seller,
    name: 'Eric Niyonzima',
    role: 'individual_seller',
    lang: 'rw',
    where: ['Gasabo', 'Kimironko'],
    createdAt: '2026-03-21',
    identity: 'verified',
    identityCheckedAt: '2026-10-22',
    n: 2,
  },
  {
    id: DEMO_ACCOUNTS.dealer,
    name: 'Jean Claude Habimana',
    role: 'dealer',
    lang: 'en',
    where: ['Gasabo', 'Kacyiru'],
    createdAt: '2025-06-03',
    email: true,
    signIn: 'email_password',
    n: 3,
  },
  {
    id: DEMO_ACCOUNTS.parts_shop,
    name: 'Grace Ingabire',
    role: 'parts_shop',
    lang: 'en',
    where: ['Kicukiro', 'Gikondo'],
    createdAt: '2025-07-15',
    email: true,
    n: 4,
  },
  {
    id: DEMO_ACCOUNTS.moderator,
    name: 'Patrick Nshimiyimana',
    role: 'moderator',
    lang: 'en',
    where: ['Nyarugenge', 'Nyarugenge'],
    createdAt: '2025-04-28',
    email: true,
    signIn: 'email_password',
    n: 5,
  },
  {
    id: DEMO_ACCOUNTS.admin,
    name: 'Diane Mukamana',
    role: 'admin',
    lang: 'en',
    where: ['Gasabo', 'Kimihurura'],
    createdAt: '2025-04-02',
    email: true,
    signIn: 'email_password',
    n: 6,
  },
  {
    id: DEMO_ACCOUNTS.owner,
    name: 'Samira Kayitesi',
    role: 'owner',
    lang: 'en',
    where: ['Gasabo', 'Kacyiru'],
    createdAt: '2025-03-01',
    email: true,
    n: 25,
  },
  // dealer owners
  {
    id: 'usr-olivier-ndayisaba',
    name: 'Olivier Ndayisaba',
    role: 'dealer',
    lang: 'en',
    where: ['Gasabo', 'Kimironko'],
    createdAt: '2025-08-11',
    email: true,
    n: 7,
  },
  {
    id: 'usr-sandrine-uwimana',
    name: 'Sandrine Uwimana',
    role: 'dealer',
    lang: 'en',
    where: ['Gasabo', 'Kimihurura'],
    createdAt: '2025-05-19',
    email: true,
    signIn: 'email_password',
    n: 8,
  },
  {
    id: 'usr-emmanuel-nsengiyumva',
    name: 'Emmanuel Nsengiyumva',
    role: 'dealer',
    lang: 'rw',
    where: ['Musanze', 'Muhoza'],
    createdAt: '2025-09-24',
    n: 9,
  },
  {
    id: 'usr-josiane-mukashema',
    name: 'Josiane Mukashema',
    role: 'dealer',
    lang: 'rw',
    where: ['Rubavu', 'Gisenyi'],
    createdAt: '2026-01-13',
    n: 10,
  },
  // parts shop and wholesaler owners
  {
    id: 'usr-theogene-habyarimana',
    name: 'Theogene Habyarimana',
    role: 'parts_shop',
    lang: 'rw',
    where: ['Nyarugenge', 'Nyamirambo'],
    createdAt: '2025-06-27',
    n: 11,
  },
  {
    id: 'usr-chantal-mukamurenzi',
    name: 'Chantal Mukamurenzi',
    role: 'parts_shop',
    lang: 'en',
    where: ['Kicukiro', 'Niboye'],
    createdAt: '2025-10-08',
    email: true,
    n: 12,
  },
  {
    id: 'usr-innocent-bizimana',
    name: 'Innocent Bizimana',
    role: 'parts_shop',
    lang: 'rw',
    where: ['Huye', 'Ngoma'],
    createdAt: '2026-02-02',
    n: 13,
  },
  {
    id: 'usr-beatrice-uwamahoro',
    name: 'Beatrice Uwamahoro',
    role: 'parts_shop',
    lang: 'en',
    where: ['Gasabo', 'Remera'],
    createdAt: '2026-04-17',
    email: true,
    n: 14,
  },
  {
    id: 'usr-samuel-hakizimana',
    name: 'Samuel Hakizimana',
    role: 'parts_shop',
    lang: 'en',
    where: ['Nyarugenge', 'Muhima'],
    createdAt: '2025-07-30',
    email: true,
    signIn: 'email_password',
    n: 15,
  },
  {
    id: 'usr-marie-claire-umutoni',
    name: 'Marie Claire Umutoni',
    role: 'parts_shop',
    lang: 'rw',
    where: ['Kicukiro', 'Gatenga'],
    createdAt: '2026-05-06',
    n: 16,
  },
  // staff
  {
    id: 'usr-alexis-mugisha',
    name: 'Alexis Mugisha',
    role: 'dealer',
    lang: 'en',
    where: ['Gasabo', 'Kacyiru'],
    createdAt: '2025-11-12',
    n: 17,
  },
  {
    id: 'usr-clarisse-uwera',
    name: 'Clarisse Uwera',
    role: 'dealer',
    lang: 'rw',
    where: ['Gasabo', 'Kimironko'],
    createdAt: '2026-01-29',
    n: 18,
  },
  {
    id: 'usr-kevin-mutabazi',
    name: 'Kevin Mutabazi',
    role: 'parts_shop',
    lang: 'en',
    where: ['Kicukiro', 'Gikondo'],
    createdAt: '2025-12-04',
    n: 19,
  },
  // individual sellers
  {
    id: 'usr-esperance-nyirahabimana',
    name: 'Esperance Nyirahabimana',
    role: 'individual_seller',
    lang: 'rw',
    where: ['Gasabo', 'Kinyinya'],
    createdAt: '2026-01-08',
    identity: 'verified',
    identityCheckedAt: '2026-10-09',
    n: 20,
  },
  {
    id: 'usr-fabrice-kamanzi',
    name: 'Fabrice Kamanzi',
    role: 'individual_seller',
    lang: 'en',
    where: ['Nyarugenge', 'Nyamirambo'],
    createdAt: '2026-11-18',
    email: true,
    identity: 'unverified',
    n: 21,
  },
  {
    id: 'usr-pacifique-habineza',
    name: 'Pacifique Habineza',
    role: 'individual_seller',
    lang: 'rw',
    where: ['Huye', 'Ngoma'],
    createdAt: '2026-03-03',
    identity: 'verified',
    identityCheckedAt: '2026-10-30',
    n: 22,
  },
  {
    id: 'usr-yvonne-mukeshimana',
    name: 'Yvonne Mukeshimana',
    role: 'individual_seller',
    lang: 'rw',
    where: ['Rwamagana', 'Kigabiro'],
    createdAt: '2026-04-25',
    identity: 'verified',
    identityCheckedAt: '2026-11-05',
    n: 23,
  },
  // buyer
  {
    id: 'usr-jean-pierre-ntirenganya',
    name: 'Jean Pierre Ntirenganya',
    role: 'buyer',
    lang: 'en',
    where: ['Kicukiro', 'Kagarama'],
    createdAt: '2026-06-14',
    email: true,
    n: 24,
  },
]

function emailOf(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .trim()
    .split(/\s+/)
    .join('.')
  return `${slug}@example.com`
}

export function buildUsers(): User[] {
  return ROWS.map((row): User => {
    const [district, sector] = row.where
    const phone = phoneNumber(row.n)
    const hasEmail = Boolean(row.email)
    const user: User = {
      id: row.id,
      name: row.name,
      phone,
      role: row.role,
      preferredLanguage: row.lang,
      locationId: sector ? sectorLocationId(district, sector) : districtLocationId(district),
      createdAt: kigaliIso(row.createdAt, '10:15'),
      status: 'active',
      signInMethod: row.signIn ?? 'phone_otp',
      recoveryMethod: hasEmail && row.signIn === 'email_password' ? 'email' : 'phone',
    }
    if (hasEmail) user.email = emailOf(row.name)
    if (row.role === 'individual_seller') {
      const verification: Verification =
        row.identity === 'verified' && row.identityCheckedAt
          ? {
              status: 'verified',
              scope: { kind: 'identity', checkedAt: kigaliIso(row.identityCheckedAt, '11:30') },
              verifiedAt: kigaliIso(row.identityCheckedAt, '11:30'),
            }
          : { status: 'unverified' }
      user.verification = verification
      user.publicChannels = row.id === 'usr-fabrice-kamanzi' ? ['whatsapp'] : ['call', 'whatsapp']
      user.whatsapp = phone
    }
    return user
  })
}
