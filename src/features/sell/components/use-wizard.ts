import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useDraft, useSaveDraft } from '@/services/queries'
import type { ListingType } from '@/types'

/**
 * Wizard state with autosaved drafts ("Draft saved 12:04"). Values are plain JSON; every change
 * is saved 800 ms after the last edit. ?draft=<id> resumes a draft (from Sell or the dashboard).
 */
export function useWizard<V extends Record<string, unknown>>(options: {
  listingType: ListingType
  /** edit mode: the listing being edited */
  listingId?: string
  initial: V
  /** saving needs a seller session; off for visitors */
  canSave: boolean
}) {
  const [params, setParams] = useSearchParams()
  const draftParam = params.get('draft')
  const draftQuery = useDraft(draftParam)
  const saveDraft = useSaveDraft()

  const [values, setValues] = useState<V>(options.initial)
  const [step, setStep] = useState(0)
  const [draftId, setDraftId] = useState<string | null>(draftParam)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [loadedDraft, setLoadedDraft] = useState<string | null>(null)

  // resume a draft once it has loaded
  const draft = draftQuery.data
  if (
    draft &&
    draft.listingType === options.listingType &&
    draft.listingId === options.listingId &&
    loadedDraft !== draft.id
  ) {
    setLoadedDraft(draft.id)
    setValues({ ...options.initial, ...(draft.values as Partial<V>) })
    setStep(draft.step)
    setDraftId(draft.id)
    setSavedAt(draft.updatedAt)
  }

  /** Replaces the values from outside (edit mode loads the listing). */
  const reset = useCallback((next: V) => {
    setValues(next)
    setDirty(false)
  }, [])

  const patch = useCallback((change: Partial<V>) => {
    setValues((current) => ({ ...current, ...change }))
    setDirty(true)
  }, [])

  // debounced autosave
  const latest = useRef({ values, step, draftId })
  useEffect(() => {
    latest.current = { values, step, draftId }
  }, [values, step, draftId])
  const { mutateAsync } = saveDraft
  const { listingType, listingId, canSave } = options
  const save = useCallback(async () => {
    const { values: v, step: s, draftId: id } = latest.current
    const saved = await mutateAsync({
      ...(id ? { id } : {}),
      listingType,
      ...(listingId ? { listingId } : {}),
      step: s,
      values: v,
    })
    setDraftId(saved.id)
    setSavedAt(saved.updatedAt)
    setDirty(latest.current.values !== v || latest.current.step !== s)
    if (!id) {
      setLoadedDraft(saved.id)
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('draft', saved.id)
          return next
        },
        { replace: true },
      )
    }
    return saved
  }, [mutateAsync, listingType, listingId, setParams])

  useEffect(() => {
    if (!dirty || !canSave) return
    const timer = window.setTimeout(() => {
      void save().catch(() => undefined)
    }, 800)
    return () => window.clearTimeout(timer)
  }, [dirty, canSave, values, step, save])

  const goTo = useCallback((next: number) => {
    setStep(next)
    setDirty(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return {
    values,
    patch,
    reset,
    step,
    goTo,
    draftId,
    savedAt,
    saving: saveDraft.isPending,
    dirty,
    draftLoading: Boolean(draftParam) && draftQuery.isPending,
  }
}
