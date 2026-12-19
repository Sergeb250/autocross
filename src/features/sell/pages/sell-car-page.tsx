import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { ErrorState } from '@/components/feedback/error-state'
import { COLOUR_FAMILY_HEX } from '@/components/filters/colour-families'
import { ListingImage } from '@/components/media'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useLocale, useT } from '@/lib/i18n'
import { toMajor, toMinor } from '@/lib/money'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey } from '@/services/api'
import {
  useCreateCar,
  useLocations,
  useMakes,
  useMediaSrc,
  useModelYears,
  useModels,
  useMyListing,
  useSubmitListing,
  useUpdateCar,
  useVariants,
} from '@/services/queries'
import type { CarFieldsInput } from '@/services/schemas'
import { useAppStore } from '@/store/app-store'
import {
  COLOUR_FAMILIES,
  type ColourFamily,
  type Currency,
  type Media,
  type MediaKind,
} from '@/types'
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
import { BusinessField } from '../components/business-field'
import { PhotoStep } from '../components/photo-step'
import { SellerGate } from '../components/seller-gate'
import { useWizard } from '../components/use-wizard'
import { StepTitle, WizardShell } from '../components/wizard-shell'

const STEP_KEYS = ['vehicle', 'specs', 'price', 'history', 'photos', 'location', 'preview'] as const
const CAR_KINDS: readonly MediaKind[] = ['exterior', 'interior', 'engine', 'odometer']
const VIN = /^[A-HJ-NPR-Z0-9]{17}$/

interface CarValues extends Record<string, unknown> {
  businessId?: string
  title: string
  makeId: string
  modelId: string
  year: number | null
  variantId: string
  condition: 'new' | 'used'
  mileageKm: number | null
  doors: number | null
  seats: number | null
  extName: string
  extFamily: ColourFamily
  intName: string
  intFamily: ColourFamily
  amount: number | null
  currency: Currency
  negotiable: boolean
  financeAvailable: boolean
  tradeInAccepted: boolean
  originCountry: string
  importStatus: 'locally_used' | 'imported_used' | 'new_import'
  customsCleared: boolean
  accidentHistory: 'none_reported' | 'minor_repaired' | 'major_repaired' | 'unknown'
  serviceHistory: 'full_dealer' | 'full_independent' | 'partial' | 'none'
  previousOwners: number | null
  vin: string
  plate: string
  descEn: string
  descRw: string
  issuesEn: string
  media: Media[]
  locationId: string
  viewingLocation: string
}

const INITIAL: CarValues = {
  title: '',
  makeId: '',
  modelId: '',
  year: null,
  variantId: '',
  condition: 'used',
  mileageKm: null,
  doors: 5,
  seats: 5,
  extName: '',
  extFamily: 'white',
  intName: '',
  intFamily: 'black',
  amount: null,
  currency: 'RWF',
  negotiable: true,
  financeAvailable: false,
  tradeInAccepted: false,
  originCountry: 'JP',
  importStatus: 'imported_used',
  customsCleared: true,
  accidentHistory: 'none_reported',
  serviceHistory: 'partial',
  previousOwners: 1,
  vin: '',
  plate: '',
  descEn: '',
  descRw: '',
  issuesEn: '',
  media: [],
  locationId: '',
  viewingLocation: '',
}

type T = ReturnType<typeof useT>

function validate(step: number, v: CarValues, t: T): Errors {
  const e: Errors = {}
  const req = t('sell.validation.required')
  if (step === 0) {
    if (!v.makeId) e.makeId = req
    if (!v.modelId) e.modelId = req
    if (!v.year) e.year = req
    if (!v.variantId) e.variantId = req
  } else if (step === 1) {
    if (v.mileageKm === null) e.mileageKm = req
    else if (v.mileageKm > 2_000_000) e.mileageKm = t('sell.validation.max', { max: '2,000,000' })
    if (!v.doors || v.doors < 2 || v.doors > 6) e.doors = t('sell.validation.min', { min: 2 })
    if (!v.seats || v.seats < 1 || v.seats > 60) e.seats = t('sell.validation.min', { min: 1 })
    if (!v.extName.trim()) e.extName = req
    if (!v.intName.trim()) e.intName = req
  } else if (step === 2) {
    if (!v.amount || v.amount < 1) e.amount = req
  } else if (step === 3) {
    if (v.previousOwners === null) e.previousOwners = req
    if (v.vin.trim() && !VIN.test(v.vin.trim().toUpperCase())) e.vin = t('sell.validation.vin')
    if (v.plate.trim() && !/^[A-Z0-9 -]{4,12}$/i.test(v.plate.trim()))
      e.plate = t('sell.validation.plate')
    if (v.descEn.trim().length < 20 && v.descRw.trim().length < 20)
      e.descEn = t('sell.validation.description')
  } else if (step === 4) {
    if (v.media.length < 4) e.media = t('sell.photos.tooFew', { count: 4 })
  } else if (step === 5) {
    if (!v.locationId) e.locationId = req
    if (v.viewingLocation.trim().length < 2) e.viewingLocation = req
  }
  return e
}

