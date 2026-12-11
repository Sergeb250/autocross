import { BRAND } from '@/config/brand'

/**
 * Shown while the first route's lazy module loads (React Router HydrateFallback).
 * Plain markup only: it renders before any route chunk is available.
 */
export function HydrateFallback() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-canvas"
      role="status"
      aria-busy="true"
      aria-label={BRAND.name}
    >
      <span className="flex items-center gap-1.5 text-h3 font-extrabold tracking-wordmark text-ink uppercase">
        {BRAND.name}
        <span aria-hidden className="size-1.5 bg-gold" />
      </span>
    </div>
  )
}
