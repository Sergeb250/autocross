import { z } from 'zod'
import type { TKey } from '@/lib/i18n'
import type { ApiResponse, Media, MediaKind } from '@/types'
import { call, fail, ok, parseInput, randomId } from './api'
import { getDb } from './db'
import { getActor, requireUser } from './session'

/**
 * Photo uploads for the sell wizard (BRIEF §5 "Uploads"): jpg, png, webp and avif only, 8 MB
 * maximum each. Uploads are resized in the browser to at most 1600 px on the long side, encoded
 * as WebP, and stored as Blobs in IndexedDB (store/photo-store, loaded on demand). The returned
 * Media points at the Blob with the url "idb:<key>"; render any Media through useMediaSrc()
 * (services/queries/media.ts), which turns idb urls into object URLs.
 */

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const
/** for <input type="file" accept> */
export const ACCEPT_ATTRIBUTE = '.jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif'
export const MAX_FILE_BYTES = 8 * 1024 * 1024
export const MAX_IMAGE_EDGE = 1600
export const WEBP_QUALITY = 0.82
/** BRIEF §5: 4–20 photos per car (checked by the sell services at submission). */
export const CAR_PHOTOS_MIN = 4
export const CAR_PHOTOS_MAX = 20

export const IDB_PREFIX = 'idb:'

export type MediaFileErrorCode = 'file_type' | 'file_size'

export interface MediaFileError {
  fileName: string
  code: MediaFileErrorCode
  /** t(error.messageKey): "Use JPG, PNG, WebP or AVIF" / "Each photo must be 8 MB or smaller" */
  messageKey: TKey
}

export interface FileCheck {
  accepted: File[]
  errors: MediaFileError[]
}

const EXTENSIONS = /\.(jpe?g|png|webp|avif)$/i

function typeAllowed(file: File): boolean {
  if (file.type) return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)
  // some browsers leave `type` empty for AVIF: fall back to the extension
  return EXTENSIONS.test(file.name)
}

/** Splits files into accepted ones and inline errors (type first, then size). Pure and synchronous. */
export function validateFiles(files: Iterable<File> | ArrayLike<File>): FileCheck {
  const accepted: File[] = []
  const errors: MediaFileError[] = []
  for (const file of Array.from(files)) {
    if (!typeAllowed(file)) {
      errors.push({ fileName: file.name, code: 'file_type', messageKey: 'validation.fileType' })
    } else if (file.size > MAX_FILE_BYTES) {
      errors.push({ fileName: file.name, code: 'file_size', messageKey: 'validation.fileSize' })
    } else {
      accepted.push(file)
    }
  }
  return { accepted, errors }
}

export function isIdbUrl(url: string): boolean {
  return url.startsWith(IDB_PREFIX)
}

export function idbKeyOf(url: string): string | null {
  return isIdbUrl(url) ? url.slice(IDB_PREFIX.length) : null
}

/** Long edge scaled down to `max`, never up. */
export function fitWithin(width: number, height: number, max = MAX_IMAGE_EDGE): { width: number; height: number } {
  const longest = Math.max(width, height)
  if (longest <= max || longest <= 0) return { width, height }
  const scale = max / longest
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

interface Encoded {
  blob: Blob
  width: number
  height: number
}

async function canvasToWebp(bitmap: ImageBitmap, width: number, height: number): Promise<Blob | null> {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height)
    const context = canvas.getContext('2d')
    if (!context) return null
    context.drawImage(bitmap, 0, 0, width, height)
    return canvas.convertToBlob({ type: 'image/webp', quality: WEBP_QUALITY })
  }
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null
  context.drawImage(bitmap, 0, 0, width, height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY))
}

/**
 * Resizes to MAX_IMAGE_EDGE and encodes WebP. Where the browser cannot decode or encode (no
 * createImageBitmap, or a WebP encoder that falls back to PNG), the original file is kept.
 */
async function encode(file: File): Promise<Encoded> {
  if (typeof createImageBitmap !== 'function') return { blob: file, width: 0, height: 0 }
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw fail.validation('This photo could not be read.', { reason: 'file_unreadable', fileName: file.name })
  }
  try {
    const size = fitWithin(bitmap.width, bitmap.height)
    const blob = await canvasToWebp(bitmap, size.width, size.height)
    if (!blob || blob.type !== 'image/webp') return { blob: file, width: bitmap.width, height: bitmap.height }
    return { blob, ...size }
  } finally {
    bitmap.close()
  }
}