function toInput(v: CarValues): CarFieldsInput {
  return {
    variantId: v.variantId,
    year: v.year ?? 0,
    condition: v.condition,
    mileageKm: v.mileageKm ?? 0,
    doors: v.doors ?? 5,
    seats: v.seats ?? 5,
    exteriorColour: {
      name: v.extName.trim(),
      hex: COLOUR_FAMILY_HEX[v.extFamily],
      family: v.extFamily,
    },
    interiorColour: {
      name: v.intName.trim(),
      hex: COLOUR_FAMILY_HEX[v.intFamily],
      family: v.intFamily,
    },
    price: { amountMinor: toMinor(v.amount ?? 0, v.currency), currency: v.currency },
    negotiable: v.negotiable,
    financeAvailable: v.financeAvailable,
    tradeInAccepted: v.tradeInAccepted,
    originCountry: v.originCountry,
    importStatus: v.importStatus,
    customsCleared: v.customsCleared,
    accidentHistory: v.accidentHistory,
    serviceHistory: v.serviceHistory,
    previousOwners: v.previousOwners ?? 0,
    vinPrivate: v.vin.trim().toUpperCase(),
    plateNumberPrivate: v.plate.trim().toUpperCase(),
    description: { en: v.descEn.trim(), rw: v.descRw.trim() },
    knownIssues: { en: v.issuesEn.trim() },
    media: v.media.map((m, i) => ({
      id: m.id,
      url: m.url,
      kind: m.kind,
      alt: m.alt,
      sortOrder: i,
      width: m.width,
      height: m.height,
    })),
    locationId: v.locationId,
    viewingLocation: v.viewingLocation.trim(),
  } as CarFieldsInput
}

function Cover({ item }: { item: Media | undefined }) {
  const { src } = useMediaSrc(item ?? null)
  if (!item) return <ListingImage media={null} />
  return src ? <img src={src} alt={item.alt} className="size-full object-cover" /> : null
}

