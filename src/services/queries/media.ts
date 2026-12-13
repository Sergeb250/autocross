import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { Media, MediaKind } from '@/types'
import * as media from '../media'
import * as settings from '../settings'

/**
 * Photos and public settings. Uploads do not change the database (the sell services attach the
 * returned Media to a draft), so these mutations do not invalidate queries.
 */

export interface MediaSrc {
  /** undefined while an uploaded (idb) photo loads, or when it no longer exists */
  src: string | undefined
  /** responsive srcset for seed photos; undefined for uploads */
  srcSet: string | undefined
  /** an uploaded photo is still being read from IndexedDB */
  loading: boolean
}

/**
 * src and srcSet for any Media: seed photos ("/images/…-960.webp") pass straight through;
 * uploads ("idb:<key>") become an object URL that is revoked when no component shows it anymore.
 */
export function useMediaSrc(item: Pick<Media, 'url' | 'srcSet'> | null | undefined): MediaSrc {
  const url = item?.url
  const key = url ? media.idbKeyOf(url) : null
  const [resolved, setResolved] = useState<{ key: string; url: string | null } | null>(null)

  useEffect(() => {
    if (!key) return
    let active = true
    void media.acquireObjectUrl(key).then((objectUrl) => {
      if (active) setResolved({ key, url: objectUrl })
    })
    return () => {
      active = false
      media.releaseObjectUrl(key)
    }
  }, [key])

  if (!url) return { src: undefined, srcSet: undefined, loading: false }
  if (!key) return { src: url, srcSet: item?.srcSet, loading: false }
  const ready = resolved?.key === key
  return { src: ready ? (resolved.url ?? undefined) : undefined, srcSet: undefined, loading: !ready }
}

/** Uploads one photo: mutateAsync({ file, kind, alt, sortOrder }) → Media. Errors are ApiErrors. */
export function useUploadMedia() {
  return useMutation({
    mutationFn: ({ file, ...options }: { file: File; kind?: MediaKind; alt?: string; sortOrder?: number }) =>
      media.upload(file, options).then((r) => r.data),
  })
}

/** Deletes an uploaded photo from IndexedDB (seed photos are ignored). */
export function useRemoveMedia() {
  return useMutation({ mutationFn: (url: string) => media.remove(url).then((r) => r.data) })
}

/** Exchange rate, stale-stock threshold, listing expiry and terms version. */
export function usePublicSettings() {
  return useQuery({
    queryKey: ['settings', 'public'],
    queryFn: () => settings.publicSettings().then((r) => r.data),
    staleTime: 5 * 60_000,
  })
}
