/**
 * Checks and prepares downloaded originals for images-src/ (sharp).
 */
import sharp from 'sharp'
import { TransientError } from './http.mjs'

// sharp keeps input files open in its cache, which blocks renames on Windows
sharp.cache(false)

/**
 * Decodes the whole download, so a damaged or truncated file throws a TransientError and is
 * fetched again, and returns it as a JPEG at most `maxWidth` wide. A JPEG that already fits is
 * kept byte for byte; anything wider is scaled down, and PNG, WebP or TIFF become JPEG
 * (transparent pixels on white). Sizes are after EXIF orientation.
 * @param {Buffer} data
 * @param {{ maxWidth: number, quality: number }} options
 * @returns {Promise<{ data: Buffer, width: number, height: number }>}
 */
export async function prepareSource(data, { maxWidth, quality }) {
  let meta
  try {
    meta = await sharp(data, { failOn: 'error' }).metadata()
    await sharp(data, { failOn: 'error' }).stats()
  } catch (error) {
    const reason = String(error.message).split('\n')[0].trim()
    throw new TransientError(`the file does not decode: ${reason}`)
  }
  const { width, height } = meta.autoOrient ?? meta
  if (meta.format === 'jpeg' && width <= maxWidth) return { data, width, height }
  const { data: jpeg, info } = await sharp(data, { autoOrient: true, failOn: 'error' })
    .resize({ width: maxWidth, withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality, mozjpeg: true })
    .toBuffer({ resolveWithObject: true })
  return { data: jpeg, width: info.width, height: info.height }
}