function CarWizard({ editId }: { editId?: string }) {
  const t = useT()
  const locale = useLocale()
  const format = useFormat()
  const role = useAppStore((s) => s.session.role)
  const [params] = useSearchParams()
  const w = useWizard<CarValues>({
    listingType: 'car',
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

  const editing = useMyListing(editId ? { listingType: 'car', listingId: editId } : null)
  const loaded = useRef(false)
  useEffect(() => {
    const car = editing.data
    if (!car || loaded.current || w.draftId) return
    loaded.current = true
    w.reset({
      ...INITIAL,
      title: car.title,
      makeId: car.vehicle.make.id,
      modelId: car.vehicle.model.id,
      year: car.year,
      variantId: car.vehicle.variant.id,
      condition: car.condition,
      mileageKm: car.mileageKm,
      doors: car.doors,
      seats: car.seats,
      extName: car.exteriorColour.name,
      extFamily: car.exteriorColour.family,
      intName: car.interiorColour.name,
      intFamily: car.interiorColour.family,
      amount: toMajor(car.price),
      currency: car.price.currency,
      negotiable: car.negotiable,
      financeAvailable: car.financeAvailable,
      tradeInAccepted: car.tradeInAccepted,
      originCountry: car.originCountry,
      importStatus: car.importStatus,
      customsCleared: car.customsCleared,
      accidentHistory: car.accidentHistory,
      serviceHistory: car.serviceHistory,
      previousOwners: car.previousOwners,
      vin: car.vinPrivate ?? '',
      plate: car.plateNumberPrivate ?? '',
      descEn: car.description.en ?? '',
      descRw: car.description.rw ?? '',
      issuesEn: car.knownIssues.en ?? '',
      media: car.media,
      locationId: car.locationId,
      viewingLocation: car.viewingLocation,
    })
  }, [editing.data, w])

  const makes = useMakes()
  const models = useModels(v.makeId || null)
  const years = useModelYears(v.modelId || null)
  const variants = useVariants(v.modelId || null)
  const locations = useLocations()
  const create = useCreateCar()
  const update = useUpdateCar()
  const submit = useSubmitListing()

  const makeName = makes.data?.find((m) => m.id === v.makeId)?.name ?? ''
  const model = models.data?.find((m) => m.id === v.modelId)
  const variant = variants.data?.find((x) => x.id === v.variantId)
  const autoTitle = [makeName, model?.name, variant?.trim].filter(Boolean).join(' ')
  useEffect(() => {
    if (autoTitle && autoTitle !== v.title) w.patch({ title: autoTitle })
  }, [autoTitle, v.title, w])

  const steps = STEP_KEYS.map((k) => t(`sell.steps.${k}`))
  const enumOptions = <K extends string>(prefix: string, keys: readonly K[]) =>
    keys.map((k) => ({ value: k, label: t(`${prefix}.${k}` as never) }))
  const countries = useMemo(() => countryOptions(locale), [locale])
  const locationOptions = useMemo(
    () =>
      (locations.data ?? [])
        .map((l) => ({ value: l.id, label: l.displayName }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [locations.data],
  )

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
      const input = toInput(v)
      const draftOpt = w.draftId ? { draftId: w.draftId } : {}
      const saved = editId
        ? await update.mutateAsync({ id: editId, patch: input, ...draftOpt })
        : await create.mutateAsync({
            input: v.businessId ? { ...input, businessId: v.businessId } : input,
            ...draftOpt,
          })
      let status = saved.status
      if (status === 'draft' || status === 'changes_requested' || status === 'expired') {
        const submitted = await submit.mutateAsync({ listingType: 'car', listingId: saved.id })
        status = submitted.status
      }
      const title = `${saved.title} ${saved.year}`
      const href = status === 'published' ? `/cars/${saved.slug}` : undefined
      setDone({
        title,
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
    <K extends keyof CarValues>(key: K) =>
    (value: CarValues[K]) =>
      w.patch({ [key]: value } as Partial<CarValues>)

  return (
    <WizardShell
      title={editId ? t('sell.meta.editCar') : t('sell.meta.sellCar')}
      steps={steps}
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
          <StepTitle title={t('sell.steps.vehicle')} />
          {!editId && (
            <BusinessField
              value={v.businessId ?? ''}
              onChange={(businessId) => w.patch({ businessId })}
            />
          )}
          <FieldGrid>
            <SelectField
              label={t('sell.car.make')}
              value={v.makeId}
              placeholder={t('sell.car.chooseMake')}
              options={(makes.data ?? []).map((m) => ({ value: m.id, label: m.name }))}
              error={errors.makeId}
              onChange={(makeId) => w.patch({ makeId, modelId: '', year: null, variantId: '' })}
            />
            <SelectField
              label={t('sell.car.model')}
              value={v.modelId}
              placeholder={t('sell.car.chooseModel')}
              disabled={!v.makeId}
              options={(models.data ?? []).map((m) => ({ value: m.id, label: m.label }))}
              error={errors.modelId}
              onChange={(modelId) => w.patch({ modelId, year: null, variantId: '' })}
            />
            <SelectField
              label={t('sell.car.year')}
              value={v.year ? String(v.year) : ''}
              placeholder={t('sell.car.chooseYear')}
              disabled={!v.modelId}
              options={(years.data ?? []).map((y) => ({ value: String(y), label: String(y) }))}
              error={errors.year}
              onChange={(y) => w.patch({ year: Number(y) })}
            />
            <SelectField
              label={t('sell.car.trim')}
              value={v.variantId}
              placeholder={t('sell.car.chooseTrim')}
              disabled={!v.modelId}
              options={(variants.data ?? []).map((x) => ({
                value: x.id,
                label: [
                  x.trim,
                  x.engineCc ? format.cc(x.engineCc) : null,
                  t(`enums.fuel.${x.fuel}`),
                  t(`enums.transmission.${x.transmission}`),
                ]
                  .filter(Boolean)
                  .join(' · '),
              }))}
              error={errors.variantId}
              onChange={set('variantId')}
            />
          </FieldGrid>
          <div className="mt-5">
            <ChoicePills
              label={t('sell.car.condition')}
              value={v.condition}
              onChange={(c) => w.patch({ condition: c as CarValues['condition'] })}
              options={enumOptions('enums.condition', ['used', 'new'] as const)}
            />
          </div>
        </>
      ) : null}

      {w.step === 1 ? (
        <>
          <StepTitle title={t('sell.steps.specs')} />
          <FieldGrid>
            <NumberField
              label={t('sell.car.mileage')}
              value={v.mileageKm}
              onChange={set('mileageKm')}
              error={errors.mileageKm}
            />
            <div className="grid grid-cols-2 gap-4">
              <NumberField
                label={t('sell.car.doors')}
                value={v.doors}
                onChange={set('doors')}
                error={errors.doors}
              />
              <NumberField
                label={t('sell.car.seats')}
                value={v.seats}
                onChange={set('seats')}
                error={errors.seats}
              />
            </div>
            <TextField
              label={t('sell.car.exterior')}
              hint={t('sell.car.colourNameHint')}
              value={v.extName}
              onChange={set('extName')}
              error={errors.extName}
            />
            <SelectField
              label={t('sell.car.exterior')}
              value={v.extFamily}
              options={enumOptions('enums.colourFamily', COLOUR_FAMILIES)}
              onChange={(f) => w.patch({ extFamily: f as ColourFamily })}
            />
            <TextField
              label={t('sell.car.interior')}
              hint={t('sell.car.interiorNameHint')}
              value={v.intName}
              onChange={set('intName')}
              error={errors.intName}
            />
            <SelectField
              label={t('sell.car.interior')}
              value={v.intFamily}
              options={enumOptions('enums.colourFamily', COLOUR_FAMILIES)}
              onChange={(f) => w.patch({ intFamily: f as ColourFamily })}
            />
          </FieldGrid>
        </>
      ) : null}

      {w.step === 2 ? (
        <>
          <StepTitle title={t('sell.steps.price')} />
          <FieldGrid>
            <NumberField
              label={t('sell.car.amount')}
              value={v.amount}
              onChange={set('amount')}
              error={errors.amount}
            />
            <ChoicePills
              label={t('sell.car.currency')}
              value={v.currency}
              onChange={(c) => w.patch({ currency: c as Currency })}
              options={[
                { value: 'RWF', label: 'RWF' },
                { value: 'USD', label: 'USD' },
              ]}
            />
          </FieldGrid>
          {v.amount ? (
            <p className="mt-3 text-h3 text-ink tabular-nums">
              {format.money({ amountMinor: toMinor(v.amount, v.currency), currency: v.currency })}
            </p>
          ) : null}
          <div className="mt-5 flex flex-col gap-3">
            <SwitchRow
              label={t('sell.car.negotiable')}
              checked={v.negotiable}
              onChange={set('negotiable')}
            />
            <SwitchRow
              label={t('sell.car.finance')}
              checked={v.financeAvailable}
              onChange={set('financeAvailable')}
            />
            <SwitchRow
              label={t('sell.car.tradeIn')}
              checked={v.tradeInAccepted}
              onChange={set('tradeInAccepted')}
            />
          </div>
        </>
      ) : null}

      {w.step === 3 ? (
        <>
          <StepTitle title={t('sell.steps.history')} />
          <FieldGrid>
            <SelectField
              label={t('sell.car.origin')}
              value={v.originCountry}
              options={countries}
              onChange={set('originCountry')}
            />
            <SelectField
              label={t('sell.car.importStatus')}
              value={v.importStatus}
              options={enumOptions('enums.importStatus', [
                'locally_used',
                'imported_used',
                'new_import',
              ] as const)}
              onChange={(x) => w.patch({ importStatus: x as CarValues['importStatus'] })}
            />
            <SelectField
              label={t('sell.car.accident')}
              value={v.accidentHistory}
              options={enumOptions('enums.accidentHistory', [
                'none_reported',
                'minor_repaired',
                'major_repaired',
                'unknown',
              ] as const)}
              onChange={(x) => w.patch({ accidentHistory: x as CarValues['accidentHistory'] })}
            />
            <SelectField
              label={t('sell.car.service')}
              value={v.serviceHistory}
              options={enumOptions('enums.serviceHistory', [
                'full_dealer',
                'full_independent',
                'partial',
                'none',
              ] as const)}
              onChange={(x) => w.patch({ serviceHistory: x as CarValues['serviceHistory'] })}
            />
            <NumberField
              label={t('sell.car.owners')}
              value={v.previousOwners}
              onChange={set('previousOwners')}
              error={errors.previousOwners}
            />
            <div className="flex items-end">
              <div className="w-full">
                <SwitchRow
                  label={t('sell.car.customs')}
                  checked={v.customsCleared}
                  onChange={set('customsCleared')}
                />
              </div>
            </div>
            <TextField
              label={t('sell.car.vin')}
              hint={`${t('sell.car.vinHint')}. ${t('sell.wizard.privateHint')}`}
              private
              mono
              value={v.vin}
              onChange={(x) => w.patch({ vin: x.toUpperCase() })}
              error={errors.vin}
            />
            <TextField
              label={t('sell.car.plate')}
              hint={t('sell.car.plateHint')}
              private
              mono
              value={v.plate}
              onChange={(x) => w.patch({ plate: x.toUpperCase() })}
              error={errors.plate}
            />
          </FieldGrid>
          <div className="mt-5 flex flex-col gap-5">
            <TextAreaField
              label={t('sell.car.description')}
              hint={t('sell.car.descriptionHint')}
              value={v.descEn}
              onChange={set('descEn')}
              error={errors.descEn}
            />
            <TextAreaField
              label={t('sell.car.descriptionRw')}
              optional
              value={v.descRw}
              onChange={set('descRw')}
            />
            <TextAreaField
              label={t('sell.car.knownIssues')}
              optional
              rows={2}
              value={v.issuesEn}
              onChange={set('issuesEn')}
            />
          </div>
        </>
      ) : null}

      {w.step === 4 ? (
        <>
          <StepTitle title={t('sell.photos.title')} />
          <PhotoStep
            value={v.media}
            onChange={(media) => w.patch({ media })}
            kinds={CAR_KINDS}
            min={4}
            max={20}
            hint={t('sell.photos.hintCar')}
            error={errors.media}
          />
        </>
      ) : null}

      {w.step === 5 ? (
        <>
          <StepTitle title={t('sell.car.location')} />
          <FieldGrid>
            <SelectField
              label={t('sell.steps.location')}
              value={v.locationId}
              options={locationOptions}
              onChange={set('locationId')}
              error={errors.locationId}
            />
            <TextField
              label={t('sell.car.viewingLocation')}
              hint={t('sell.car.viewingHint')}
              value={v.viewingLocation}
              onChange={set('viewingLocation')}
              error={errors.viewingLocation}
            />
          </FieldGrid>
        </>
      ) : null}

      {w.step === 6 ? (
        <>
          <StepTitle title={t('sell.preview.title')} body={t('sell.preview.body')} />
          <article className="overflow-hidden rounded-card border border-line bg-surface">
            <div className="aspect-[4/3] bg-surface-2 md:aspect-[16/9]">
              <Cover item={v.media[0]} />
            </div>
            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-h2 text-ink">
                    {v.title} {v.year}
                  </h3>
                  <p className="text-small text-muted">
                    {[
                      t(`enums.condition.${v.condition}`),
                      locationOptions.find((l) => l.value === v.locationId)?.label,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <p className="text-h2 text-ink tabular-nums">
                  {v.amount
                    ? format.money({
                        amountMinor: toMinor(v.amount, v.currency),
                        currency: v.currency,
                      })
                    : '—'}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  [t('sell.car.mileage'), v.mileageKm !== null ? format.km(v.mileageKm) : '—'],
                  [
                    t('sell.car.trim'),
                    variant
                      ? [
                          variant.engineCc ? format.cc(variant.engineCc) : null,
                          t(`enums.fuel.${variant.fuel}`),
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : '—',
                  ],
                  [t('sell.car.exterior'), v.extName || '—'],
                  [t('sell.photos.title'), String(v.media.length)],
                ].map(([k, val]) => (
                  <div key={k} className="rounded-tile bg-surface-2 p-3">
                    <dt className="text-small text-muted">{k}</dt>
                    <dd className="text-body font-bold text-ink">{val}</dd>
                  </div>
                ))}
              </dl>
              {v.descEn ? <p className="text-body text-ink-2">{v.descEn}</p> : null}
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

export default function SellCarPage() {
  const t = useT()
  const { id } = useParams()
  usePageTitle(id ? t('sell.meta.editCar') : t('sell.meta.sellCar'))
  return (
    <SellerGate>
      <CarWizard key={id ?? 'new'} {...(id ? { editId: id } : {})} />
    </SellerGate>
  )
}
