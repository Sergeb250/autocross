/**
 * Polite HTTP for the image pipeline: one request at a time, a minimum gap between requests and
 * retries with exponential backoff for the failures this network produces (connection resets,
 * timeouts, truncated bodies, 429 and 5xx responses).
 *
 * The User-Agent describes the client without any personal data, as the Wikimedia API etiquette
 * asks.
 */
export const USER_AGENT =
  'AutocrossDemoImagePipeline/1.0 (frontend demo build; Wikimedia Commons API etiquette)'

const RETRYABLE_STATUS = new Set([408, 425, 429])
const MAX_BACKOFF_MS = 30_000

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export class HttpError extends Error {
  constructor(status, url, retryAfterMs) {
    super(`HTTP ${status} from ${new URL(url).host}`)
    this.name = 'HttpError'
    this.status = status
    this.retryable = RETRYABLE_STATUS.has(status) || status >= 500
    this.retryAfterMs = retryAfterMs
  }
}

/** A failure worth retrying that is not a network or HTTP error, for example a truncated body. */
export class TransientError extends Error {
  constructor(message, retryAfterMs) {
    super(message)
    this.name = 'TransientError'
    this.retryAfterMs = retryAfterMs
  }
}

/** A failure that retrying cannot fix, for example an API error about the request itself. */
export class FatalError extends Error {
  constructor(message) {
    super(message)
    this.name = 'FatalError'
  }
}

function isRetryable(error) {
  if (error instanceof HttpError) return error.retryable
  // network errors (ECONNRESET, ETIMEDOUT, socket closed mid-body), timeouts, malformed bodies
  return !(error instanceof FatalError)
}

/** Retry-After in milliseconds, from seconds or an HTTP date; capped at two minutes. */
export function retryAfterMs(response) {
  const value = response.headers.get('retry-after')
  if (!value) return undefined
  const ms = /^\d+$/.test(value.trim()) ? Number(value) * 1000 : Date.parse(value) - Date.now()
  return Number.isFinite(ms) ? Math.min(Math.max(ms, 0), 120_000) : undefined
}

/** A short reason for the retry log: ECONNRESET, timeout, HTTP 503, SyntaxError. */
export function describeError(error) {
  const code = error.cause?.code ?? error.code
  if (typeof code === 'string' && code) return code
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return 'timeout'
  if (error instanceof HttpError) return `HTTP ${error.status}`
  if (error instanceof TransientError) return error.message
  return error.name === 'Error' || error.name === 'TypeError' ? error.message : error.name
}

/**
 * @param {{ gapMs?: number, retries?: number, timeoutMs?: number, log?: (line: string) => void }} options
 */
export function createClient({ gapMs = 600, retries = 6, timeoutMs = 60_000, log } = {}) {
  let lastEnd = 0
  const stats = { requests: 0, retries: 0 }

  /**
   * Fetches `url` and hands the response to `read`, which returns the body or throws. The whole
   * exchange, body included, is retried, because connections also drop halfway through a body.
   */
  async function request(url, read, { timeout = timeoutMs } = {}) {
    for (let attempt = 0; ; attempt++) {
      const wait = lastEnd + gapMs - Date.now()
      if (wait > 0) await sleep(wait)
      stats.requests++
      try {
        const response = await fetch(url, {
          headers: { 'User-Agent': USER_AGENT, 'Api-User-Agent': USER_AGENT },
          signal: AbortSignal.timeout(timeout),
        })
        if (!response.ok) {
          await response.body?.cancel().catch(() => {})
          throw new HttpError(response.status, url, retryAfterMs(response))
        }
        const body = await read(response)
        lastEnd = Date.now()
        return body
      } catch (error) {
        lastEnd = Date.now()
        if (attempt >= retries || !isRetryable(error)) throw error
        const backoff = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** attempt) * (1 + Math.random() * 0.25)
        const delay = Math.round(Math.max(backoff, error.retryAfterMs ?? 0))
        stats.retries++
        log?.(
          `    retry ${attempt + 1}/${retries} in ${(delay / 1000).toFixed(1)}s ` +
            `(${describeError(error)}, ${new URL(url).host})`,
        )
        await sleep(delay)
      }
    }
  }

  return { request, stats }
}

/** Reads a whole body; one shorter than its Content-Length throws a TransientError (retried). */
export async function readComplete(response) {
  const data = Buffer.from(await response.arrayBuffer())
  const expected = Number(response.headers.get('content-length'))
  if (expected && !response.headers.get('content-encoding') && data.length !== expected) {
    throw new TransientError(`truncated body (${data.length} of ${expected} bytes)`)
  }
  return data
}
