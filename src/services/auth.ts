import { z } from 'zod'
import { DEMO_ACCOUNTS, DEMO_OTP } from '@/config/demo'
import { nowIso } from '@/lib/clock'
import { formatPhone, normalizeRwandaPhone } from '@/lib/contact'
import { useAppStore } from '@/store/app-store'
import type { ApiResponse, ID, Locale, Role, User } from '@/types'
import { call, fail, ok, parseInput, randomId, supportReference } from './api'
import { dbIndex, getDb, write, type Db } from './db'
import { sessionInfoOf } from './me'
import { auditEntry } from './records'
import {
  emailSchema,
  loginEmailSchema,
  otpVerifySchema,
  recoverSchema,
  registerSchema,
  roleSchema,
  rwandaPhoneSchema,
  otpCodeSchema,
} from './schemas'
import type {
  AuthResult,
  OtpChallenge,
  RecoveryRequest,
  TermsAcceptanceResult,
} from './seller-types'
import { getActor, requireRole, getSession, setSession } from './session'
import type { SessionInfo } from './types'

/**
 * Sign-in for the demo (BRIEF §9 first-run gate, /login, /register, /recover, "View as").
 * There is no real authentication: the session (role + user id) lives in the app store and every
 * service reads it through session.getActor(). Phone sign-in accepts the demo code DEMO_OTP
 * (246810) for every number; e-mail sign-in accepts any password of 8 or more characters for an
 * existing account. A session change refetches every query (app/query-client.ts).
 */

/** Simulated validity of a one-time code. */
export const OTP_TTL_SEC = 300
/** "Resend code" waits this long. */
export const OTP_RESEND_SEC = 30
/** Demo password rule: any password this long signs in an existing e-mail account. */
export const MIN_PASSWORD_LENGTH = 8

function signIn(user: User, role: Role = user.role): void {
  setSession({ role, userId: user.id })
}

function assertActive(user: User): void {
  if (user.status === 'suspended') {
    throw fail.forbidden('This account is suspended.', { reason: 'suspended' })
  }
}

function checkCode(code: string): void {
  if (code !== DEMO_OTP) {
    throw fail.validation('The code is not correct.', {
      reason: 'invalid_code',
      issues: [{ path: 'code', message: 'The code is not correct.', code: 'custom' }],
    })
  }
}

function userByPhone(db: Db, phone: string): User | undefined {
  return db.users.find((u) => u.phone === phone)
}

function userByEmail(db: Db, email: string): User | undefined {
  const wanted = email.toLowerCase()
  return db.users.find((u) => u.email?.toLowerCase() === wanted)
}

/** Gasabo (Kigali) when the person has not chosen a district. */
function defaultLocationId(db: Db): ID {
  const gasabo = db.locations.find((l) => l.districtSlug === 'gasabo' && !l.sector)
  return gasabo?.id ?? db.locations[0]?.id ?? 'loc-gasabo'
}

function newBuyer(
  db: Db,
  input: {
    name: string
    phone?: string
    email?: string
    preferredLanguage: Locale
    locationId?: ID
  },
): User {
  if (input.locationId && !dbIndex(db).locationById.has(input.locationId)) {
    throw fail.validation('Unknown location.', { reason: 'unknown_location' })
  }
  return {
    id: `usr-${randomId(12)}`,
    name: input.name,
    phone: input.phone ?? '',
    ...(input.email ? { email: input.email } : {}),
    role: 'buyer',
    preferredLanguage: input.preferredLanguage,
    locationId: input.locationId ?? defaultLocationId(db),
    createdAt: nowIso(),
    status: 'active',
    signInMethod: input.phone ? 'phone_otp' : 'email_password',
    recoveryMethod: input.phone ? 'phone' : 'email',
  }
}

/** Keep the buyer's existing identity, favorites and history when they opt in to selling. */
export function enableSelling(contact?: {
  phone: string
  code: string
}): Promise<ApiResponse<SessionInfo>> {
  return call('auth.enableSelling', async () => {
    const db = await getDb()
    const { user } = requireRole(getActor(db), ['buyer'])
    if (user.role !== 'buyer' && user.role !== 'individual_seller')
      throw fail.forbidden('Invalid account role.')
    let phone = user.phone
    if (!phone) {
      const verified = parseInput(otpVerifySchema, contact)
      checkCode(verified.code)
      if (userByPhone(db, verified.phone))
        throw fail.conflict('An account already uses this phone number.', { reason: 'phone_taken' })
      phone = verified.phone
    }
    const seller: User = {
      ...user,
      phone,
      role: 'individual_seller',
      publicChannels: user.publicChannels ?? ['call'],
    }
    if (user.role === 'buyer')
      write((w) => {
        w.upsert('users', seller)
        w.appendAudit(
          auditEntry({
            actorUserId: user.id,
            targetType: 'user',
            targetId: user.id,
            action: 'user.role_changed',
            meta: { from: 'buyer', to: seller.role },
            at: nowIso(),
          }),
        )
      })
    signIn(seller)
    return ok(sessionInfoOf(await getDb()))
  })
}

