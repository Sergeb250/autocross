import { useAdminAccess } from '../components/use-admin-access'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Choice, Decision, Field, PortalPage, Records, Row } from '@/components/data/portal'
import { Input } from '@/components/ui/input'
import { useT, useLocale } from '@/lib/i18n'
import {
  useAdminMakes,
  useAdminModels,
  useAdminVariants,
  useAdminPartCatalog,
  useAdminPartCategories,
  useSaveMake,
  useSaveModel,
  useSaveVariant,
  useSavePartCategory,
  useSavePartCatalogEntry,
} from '@/services/queries'
import {
  BODY_TYPES,
  DRIVES,
  FUELS,
  TRANSMISSIONS,
  type VehicleModel,
  type VehicleVariant,
  type BodyType,
  type Drive,
  type Fuel,
  type Transmission,
  type PartCategory,
  type PartCatalogEntry,
} from '@/types'

export default function CataloguePage() {
  const t = useT(),
    [tab, setTab] = useState('cars')
  return (
    <PortalPage
      title="admin.meta.catalogue"
      actions={
        <Choice
          label={t('admin.meta.catalogue')}
          options={[
            ['cars', t('nav.cars')],
            ['categories', t('admin.ui.categories')],
            ['products', t('admin.ui.products')],
          ]}
          value={tab}
          onChange={(e) => setTab(e.target.value)}
        />
      }
    >
      {tab === 'cars' ? <Vehicles /> : <Products categories={tab === 'categories'} />}
    </PortalPage>
  )
}
function Vehicles() {
  const allowed = useAdminAccess().can('catalogue.edit')
  const t = useT(),
    [make, setMake] = useState(''),
    [model, setModel] = useState('')
  const makes = useAdminMakes(),
    models = useAdminModels(make),
    variants = useAdminVariants(model)
  const save = useSaveMake(),
    saveModel = useSaveModel(),
    saveVariant = useSaveVariant()
  const query = model ? variants : make ? models : makes
  const editMake = (m?: { id: string; name: string }) => (
    <Decision
      label={m ? t('common.edit') : t('admin.ui.add')}
      title={t('filters.make')}
      submit={(d) => save.mutateAsync({ id: m?.id, name: String(d.get('name')) })}
    >
      <Field label={t('admin.ui.name')}>
        <Input name="name" defaultValue={m?.name} required />
      </Field>
    </Decision>
  )
  const editModel = (m?: VehicleModel) => (
    <Decision
      label={m ? t('common.edit') : t('admin.ui.add')}
      title={t('filters.model')}
      submit={(d) =>
        saveModel.mutateAsync({
          id: m?.id,
          makeId: make,
          name: String(d.get('name')),
          generation: String(d.get('gen')),
          bodyType: d.get('body') as BodyType,
          startYear: Number(d.get('start')),
          endYear: d.get('end') ? Number(d.get('end')) : null,
        })
      }
    >
      <Field label={t('admin.ui.name')}>
        <Input name="name" defaultValue={m?.name} required />
      </Field>
      <Field label={t('filters.generation')}>
        <Input name="gen" defaultValue={m?.generation} required />
      </Field>
      <Field label={t('admin.ui.year')}>
        <Input
          name="start"
          type="number"
          min={1950}
          max={2100}
          defaultValue={m?.startYear}
          required
        />
      </Field>
      <Field label={t('admin.ui.last')}>
        <Input name="end" type="number" min={1950} max={2100} defaultValue={m?.endYear ?? ''} />
      </Field>
      <Field label={t('filters.body')}>
        <Choice
          label={t('filters.body')}
          name="body"
          defaultValue={m?.bodyType}
          options={BODY_TYPES.map((v) => [v, t(`enums.body.${v}`)])}
        />
      </Field>
    </Decision>
  )
  const editVariant = (v?: VehicleVariant) => (
    <Decision
      label={v ? t('common.edit') : t('admin.ui.add')}
      title={t('admin.ui.variants')}
      submit={(d) =>
        saveVariant.mutateAsync({
          id: v?.id,
          modelId: model,
          trim: String(d.get('trim')),
          fuel: d.get('fuel') as Fuel,
          drive: d.get('drive') as Drive,
          transmission: d.get('transmission') as Transmission,
          engineCc: d.get('cc') ? Number(d.get('cc')) : null,
          engineCode: String(d.get('code')) || undefined,
        })
      }
    >
      <Field label={t('filters.trim')}>
        <Input required name="trim" defaultValue={v?.trim} />
      </Field>
      <Field label={t('admin.ui.engine')}>
        <Input name="cc" type="number" min={500} max={10000} defaultValue={v?.engineCc ?? ''} />
      </Field>
      <Field label={t('filters.engine') + ' · ID'}>
        <Input name="code" defaultValue={v?.engineCode} />
      </Field>
      <Field label={t('filters.fuel')}>
        <Choice
          label={t('filters.fuel')}
          name="fuel"
          defaultValue={v?.fuel}
          options={FUELS.map((x) => [x, t(`enums.fuel.${x}`)])}
        />
      </Field>
      <Field label={t('filters.drive')}>
        <Choice
          label={t('filters.drive')}
          name="drive"
          defaultValue={v?.drive}
          options={DRIVES.map((x) => [x, t(`enums.drive.${x}`)])}
        />
      </Field>
      <Field label={t('filters.transmission')}>
        <Choice
          label={t('filters.transmission')}
          name="transmission"
          defaultValue={v?.transmission}
          options={TRANSMISSIONS.map((x) => [x, t(`enums.transmission.${x}`)])}
        />
      </Field>
    </Decision>
  )
  if (query.isError) return <Button onClick={() => query.refetch()}>{t('common.retry')}</Button>
  if (query.isPending) return <p>{t('common.loading')}</p>
  const back = (
    <Button size="sm" variant="ghost" onClick={() => (model ? setModel('') : setMake(''))}>
      ← {t('common.back')}
    </Button>
  )
  if (model)
    return (
      <Records
        key={model}
        title={models.data?.find((m) => m.id === model)?.label}
        items={variants.data ?? []}
        search={(v) => v.trim + ' ' + v.engineCode}
        tools={
          <>
            {back}
            {allowed && editVariant()}
          </>
        }
        render={(v) => (
          <Row
            key={v.id}
            title={v.trim}
            sub={[
              v.engineCode,
              t(`enums.fuel.${v.fuel}`),
              t(`enums.transmission.${v.transmission}`),
            ]
              .filter(Boolean)
              .join(' · ')}
          >
            {allowed && editVariant(v)}
          </Row>
        )}
      />
    )
  if (make)
    return (
      <Records
        key={make}
        title={makes.data?.find((m) => m.id === make)?.name}
        items={models.data ?? []}
        search={(m) => m.label}
        tools={
          <>
            {back}
            {allowed && editModel()}
          </>
        }
        render={(m) => (
          <Row key={m.id} title={m.label}>
            <Button size="sm" variant="ghost" onClick={() => setModel(m.id)}>
              {t('admin.ui.variants')} ({m.variants})
            </Button>
            {allowed && editModel(m)}
          </Row>
        )}
      />
    )
  return (
    <Records
      title={t('admin.ui.makes')}
      items={makes.data ?? []}
      search={(m) => m.name}
      tools={allowed && editMake()}
      render={(m) => (
        <Row key={m.id} title={m.name} sub={m.publishedCars + ' ' + t('nav.cars')}>
          <Button size="sm" variant="ghost" onClick={() => setMake(m.id)}>
            {t('admin.ui.models')} ({m.models})
          </Button>
          {allowed && editMake(m)}
        </Row>
      )}
    />
  )
}
function Products({ categories }: { categories: boolean }) {
  const allowed = useAdminAccess().can('catalogue.edit')
  const t = useT(),
    locale = useLocale(),
    cats = useAdminPartCategories(),
    products = useAdminPartCatalog()
  const category = useSavePartCategory(),
    entry = useSavePartCatalogEntry()
  const query = categories ? cats : products
  if (cats.isError || query.isError)
    return (
      <Button
        onClick={() => {
          cats.refetch()
          query.refetch()
        }}
      >
        {t('common.retry')}
      </Button>
    )
  if (cats.isPending || query.isPending) return <p>{t('common.loading')}</p>
  const edit = (p?: PartCategory | PartCatalogEntry) => {
    const product = p && 'brand' in p ? p : undefined,
      cat = p && 'parentId' in p ? p : undefined
    return (
      <Decision
        label={p ? t('common.edit') : t('admin.ui.add')}
        title={t(categories ? 'admin.ui.categories' : 'admin.ui.products')}
        submit={(d) => {
          const name = { en: String(d.get('en')), rw: String(d.get('rw')) },
            id = String(d.get('category'))
          return categories
            ? category.mutateAsync({ id: cat?.id, name, parentId: id || null })
            : entry.mutateAsync({
                id: product?.id,
                name,
                categoryId: id,
                subcategoryId: id === product?.categoryId ? product.subcategoryId : undefined,
                brand: String(d.get('brand')),
                oemNumber: String(d.get('oem')),
              })
        }}
      >
        {(['en', 'rw'] as const).map((l) => (
          <Field key={l} label={t('admin.ui.name') + ' · ' + l.toUpperCase()}>
            <Input name={l} required defaultValue={p?.name[l]} />
          </Field>
        ))}
        <Field label={t('admin.ui.categories')}>
          <Choice
            label={t('admin.ui.categories')}
            required={!categories}
            name="category"
            defaultValue={cat?.parentId ?? product?.categoryId ?? ''}
            options={[
              ['', categories ? t('common.none') : t('dashboard.ui.select')],
              ...cats.data
                .filter((c) => !c.parentId && c.id !== cat?.id)
                .map((c) => [c.id, c.name[locale]] as const),
            ]}
          />
        </Field>
        {!categories && (
          <>
            <Field label={t('admin.ui.brand')}>
              <Input required name="brand" defaultValue={product?.brand} />
            </Field>
            <Field label="OEM">
              <Input required name="oem" defaultValue={product?.oemNumber} />
            </Field>
          </>
        )}
      </Decision>
    )
  }
  return categories ? (
    <Records
      key="categories"
      items={cats.data}
      tools={allowed && edit()}
      search={(c) => c.name.en + ' ' + c.name.rw}
      render={(c) => (
        <Row
          key={c.id}
          title={c.name[locale]}
          sub={cats.data.find((parent) => parent.id === c.parentId)?.name[locale]}
        >
          {allowed && edit(c)}
        </Row>
      )}
    />
  ) : (
    <Records
      key="products"
      items={products.data ?? []}
      tools={allowed && edit()}
      search={(p) => [p.name.en, p.name.rw, p.brand, p.oemNumber].join(' ')}
      render={(p) => (
        <Row key={p.id} title={p.name[locale] ?? p.name.en} sub={p.brand + ' · ' + p.oemNumber}>
          {allowed && edit(p)}
        </Row>
      )}
    />
  )
}
