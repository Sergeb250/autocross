import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ImagePlus, RotateCw, Star, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useMediaSrc, useUploadPhoto } from '@/services/queries'
import { validatePhoto } from '@/services/uploads'
import type { Media, MediaKind } from '@/types'

/**
 * Photos step: pick files (validated inline: type and 8 MB), upload them (resized to WebP and
 * kept in IndexedDB), reorder, set the cover (first photo), label the kind, remove, and retry
 * failed uploads. `value` is the ordered Media list.
 */

interface Failed {
  file: File
  message: string
}

function Thumb({ item }: { item: Media }) {
  const { src } = useMediaSrc(item)
  return src ? (
    <img src={src} alt={item.alt} className="size-full object-cover" decoding="async" />
  ) : (
    <div className="size-full animate-pulse bg-surface-2" />
  )
}

export function PhotoStep({
  value,
  onChange,
  kinds,
  min,
  max,
  hint,
  error,
}: {
  value: Media[]
  onChange: (next: Media[]) => void
  kinds: readonly MediaKind[]
  min: number
  max: number
  hint: string
  error?: string | undefined
}) {
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const upload = useUploadPhoto()
  const [pending, setPending] = useState(0)
  const [failed, setFailed] = useState<Failed[]>([])
  const latest = useRef(value)
  useEffect(() => {
    latest.current = value
  }, [value])

  const add = async (files: File[]) => {
    const room = max - latest.current.length
    const errors: Failed[] = []
    const accepted: File[] = []
    for (const file of files) {
      const check = validatePhoto(file)
      if (!check.ok)
        errors.push({ file, message: t(`sell.photos.errors.${check.code}`, { name: file.name }) })
      else if (accepted.length < room) accepted.push(file)
    }
    if (files.length > room && room >= 0) {
      errors.push({
        file: files[files.length - 1]!,
        message: t('sell.photos.tooMany', { count: max }),
      })
    }
    setFailed(errors)
    setPending((n) => n + accepted.length)
    for (const file of accepted) {
      try {
        const media = await upload.mutateAsync({ file, kind: kinds[0]!, alt: file.name })
        onChange([...latest.current, media])
      } catch {
        setFailed((list) => [
          ...list,
          { file, message: t('sell.photos.errors.failed', { name: file.name }) },
        ])
      } finally {
        setPending((n) => n - 1)
      }
    }
  }

  const move = (index: number, to: number) => {
    const next = value.slice()
    const [item] = next.splice(index, 1)
    next.splice(to, 0, item!)
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body text-muted">{hint}</p>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void add(Array.from(e.dataTransfer.files))
        }}
        disabled={value.length >= max}
        className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-tile border-2 border-dashed border-line bg-surface-2 px-4 py-6 text-center transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60"
      >
        <span className="grid size-12 place-items-center rounded-full border border-gold bg-surface text-gold-ink">
          <ImagePlus aria-hidden className="size-5" strokeWidth={1.75} />
        </span>
        <span className="text-body font-bold text-ink">{t('sell.photos.add')}</span>
        <span className="text-small text-muted">{t('sell.photos.drop')}</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void add(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <div className="flex items-center justify-between text-small">
        <span className="font-semibold text-ink-2 tabular-nums">
          {t('sell.photos.count', { count: value.length, max })}
        </span>
        {pending > 0 ? (
          <span className="text-muted">{t('sell.photos.uploading', { count: pending })}</span>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-small font-semibold text-danger">
          {error}
        </p>
      ) : value.length < min ? (
        <p className="text-small text-muted">{t('sell.photos.tooFew', { count: min })}</p>
      ) : null}
      {failed.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {failed.map((f, i) => (
            <li
              key={`${f.file.name}-${i}`}
              className="flex items-center justify-between gap-3 rounded-tile bg-danger-soft px-4 py-2 text-small text-danger"
            >
              <span className="min-w-0 break-words">{f.message}</span>
              <Button
                size="sm"
                variant="text"
                onClick={() => {
                  setFailed((list) => list.filter((x) => x !== f))
                  void add([f.file])
                }}
              >
                <RotateCw aria-hidden strokeWidth={1.75} />
                {t('sell.photos.retry')}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {value.map((item, index) => (
          <li
            key={item.id}
            className={cn(
              'overflow-hidden rounded-tile border bg-surface',
              index === 0 ? 'border-gold ring-1 ring-gold' : 'border-line',
            )}
          >
            <div className="relative aspect-[4/3] bg-surface-2">
              <Thumb item={item} />
              {index === 0 ? (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full border border-gold bg-surface px-2 py-0.5 text-badge text-gold-ink uppercase">
                  <Star aria-hidden className="size-3" strokeWidth={2} />
                  {t('sell.photos.cover')}
                </span>
              ) : null}
            </div>
            <div className="flex flex-col gap-2 p-2">
              <Select
                value={item.kind}
                onValueChange={(kind) =>
                  onChange(
                    value.map((m) => (m.id === item.id ? { ...m, kind: kind as MediaKind } : m)),
                  )
                }
              >
                <SelectTrigger className="h-9 w-full text-small" aria-label={t('sell.photos.kind')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kinds.map((kind) => (
                    <SelectItem key={kind} value={kind}>
                      {t(`sell.photos.kinds.${kind}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center justify-between">
                <div className="flex">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('sell.photos.moveLeft')}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ChevronLeft aria-hidden strokeWidth={1.75} />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('sell.photos.moveRight')}
                    disabled={index === value.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ChevronRight aria-hidden strokeWidth={1.75} />
                  </Button>
                  {index > 0 ? (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t('sell.photos.makeCover')}
                      onClick={() => move(index, 0)}
                    >
                      <Star aria-hidden strokeWidth={1.75} />
                    </Button>
                  ) : null}
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t('sell.photos.remove')}
                  onClick={() => onChange(value.filter((m) => m.id !== item.id))}
                >
                  <Trash2 aria-hidden strokeWidth={1.75} />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
