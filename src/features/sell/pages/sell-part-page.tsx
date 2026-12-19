import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { ErrorState } from '@/components/feedback/error-state'
import { ListingImage } from '@/components/media'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useLocale, useT } from '@/lib/i18n'
import { toMajor, toMinor } from '@/lib/money'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey } from '@/services/api'
import {
  useCreatePart,
  useLocations,
  useMediaSrc,
  useMyListing,
  usePartCategories,
  useSubmitListing,
  useUpdatePart,
  useVehicleCatalogue,
} from '@/services/queries'
import type { PartFieldsInput } from '@/services/schemas'
import { useAppStore } from '@/store/app-store'
import type { Media, MediaKind, ReturnPolicy } from '@/types'
import { countryOptions } from '../components/countries'
import { DoneScreen } from '../components/done-screen'
import {
  ChoicePills,
  FieldGrid,
  NumberField,
  SelectField,
  SwitchRow,
  TextAreaField,
  TextField,
  type Errors,
} from '../components/fields'
import { newFitmentRow, type FitmentRowValue } from '../components/fitment-row-value'
import { FitmentRows } from '../components/fitment-rows'
import { BusinessField } from '../components/business-field'
import { PhotoStep } from '../components/photo-step'
import { SellerGate } from '../components/seller-gate'
import { useWizard } from '../components/use-wizard'
import { StepTitle, WizardShell } from '../components/wizard-shell'

const STEP_KEYS = [
  'identity',
  'fitment',
  'condition',
  'stock',
  'photos',
  'pickup',
  'preview',
] as const
const PART_KINDS: readonly MediaKind[] = ['exterior', 'part_number', 'packaging']
const RETURNS: readonly ReturnPolicy[] = [
  'none',
  'exchange_7_days',
  'return_7_days_unused',
  'return_14_days_unused',
]

interface PartValues extends Record<string, unknown> {
  businessId?: string
  categoryId: string
  subcategoryId: string
  nameEn: string
  nameRw: string
  brand: string
  oemNumber: string
  altNumbers: string
  description: string
  universalFit: boolean
  fitments: FitmentRowValue[]
  condition: 'new' | 'used' | 'refurbished' | 'reconditioned'
  origin: 'oem' | 'aftermarket'
  authenticity: 'genuine' | 'aftermarket' | 'unverified'
  countryOfManufacture: string
  warrantyMonths: number | null
  returnPolicy: ReturnPolicy
  price: number | null
  wholesalePrice: number | null
  minOrderQty: number | null
  quantity: number | null
  discountPct: number | null
  media: Media[]
  pickupLocationId: string
  deliveryAvailable: boolean
  deliveryFee: number | null
  etaHours: number | null
}

const INITIAL: PartValues = {
  categoryId: '',
  subcategoryId: '',
  nameEn: '',
  nameRw: '',
  brand: '',
  oemNumber: '',
  altNumbers: '',
  description: '',
  universalFit: false,
  fitments: [],
  condition: 'new',
  origin: 'aftermarket',
  authenticity: 'aftermarket',
  countryOfManufacture: 'JP',
  warrantyMonths: 0,
  returnPolicy: 'exchange_7_days',
  price: null,
  wholesalePrice: null,
  minOrderQty: 1,
  quantity: 1,
  discountPct: null,
  media: [],
  pickupLocationId: '',
  deliveryAvailable: false,
  deliveryFee: null,
  etaHours: null,
}

type T = ReturnType<typeof useT>

