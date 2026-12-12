import { clear, createStore, del, get, keys, set, type UseStore } from 'idb-keyval'

/**
 * IndexedDB store for photos uploaded in the sell wizard (BRIEF §5 "Uploads"): resized WebP Blobs
 * keyed by media key. A Media record points at one with the url "idb:<key>".
 * Loaded on demand (media uploads and "Reset demo") so idb-keyval stays out of the first chunk.
 */

export const PHOTO_DB_NAME = 'autocross-media'
export const PHOTO_STORE_NAME = 'photos'

let store: UseStore | null = null

function photoStore(): UseStore {
  store ??= createStore(PHOTO_DB_NAME, PHOTO_STORE_NAME)
  return store
}

export function putPhoto(key: string, blob: Blob): Promise<void> {
  return set(key, blob, photoStore())
}

export async function getPhoto(key: string): Promise<Blob | undefined> {
  const value = await get<unknown>(key, photoStore())
  return value instanceof Blob ? value : undefined
}

export function deletePhoto(key: string): Promise<void> {
  return del(key, photoStore())
}

export async function photoKeys(): Promise<string[]> {
  return (await keys(photoStore())).map(String)
}

/** Removes every stored photo ("Reset demo"). */
export function clearPhotoStore(): Promise<void> {
  return clear(photoStore())
}