const demoRoleSchema = roleSchema

/**
 * POST /api/v1/auth/demo — signs in as the demo account of a role (DEMO_ACCOUNTS); 'visitor'
 * signs out. Used by the login sheet ("Buyer", or "Individual seller" for Sell).
 */
export function loginDemo(role: Role): Promise<ApiResponse<SessionInfo>> {
  return call('auth.loginDemo', async () => {
    const value = parseInput(demoRoleSchema, role)
    if (value === 'visitor') {
      setSession({ role: 'visitor', userId: null })
      return ok(sessionInfoOf(await getDb()))
    }
    const db = await getDb()
    const user = dbIndex(db).userById.get(DEMO_ACCOUNTS[value])
    if (!user) throw fail.notFound('Demo account')
    assertActive(user)
    if (user.role !== value && !(value === 'buyer' && user.role === 'individual_seller'))
      throw fail.forbidden('This demo account no longer has that role.')
    signIn(user, value)
    return ok(sessionInfoOf(await getDb()))
  })
}

/**
 * POST /api/v1/auth/view-as — the account menu's "View as": same as loginDemo, and recorded in
 * the audit log ('role.viewed_as') when switching to a signed-in role.
 */
export function viewAs(role: Role): Promise<ApiResponse<SessionInfo>> {
  return call('auth.viewAs', async () => {
    const value = parseInput(demoRoleSchema, role)
    const before = getSession()
    if (value === 'visitor') {
      setSession({ role: 'visitor', userId: null })
      return ok(sessionInfoOf(await getDb()))
    }
    const db = await getDb()
    const user = dbIndex(db).userById.get(DEMO_ACCOUNTS[value])
    if (!user) throw fail.notFound('Demo account')
    assertActive(user)
    if (user.role !== value && !(value === 'buyer' && user.role === 'individual_seller'))
      throw fail.forbidden('This demo account no longer has that role.')
    signIn(user, value)
    write((w) =>
      w.appendAudit(
        auditEntry({
          actorUserId: before.userId ?? user.id,
          action: 'role.viewed_as',
          targetType: 'user',
          targetId: user.id,
          meta: { role: value, from: before.role },
        }),
      ),
    )
    return ok(sessionInfoOf(await getDb()))
  })
}

/**
 * POST /api/v1/auth/otp — sends a one-time code to a Rwandan mobile number (simulated). The demo
 * code is returned so the UI can show it under the field. Validation error (issue on `phone`)
 * for anything that is not a Rwandan mobile number.
 */
export function requestOtp(phone: string): Promise<ApiResponse<OtpChallenge>> {
  return call('auth.requestOtp', async () => {
    const e164 = parseInput(rwandaPhoneSchema, phone)
    return ok({
      phone: e164,
      expiresInSec: OTP_TTL_SEC,
      resendAfterSec: OTP_RESEND_SEC,
      demoCode: DEMO_OTP,
    })
  })
}

export interface VerifyOtpInput {
  phone: string
  code: string
  /** display name for a new account (defaults to the formatted phone number) */
  name?: string
  preferredLanguage?: Locale
}

/**
 * POST /api/v1/auth/otp/verify — signs in the account with this phone, or creates a buyer
 * account for an unknown phone (`created: true`; the UI can then ask for a display name with
 * me.updateProfile). Validation { reason: 'invalid_code' } for a wrong code; forbidden
 * { reason: 'suspended' } for a suspended account.
 */
export function verifyOtp(input: VerifyOtpInput): Promise<ApiResponse<AuthResult>> {
  return call('auth.verifyOtp', async () => {
    const value = parseInput(otpVerifySchema, input)
    checkCode(value.code)
    const db = await getDb()
    const existing = userByPhone(db, value.phone)
    if (existing) {
      assertActive(existing)
      signIn(existing)
      return ok({ ...sessionInfoOf(await getDb()), created: false })
    }
    const user = newBuyer(db, {
      name: value.name ?? formatPhone(value.phone),
      phone: value.phone,
      preferredLanguage: value.preferredLanguage ?? useAppStore.getState().locale,
    })
    write((w) => w.upsert('users', user))
    signIn(user)
    return ok({ ...sessionInfoOf(await getDb()), created: true })
  })
}

const termsSchema = z.object({ phone: rwandaPhoneSchema, code: otpCodeSchema })

/**
 * POST /api/v1/auth/terms — the first-run gate: checks the code and records the phone, the
 * current terms version and the time in the app store. Does NOT sign in (browsing needs nothing
 * else).
 */