function validate(step: number, v: PartValues, t: T): Errors {
  const e: Errors = {}
  const req = t('sell.validation.required')
  if (step === 0) {
    if (!v.categoryId) e.categoryId = req
    if (v.nameEn.trim().length < 2) e.nameEn = req
    if (!v.brand.trim()) e.brand = req
    if (!v.oemNumber.trim()) e.oemNumber = req
  } else if (step === 1) {
    if (!v.universalFit) {
      if (v.fitments.length === 0) e.fitments = t('sell.part.noFitments')
      for (const row of v.fitments) {
        if (!row.makeId) e[`${row.key}.makeId`] = req
        if (!row.modelId) e[`${row.key}.modelId`] = req
        if (!row.yearFrom) e[`${row.key}.yearFrom`] = req
        if (!row.yearTo) e[`${row.key}.yearTo`] = req
        else if (row.yearFrom && row.yearFrom > row.yearTo)
          e[`${row.key}.yearTo`] = t('sell.validation.yearRange')
      }
    }
  } else if (step === 3) {
    if (!v.price || v.price < 1) e.price = req
    if (v.quantity === null) e.quantity = req
    if (v.discountPct !== null && (v.discountPct < 1 || v.discountPct > 90)) {
      e.discountPct = t('sell.validation.max', { max: 90 })
    }
  } else if (step === 4) {
    if (v.media.length < 1) e.media = t('sell.photos.tooFew', { count: 1 })
  } else if (step === 5) {
    if (!v.pickupLocationId) e.pickupLocationId = req
  }
  return e
}

function Cover({ item }: { item: Media | undefined }) {
  const { src } = useMediaSrc(item ?? null)
  if (!item) return <ListingImage media={null} />
  return src ? <img src={src} alt={item.alt} className="size-full object-contain" /> : null
}

