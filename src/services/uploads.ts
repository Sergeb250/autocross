import type { ApiResponse, Media, MediaKind } from '@/types'
import { fail } from './api'
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_BYTES, remove, upload } from './media'
import type { PhotoValidation } from './seller-types'

/**
 * Sell-wizard photo uploads with typed inline error codes. The work (resize to 1600 px WebP in the
 * browser, Blob in IndexedDB, "idb:<key>" urls, object URLs for display) lives in services/media.ts;
 * render any Media with useMediaSrc() from queries/media.ts.
 *
 * Error codes: 'unsupported_type' (not jpg/png/webp/avif), 'too_large' (over 8 MB), 'empty'.
 */

export const PHOTO_MAX_BYTES = MAX_FILE_BYTES
const EXTENSIONS = /\.(jpe?g|png|webp|avif)$/i

/** Checks one file before upload (pure, synchronous): type first, then size. */
export function validatePhoto(
  file: Pick<File, 'type' | 'size'> & { name?: string },
): PhotoValidation {
  const typeOk = file.type
    ? (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)
    : EXTENSIONS.test(file.name ?? '')
  if (!typeOk) return { ok: false, code: 'unsupported_type' }
  if (file.size <= 0) return { ok: false, code: 'empty' }
  if (file.size > PHOTO_MAX_BYTES) return { ok: false, code: 'too_large' }
  return { ok: true }
}

/**
 * POST /api/v1/media — validates (validation_error with details.reason 'unsupported_type' |
 * 'too_large' | 'empty' | 'file_unreadable'), resizes and stores the photo; returns Media with
 * url "idb:<key>", width and height (0 when the browser cannot decode, e.g. jsdom).
 */
export async function uploadPhoto(
  file: File,
  kind: MediaKind = 'exterior',
  options: { alt?: string; sortOrder?: number } = {},
): Promise<ApiResponse<Media>> {
  const check = validatePhoto(file)
  if (!check.ok) {
    throw fail.validation(
      check.code === 'unsupported_type'
        ? 'Use JPG, PNG, WebP or AVIF.'
        : check.code === 'too_large'
          ? 'Each photo must be 8 MB or smaller.'
          : 'This file is empty.',
      { reason: check.code, fileName: file.name },
    )
  }
  return upload(file, { kind, ...options })
}

/** DELETE /api/v1/media?url= — removes an uploaded ("idb:") photo; other urls are ignored. */
export function removePhoto(url: string): Promise<ApiResponse<{ removed: boolean }>> {
  return remove(url)
}