export function acceptTerms(input: {
  phone: string
  code: string
}): Promise<ApiResponse<TermsAcceptanceResult>> {
  return call('auth.acceptTerms', async () => {
    const value = parseInput(termsSchema, input)
    checkCode(value.code)
    const db = await getDb()
    const acceptance: TermsAcceptanceResult = {
      phone: value.phone,
      version: db.settings.termsVersion,
      acceptedAt: nowIso(),
    }
    useAppStore.getState().acceptTerms(acceptance)
    return ok(acceptance)
  })
}

/**
 * POST /api/v1/auth/login — e-mail and password. Demo rule: an existing account's e-mail with any
 * password of 8+ characters. Unauthorized (same message either way) otherwise.
 */
export function loginWithEmail(input: {
  email: string
  password: string
}): Promise<ApiResponse<AuthResult>> {
  return call('auth.loginWithEmail', async () => {
    const value = parseInput(loginEmailSchema, input)
    const db = await getDb()
    const user = userByEmail(db, value.email)
    if (!user || value.password.length < MIN_PASSWORD_LENGTH) {
      throw fail.unauthorized('The e-mail or password is not correct.')
    }
    assertActive(user)
    signIn(user)
    return ok({ ...sessionInfoOf(await getDb()), created: false })
  })
}

export interface RegisterInput {
  name: string
  phone?: string | null
  email?: string | null
  preferredLanguage: Locale
  /** consent to the Terms and the Privacy notice; must be true */
  consent: true
  locationId?: ID
}

/**
 * POST /api/v1/auth/register — creates a buyer account (phone and/or e-mail) and signs in.
 * Conflict { reason: 'phone_taken' | 'email_taken' } when the phone or e-mail has an account.
 */
export function register(input: RegisterInput): Promise<ApiResponse<AuthResult>> {
  return call('auth.register', async () => {
    const value = parseInput(registerSchema, input)
    const phone = value.phone || undefined
    const email = value.email || undefined
    const db = await getDb()
    if (phone && userByPhone(db, phone)) {
      throw fail.conflict('An account already uses this phone number.', { reason: 'phone_taken' })
    }
    if (email && userByEmail(db, email)) {
      throw fail.conflict('An account already uses this e-mail.', { reason: 'email_taken' })
    }
    const user = newBuyer(db, {
      name: value.name,
      ...(phone ? { phone } : {}),
      ...(email ? { email } : {}),
      preferredLanguage: value.preferredLanguage,
      ...(value.locationId ? { locationId: value.locationId } : {}),
    })
    write((w) => w.upsert('users', user))
    signIn(user)
    return ok({ ...sessionInfoOf(await getDb()), created: true })
  })
}

/**
 * POST /api/v1/auth/recover — account recovery by phone or e-mail. Always answers with a support
 * reference ("REC-…") so it never reveals whether an account exists. Validation
 * { reason: 'invalid_contact' } when the text is neither a Rwandan mobile number nor an e-mail.
 */
export function recover(input: { phoneOrEmail: string }): Promise<ApiResponse<RecoveryRequest>> {
  return call('auth.recover', async () => {
    const { phoneOrEmail } = parseInput(recoverSchema, input)
    let channel: RecoveryRequest['channel']
    if (phoneOrEmail.includes('@')) {
      if (!emailSchema.safeParse(phoneOrEmail).success) {
        throw fail.validation('Enter a phone number or an e-mail address.', {
          reason: 'invalid_contact',
        })
      }
      channel = 'email'
    } else {
      if (!normalizeRwandaPhone(phoneOrEmail)) {
        throw fail.validation('Enter a phone number or an e-mail address.', {
          reason: 'invalid_contact',
        })
      }
      channel = 'phone'
    }
    return ok({ reference: supportReference('REC'), channel })
  })
}

/** POST /api/v1/auth/logout — back to visitor. */
export function logout(): Promise<ApiResponse<SessionInfo>> {
  return call('auth.logout', async () => {
    setSession({ role: 'visitor', userId: null })
    return ok(sessionInfoOf(await getDb()))
  })
}

/**
 * POST /api/v1/demo/reset — "Reset demo": clears the data overlay, localization edits and the
 * session (store.resetDemo) and every uploaded photo in IndexedDB. With `{ full: true }` the
 * language and the first-run terms acceptance are cleared too. The query hook also clears the
 * query cache.
 */
export function resetDemo(options: { full?: boolean } = {}): Promise<ApiResponse<{ reset: true }>> {
  return call('auth.resetDemo', async () => {
    useAppStore.getState().resetDemo({ full: Boolean(options.full) })
    try {
      const { clearPhotoStore } = await import('@/store/photo-store')
      await clearPhotoStore()
    } catch {
      // IndexedDB unavailable (private mode): the overlay is reset anyway
    }
    return ok({ reset: true as const })
  })
}