function PartWizard({ editId }: { editId?: string }) {
  const t = useT()
  const locale = useLocale()
  const format = useFormat()
  const role = useAppStore((s) => s.session.role)
  const [params] = useSearchParams()
  const w = useWizard<PartValues>({
    listingType: 'part',
    ...(editId ? { listingId: editId } : {}),
    initial: { ...INITIAL, businessId: editId ? '' : (params.get('business') ?? '') },
    canSave: role !== 'visitor',
  })
  const v = w.values
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [done, setDone] = useState<{
    title: string
    kind: 'saved' | 'submitted' | 'live'
    href?: string
  } | null>(null)

  const categories = usePartCategories()
  const catalogue = useVehicleCatalogue()
  const locations = useLocations()
  const editing = useMyListing(editId ? { listingType: 'part', listingId: editId } : null)
  const create = useCreatePart()
  const update = useUpdatePart()
  const submit = useSubmitListing()
  const loaded = useRef(false)

  // edit mode: load the listing once (fitment rows are grouped back by model and years)
  const part = editing.data
  const cat = catalogue.data
  useEffect(() => {
    if (!part || !cat || loaded.current || w.draftId) return
    loaded.current = true
    const variantById = new Map(cat.variants.map((x) => [x.id, x]))
    const modelById = new Map(cat.models.map((m) => [m.id, m]))
    const rows: FitmentRowValue[] = part.fitments.map((f) => {
      const variant = variantById.get(f.variantId)
      const model = variant ? modelById.get(variant.modelId) : undefined
      return {
        ...newFitmentRow(),
        makeId: model?.makeId ?? '',
        modelId: model?.id ?? '',
        variantId: f.variantId,
        yearFrom: f.yearFrom,
        yearTo: f.yearTo,
        notes: f.notes ?? '',
      }
    })
    w.reset({
      ...INITIAL,
      categoryId: part.categoryId,
      subcategoryId: part.subcategoryId ?? '',
      nameEn: part.name.en,
      nameRw: part.name.rw ?? '',
      brand: part.brand,
      oemNumber: part.oemNumber,
      altNumbers: part.altNumbers.join(', '),
      description: part.description.en ?? '',
      universalFit: part.universalFit,
      fitments: rows,
      condition: part.condition,
      origin: part.origin,
      authenticity: part.authenticity,
      countryOfManufacture: part.countryOfManufacture,
      warrantyMonths: part.warrantyMonths,
      returnPolicy: part.returnPolicy,
      price: toMajor(part.price),
      wholesalePrice: part.wholesalePrice ? toMajor(part.wholesalePrice) : null,
      minOrderQty: part.minOrderQty,
      quantity: part.quantity,
      discountPct: part.discountPct ?? null,
      media: part.media,
      pickupLocationId: part.pickupLocationId,
      deliveryAvailable: part.delivery.available,
      deliveryFee: part.delivery.fee ? toMajor(part.delivery.fee) : null,
      etaHours: part.delivery.etaHours ?? null,
    })
  }, [part, cat, w])

  const countries = useMemo(() => countryOptions(locale), [locale])
  const name = (n: { en: string; rw: string }) => (locale === 'rw' ? n.rw || n.en : n.en)
  const top = categories.data ?? []
  const subs = top.find((c) => c.id === v.categoryId)?.children ?? []
  const locationOptions = useMemo(
    () =>
      (locations.data ?? [])
        .map((l) => ({ value: l.id, label: l.displayName }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [locations.data],
  )
  const enumOptions = <K extends string>(prefix: string, keys: readonly K[]) =>
    keys.map((k) => ({ value: k, label: t(`${prefix}.${k}` as never) }))

  if (editId && editing.isError) {
    return (
      <main id="main" className="container-app max-w-[640px] py-16">
        <ErrorState title={t('sell.wizard.loadFailed')} body={t(apiErrorKey(editing.error))} />
      </main>
    )
  }
  if ((editId && editing.isPending) || w.draftLoading) {
    return (
      <main id="main" className="container-app max-w-[920px] py-10">
        <Skeleton className="h-10 w-64 rounded-tile" />
        <Skeleton className="mt-6 h-96 w-full rounded-sheet" />
      </main>
    )
  }
  if (done) {
    if (done.kind === 'saved') {
      return (
        <DoneScreen
          title={t('sell.wizard.savedTitle')}
          body={t('sell.wizard.savedBody', { title: done.title })}
          href={done.href}
        />
      )
    }
    return (
      <DoneScreen
        title={t('sell.wizard.doneTitle')}
        body={
          done.kind === 'live'
            ? t('sell.wizard.doneLive', { title: done.title })
            : t('sell.wizard.doneBody', { title: done.title })
        }
        href={done.href}
      />
    )
  }

  const toInput = (): PartFieldsInput => {
    const fitments = v.universalFit
      ? []
      : v.fitments.flatMap((row) => {
          const ids = row.variantId
            ? [row.variantId]
            : (cat?.variants ?? []).filter((x) => x.modelId === row.modelId).map((x) => x.id)
          return ids.map((variantId) => ({
            variantId,
            yearFrom: row.yearFrom ?? 0,
            yearTo: row.yearTo ?? 0,
            ...(row.notes.trim() ? { notes: row.notes.trim() } : {}),
          }))
        })
    return {
      categoryId: v.categoryId,
      subcategoryId: v.subcategoryId,
      name: { en: v.nameEn.trim(), ...(v.nameRw.trim() ? { rw: v.nameRw.trim() } : {}) },
      brand: v.brand.trim(),
      oemNumber: v.oemNumber.trim(),
      altNumbers: v.altNumbers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: { en: v.description.trim() },
      universalFit: v.universalFit,
      fitments,
      condition: v.condition,
      origin: v.origin,
      authenticity: v.authenticity,
      countryOfManufacture: v.countryOfManufacture,
      warrantyMonths: v.warrantyMonths ?? 0,
      returnPolicy: v.returnPolicy,
      price: { amountMinor: toMinor(v.price ?? 0, 'RWF'), currency: 'RWF' },
      wholesalePrice: v.wholesalePrice
        ? { amountMinor: toMinor(v.wholesalePrice, 'RWF'), currency: 'RWF' }
        : null,
      minOrderQty: v.minOrderQty ?? 1,
      quantity: v.quantity ?? 0,
      discountPct: v.discountPct,
      media: v.media.map((m, i) => ({
        id: m.id,
        url: m.url,
        kind: m.kind,
        alt: m.alt,
        sortOrder: i,
        width: m.width,
        height: m.height,
      })),
      pickupLocationId: v.pickupLocationId,
      delivery: {
        available: v.deliveryAvailable,
        fee:
          v.deliveryAvailable && v.deliveryFee
            ? { amountMinor: v.deliveryFee, currency: 'RWF' }
            : null,
        etaHours: v.deliveryAvailable ? v.etaHours : null,
      },
    } as PartFieldsInput
  }

  const last = w.step === STEP_KEYS.length - 1
  const busy = create.isPending || update.isPending || submit.isPending

  const finish = async () => {
    for (let s = 0; s < STEP_KEYS.length - 1; s++) {
      const e = validate(s, v, t)
      if (Object.keys(e).length) {
        setErrors(e)
        w.goTo(s)
        setSubmitError(t('sell.wizard.fixErrors'))
        return
      }
    }
    setSubmitError(null)
    try {
      const input = toInput()
      const draftOpt = w.draftId ? { draftId: w.draftId } : {}
      const saved = editId
        ? await update.mutateAsync({ id: editId, patch: input, ...draftOpt })
        : await create.mutateAsync({
            input: v.businessId ? { ...input, businessId: v.businessId } : input,
            ...draftOpt,
          })
      let status = saved.status
      if (status === 'draft' || status === 'changes_requested' || status === 'expired') {
        status = (await submit.mutateAsync({ listingType: 'part', listingId: saved.id })).status
      }
      const href = status === 'published' ? `/parts/${saved.slug}` : undefined
      setDone({
        title: saved.name.en,
        kind:
          status === 'published'
            ? editId
              ? 'saved'
              : 'live'
            : status === 'submitted'
              ? 'submitted'
              : 'saved',
        ...(href ? { href } : {}),
      })
    } catch (error) {
      setSubmitError(t(apiErrorKey(error)))
    }
  }

  const next = () => {
    if (last) return void finish()
    const e = validate(w.step, v, t)
    setErrors(e)
    if (Object.keys(e).length) {
      setSubmitError(t('sell.wizard.fixErrors'))
      return
    }
    setSubmitError(null)
    w.goTo(w.step + 1)
  }

  const set =
    <K extends keyof PartValues>(key: K) =>
    (value: PartValues[K]) =>
      w.patch({ [key]: value } as Partial<PartValues>)

  return (
    <WizardShell
      title={editId ? t('sell.meta.editPart') : t('sell.meta.sellPart')}
      steps={STEP_KEYS.map((k) => t(`sell.steps.${k}`))}
      step={w.step}
      onStep={(i) => w.goTo(i)}
      onBack={() => w.goTo(Math.max(0, w.step - 1))}
      onNext={next}
      nextLabel={
        last
          ? busy
            ? t('sell.wizard.submitting')
            : editId
              ? t('sell.wizard.saveChanges')
              : t('sell.wizard.submit')
          : t('sell.wizard.next')
      }
      nextLoading={busy}
      saving={w.saving}
      savedAt={w.savedAt}
      guard={w.dirty && !busy}
      error={submitError}
    >
      {w.step === 0 ? (
        <>
          <StepTitle title={t('sell.steps.identity')} />
          {!editId && (
            <BusinessField
              value={v.businessId ?? ''}
              onChange={(businessId) => w.patch({ businessId })}
            />
          )}
          <FieldGrid>
            <SelectField
              label={t('sell.part.category')}
              value={v.categoryId}
              placeholder={t('sell.part.chooseCategory')}
              options={top.map((c) => ({ value: c.id, label: name(c.name) }))}
              error={errors.categoryId}
              onChange={(categoryId) => w.patch({ categoryId, subcategoryId: '' })}
            />
            <SelectField
              label={t('sell.part.subcategory')}
              optional
              value={v.subcategoryId}
              placeholder={t('sell.part.chooseSubcategory')}
              disabled={subs.length === 0}
              options={subs.map((c) => ({ value: c.id, label: name(c.name) }))}
              onChange={set('subcategoryId')}
            />
            <TextField
              label={t('sell.part.nameEn')}
              value={v.nameEn}
              onChange={set('nameEn')}
              error={errors.nameEn}
            />
            <TextField
              label={t('sell.part.nameRw')}
              optional
              value={v.nameRw}
              onChange={set('nameRw')}
            />
            <TextField
              label={t('sell.part.brand')}
              value={v.brand}
              onChange={set('brand')}
              error={errors.brand}
            />
            <TextField
              label={t('sell.part.oem')}
              hint={t('sell.part.oemHint')}
              mono
              value={v.oemNumber}
              onChange={set('oemNumber')}
              error={errors.oemNumber}
            />
            <TextField
              label={t('sell.part.alt')}
              hint={t('sell.part.altHint')}
              optional
              mono
              value={v.altNumbers}
              onChange={set('altNumbers')}
            />
          </FieldGrid>
          <div className="mt-5">
            <TextAreaField
              label={t('sell.part.description')}
              optional
              value={v.description}
              onChange={set('description')}
            />
          </div>
        </>
      ) : null}

      {w.step === 1 ? (
        <>
          <StepTitle title={t('sell.part.fitments')} body={t('sell.part.fitmentsHint')} />
          <SwitchRow
            label={t('sell.part.universal')}
            hint={t('sell.part.universalHint')}
            checked={v.universalFit}
            onChange={(universalFit) =>
              w.patch({
                universalFit,
                fitments: universalFit || v.fitments.length ? v.fitments : [newFitmentRow()],
              })
            }
          />
          {v.universalFit ? null : (
            <div className="mt-5">
              {errors.fitments ? (
                <p role="alert" className="mb-3 text-small font-semibold text-danger">
                  {errors.fitments}
                </p>
              ) : null}
              <FitmentRows
                rows={v.fitments}
                onChange={(fitments) => w.patch({ fitments })}
                errors={errors}
              />
            </div>
          )}
        </>
      ) : null}

      {w.step === 2 ? (
        <>
          <StepTitle title={t('sell.steps.condition')} />
          <div className="flex flex-col gap-5">
            <ChoicePills
              label={t('sell.part.condition')}
              value={v.condition}
              onChange={(c) => w.patch({ condition: c as PartValues['condition'] })}
              options={enumOptions('enums.partCondition', [
                'new',
                'used',
                'refurbished',
                'reconditioned',
              ] as const)}
            />
            <ChoicePills
              label={t('sell.part.origin')}
              value={v.origin}
              onChange={(c) => w.patch({ origin: c as PartValues['origin'] })}
              options={enumOptions('enums.partOrigin', ['oem', 'aftermarket'] as const)}
            />
            <ChoicePills
              label={t('sell.part.authenticity')}
              value={v.authenticity}
              onChange={(c) => w.patch({ authenticity: c as PartValues['authenticity'] })}
              options={enumOptions('enums.authenticity', [
                'genuine',
                'aftermarket',
                'unverified',
              ] as const)}
            />
            <FieldGrid>
              <SelectField
                label={t('sell.part.country')}
                value={v.countryOfManufacture}
                options={countries}
                onChange={set('countryOfManufacture')}
              />
              <NumberField
                label={t('sell.part.warranty')}
                value={v.warrantyMonths}
                onChange={set('warrantyMonths')}
              />
              <SelectField
                label={t('sell.part.returns')}
                value={v.returnPolicy}
                options={RETURNS.map((r) => ({
                  value: r,
                  label: t(`sell.part.returnPolicy.${r}`),
                }))}
                onChange={(r) => w.patch({ returnPolicy: r as ReturnPolicy })}
              />
            </FieldGrid>
          </div>
        </>
      ) : null}

      {w.step === 3 ? (
        <>
          <StepTitle title={t('sell.steps.stock')} />
          <FieldGrid>
            <NumberField
              label={`${t('sell.part.price')} (RWF)`}
              value={v.price}
              onChange={set('price')}
              error={errors.price}
            />
            <NumberField
              label={t('sell.part.quantity')}
              value={v.quantity}
              onChange={set('quantity')}
              error={errors.quantity}
            />
            <NumberField
              label={t('sell.part.discount')}
              optional
              value={v.discountPct}
              onChange={set('discountPct')}
              error={errors.discountPct}
            />
            <NumberField
              label={`${t('sell.part.wholesale')} (RWF)`}
              optional
              value={v.wholesalePrice}
              onChange={set('wholesalePrice')}
            />
            <NumberField
              label={t('sell.part.moq')}
              optional
              value={v.minOrderQty}
              onChange={set('minOrderQty')}
            />
          </FieldGrid>
          {v.price ? (
            <p className="mt-3 text-h3 text-ink tabular-nums">
              {format.money({ amountMinor: toMinor(v.price, 'RWF'), currency: 'RWF' })}
            </p>
          ) : null}
        </>
      ) : null}

      {w.step === 4 ? (
        <>
          <StepTitle title={t('sell.photos.title')} />
          <PhotoStep
            value={v.media}
            onChange={(media) => w.patch({ media })}
            kinds={PART_KINDS}
            min={1}
            max={20}
            hint={t('sell.photos.hintPart')}
            error={errors.media}
          />
        </>
      ) : null}

      {w.step === 5 ? (
        <>
          <StepTitle title={t('sell.steps.pickup')} />
          <FieldGrid>
            <SelectField
              label={t('sell.part.pickup')}
              value={v.pickupLocationId}
              options={locationOptions}
              onChange={set('pickupLocationId')}
              error={errors.pickupLocationId}
            />
          </FieldGrid>
          <div className="mt-5 flex flex-col gap-4">
            <SwitchRow
              label={t('sell.part.delivery')}
              checked={v.deliveryAvailable}
              onChange={set('deliveryAvailable')}
            />
            {v.deliveryAvailable ? (
              <FieldGrid>
                <NumberField
                  label={t('sell.part.deliveryFee')}
                  value={v.deliveryFee}
                  onChange={set('deliveryFee')}
                />
                <NumberField
                  label={t('sell.part.eta')}
                  value={v.etaHours}
                  onChange={set('etaHours')}
                />
              </FieldGrid>
            ) : null}
          </div>
        </>
      ) : null}

      {w.step === 6 ? (
        <>
          <StepTitle title={t('sell.preview.title')} body={t('sell.preview.body')} />
          <article className="grid overflow-hidden rounded-card border border-line bg-surface md:grid-cols-[280px_1fr]">
            <div className="aspect-square bg-surface-2 p-4">
              <Cover item={v.media[0]} />
            </div>
            <div className="flex flex-col gap-3 p-5">
              <p className="text-small font-semibold text-muted">{v.brand}</p>
              <h3 className="text-h2 text-ink">{v.nameEn || '—'}</h3>
              <p className="font-mono text-[13px] text-ink-2">{v.oemNumber}</p>
              <div className="flex flex-wrap gap-2 text-small">
                <span className="rounded-full border border-line px-3 py-1 text-ink-2">
                  {t(`enums.partCondition.${v.condition}`)}
                </span>
                <span className="rounded-full border border-line px-3 py-1 text-ink-2">
                  {t(`enums.partOrigin.${v.origin}`)}
                </span>
                <span className="rounded-full border border-line px-3 py-1 text-ink-2">
                  {v.universalFit
                    ? t('sell.part.universal')
                    : `${t('sell.part.fitments')}: ${v.fitments.length}`}
                </span>
              </div>
              <p className="text-h2 text-ink tabular-nums">
                {v.price
                  ? format.money({ amountMinor: toMinor(v.price, 'RWF'), currency: 'RWF' })
                  : '—'}
              </p>
              <p className="text-small text-muted">
                {t('sell.part.quantity')}: {v.quantity ?? 0}
              </p>
              <p className="rounded-tile bg-gold-soft px-4 py-3 text-small text-gold-ink">
                {t('sell.preview.review')}
              </p>
            </div>
          </article>
        </>
      ) : null}
    </WizardShell>
  )
}

export default function SellPartPage() {
  const t = useT()
  const { id } = useParams()
  usePageTitle(id ? t('sell.meta.editPart') : t('sell.meta.sellPart'))
  return (
    <SellerGate>
      <PartWizard key={id ?? 'new'} {...(id ? { editId: id } : {})} />
    </SellerGate>
  )
}
