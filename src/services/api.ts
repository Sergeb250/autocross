import type { z } from 'zod'
import { LATENCY_RANGE } from '@/config/demo'
import type { TKey } from '@/lib/i18n'
import type { ApiErrorBody, ApiErrorCode, ApiMeta, ApiResponse, Paginated } from '@/types'

/**
 * Mock API framework: the error type, the {data, meta} envelope, simulated latency and
 * simulated failures. Every service function runs through `call(name, handler)`.
 *
 * Simulated failures: put a comma-separated list of service names in sessionStorage under
 * 'autocross:fail' (e.g. "cars.search,parts.get", or "*" for every call). Matching calls reject
 * with ApiError('internal'). Remove the key to stop.
 */

/** HTTP status the future API will use for each error code. */
export const API_ERROR_STATUS: Record<ApiErrorCode, number> = {
  bad_request: 400,
  validation_error: 422,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
  internal: 500,
}

/**
 * Error body { code, message, details }. `details` is either the zod issues of a validation
 * error ({ issues: [{ path, message, code }] }) or { reason } with a machine-readable reason,
 * e.g. { reason: 'already_reported' }.
 */
export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly details?: unknown
  readonly status: number

  constructor(code: ApiErrorCode, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = API_ERROR_STATUS[code]
    if (details !== undefined) this.details = details
  }

  toJSON(): ApiErrorBody {
    return {
      code: this.code,
      message: this.message,
      ...(this.details !== undefined ? { details: this.details } : {}),
    }
  }

  /** The machine-readable reason in `details`, when there is one. */
  get reason(): string | undefined {
    const details = this.details
    if (details && typeof details === 'object' && 'reason' in details) {
      const reason = (details as { reason: unknown }).reason
      return typeof reason === 'string' ? reason : undefined
    }
    return undefined
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/** Dictionary key for an error message: t(apiErrorKey(error)). */
export function apiErrorKey(error: unknown): TKey {
  if (!isApiError(error)) return 'errors.generic'
  switch (error.code) {
    case 'not_found':
      return 'errors.notFound'
    case 'forbidden':
      return 'errors.forbidden'
    case 'unauthorized':
      return 'errors.unauthorized'
    case 'validation_error':
    case 'bad_request':
      return 'errors.validation'
    case 'conflict':
      return 'errors.conflict'
    case 'rate_limited':
      return 'errors.rateLimited'
    default:
      return 'errors.loadFailed'
  }
}

export const fail = {
  badRequest: (message: string, details?: unknown) => new ApiError('bad_request', message, details),
  validation: (message: string, details?: unknown) =>
    new ApiError('validation_error', message, details),
  unauthorized: (message = 'Log in to continue.') => new ApiError('unauthorized', message),
  forbidden: (message = 'You do not have access to this.', details?: unknown) =>
    new ApiError('forbidden', message, details),
  notFound: (what = 'Resource') => new ApiError('not_found', `${what} not found.`),
  conflict: (message: string, details?: unknown) => new ApiError('conflict', message, details),
}

/** { data } */
export function ok<T>(data: T): ApiResponse<T> {
  return { data }
}

/** { data, meta } for paginated lists */
export function paged<T>(page: { data: T[]; meta: ApiMeta }): Paginated<T> {
  return { data: page.data, meta: page.meta }
}

/** Parses input with a zod schema; failures become ApiError('validation_error'). */
export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input)
  if (result.success) return result.data
  throw fail.validation('The request is not valid.', {
    issues: result.error.issues.map((issue) => ({
      path: issue.path.map(String).join('.'),
      message: issue.message,
      code: issue.code,
    })),
  })
}

const FAIL_KEY = 'autocross:fail'

/** Is this service call switched to fail (sessionStorage 'autocross:fail')? */
export function shouldFail(name: string): boolean {
  if (typeof sessionStorage === 'undefined') return false
  let raw: string | null
  try {
    raw = sessionStorage.getItem(FAIL_KEY)
  } catch {
    return false
  }
  if (!raw) return false
  const names = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return names.some((entry) => {
    if (entry === '*' || entry === name) return true
    // "cars.*" fails every call of the cars service
    return entry.endsWith('.*') && name.startsWith(entry.slice(0, -1))
  })
}

function latencyMs(): number {
  const [min, max] = LATENCY_RANGE
  if (max <= 0) return 0
  return Math.round(min + Math.random() * Math.max(0, max - min))
}

/** Waits LATENCY_RANGE (150–400 ms; 0 in tests). */
export async function withLatency<T>(fn: () => T | Promise<T>): Promise<T> {
  const ms = latencyMs()
  if (ms > 0) await new Promise((resolve) => setTimeout(resolve, ms))
  return fn()
}

/**
 * Runs one service call: latency, then the simulated-failure switch, then the handler. Errors
 * that are not ApiErrors are wrapped as ApiError('internal').
 */
export async function call<T>(name: string, handler: () => T | Promise<T>): Promise<T> {
  return withLatency(async () => {
    if (shouldFail(name)) {
      throw new ApiError('internal', `Simulated failure for ${name}.`, { reason: 'simulated' })
    }
    try {
      return await handler()
    } catch (error) {
      if (isApiError(error)) throw error
      const message = error instanceof Error ? error.message : String(error)
      throw new ApiError('internal', message)
    }
  })
}

/** Short random id part (not security sensitive). */
export function randomId(length = 10): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let out = ''
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const bytes = crypto.getRandomValues(new Uint8Array(length))
    for (const byte of bytes) out += alphabet[byte % alphabet.length]
    return out
  }
  for (let i = 0; i < length; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)]
  return out
}

/** Support reference such as "REC-4K7Q2M" (no 0/O, 1/I). */
export function supportReference(prefix: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  const bytes =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? crypto.getRandomValues(new Uint8Array(6))
      : Array.from({ length: 6 }, () => Math.floor(Math.random() * 256))
  for (const byte of bytes) out += alphabet[byte % alphabet.length]
  return `${prefix}-${out}`
}