const uploadSchema = z.object({
  kind: z
    .enum(['exterior', 'interior', 'engine', 'odometer', 'cutout', 'spin', 'part_number', 'packaging'])
    .optional(),
  alt: z.string().max(200).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

/**
 * POST /api/v1/media — signed-in users only. Validates the file (validation_error with
 * details { reason: 'file_type' | 'file_size' | 'file_unreadable' }), resizes it, stores the Blob
 * in IndexedDB and returns the Media record (url "idb:<key>", kind 'exterior' by default).
 */
export function upload(
  file: File,
  options: { kind?: MediaKind; alt?: string; sortOrder?: number } = {},
): Promise<ApiResponse<Media>> {
  return call('media.upload', async () => {
    const input = parseInput(uploadSchema, options)
    requireUser(getActor(await getDb()))
    const check = validateFiles([file])
    const error = check.errors[0]
    if (error) {
      throw fail.validation(error.code === 'file_type' ? 'Unsupported photo type.' : 'Photo is too large.', {
        reason: error.code,
        fileName: file.name,
      })
    }
    const encoded = await encode(file)
    const key = `ph-${randomId(14)}`
    const { putPhoto } = await import('@/store/photo-store')
    await putPhoto(key, encoded.blob)
    return ok({
      id: `med-${randomId()}`,
      url: `${IDB_PREFIX}${key}`,
      kind: input.kind ?? 'exterior',
      alt: input.alt ?? '',
      sortOrder: input.sortOrder ?? 0,
      width: encoded.width,
      height: encoded.height,
    })
  })
}

/** DELETE /api/v1/media?url= — removes an uploaded photo (seed photos are left alone). */
export function remove(url: string): Promise<ApiResponse<{ removed: boolean }>> {
  return call('media.remove', async () => {
    const value = parseInput(z.string().min(1).max(500), url)
    requireUser(getActor(await getDb()))
    const key = idbKeyOf(value)
    if (!key) return ok({ removed: false })
    const { deletePhoto } = await import('@/store/photo-store')
    await deletePhoto(key)
    revokeObjectUrl(key)
    return ok({ removed: true })
  })
}

// ---------------------------------------------------------------------------------------------
// object URLs for idb photos (reference-counted; revoked when the last user lets go)

interface UrlEntry {
  refs: number
  promise: Promise<string | null>
  url: string | null
}

const objectUrls = new Map<string, UrlEntry>()

function createObjectUrl(key: string): Promise<string | null> {
  return import('@/store/photo-store')
    .then(({ getPhoto }) => getPhoto(key))
    .then((blob) => (blob && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : null))
    .catch(() => null)
}

/** Resolves an idb key to an object URL and holds it until releaseObjectUrl(). */
export function acquireObjectUrl(key: string): Promise<string | null> {
  const existing = objectUrls.get(key)
  if (existing) {
    existing.refs += 1
    return existing.promise
  }
  const entry: UrlEntry = { refs: 1, url: null, promise: Promise.resolve(null) }
  entry.promise = createObjectUrl(key).then((url) => {
    entry.url = url
    // released before it resolved: revoke at once
    if (objectUrls.get(key) !== entry && url) URL.revokeObjectURL(url)
    return url
  })
  objectUrls.set(key, entry)
  return entry.promise
}

export function releaseObjectUrl(key: string): void {
  const entry = objectUrls.get(key)
  if (!entry) return
  entry.refs -= 1
  if (entry.refs > 0) return
  objectUrls.delete(key)
  if (entry.url) URL.revokeObjectURL(entry.url)
}

function revokeObjectUrl(key: string): void {
  const entry = objectUrls.get(key)
  if (!entry) return
  objectUrls.delete(key)
  if (entry.url) URL.revokeObjectURL(entry.url)
}

/**
 * A displayable URL for any Media url: seed photos come back unchanged; "idb:<key>" becomes an
 * object URL (or null when the photo is gone). Prefer useMediaSrc() in components, which also
 * revokes the object URL when it is no longer shown.
 */
export async function resolveUrl(url: string): Promise<string | null> {
  const key = idbKeyOf(url)
  if (!key) return url
  const existing = objectUrls.get(key)
  if (existing) return existing.promise
  return createObjectUrl(key)
}
