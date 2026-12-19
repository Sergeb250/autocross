import { zodResolver } from '@hookform/resolvers/zod'
import { ExternalLinkIcon, LockIcon, StoreIcon } from 'lucide-react'
import { useId, useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { FormRow, FormSection } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { formatPhone, normalizeRwandaPhone } from '@/lib/contact'
import { useT, type TFunction } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useBusiness, useLocations, useUpdateBusiness } from '@/services/queries'
import type { BusinessView } from '@/services/seller-types'
import type { Weekday } from '@/types'
import { Combobox } from '@/features/sell/components/combobox-field'
import { useBusinessScope } from '../use-business-scope'

const WEEK: readonly Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/

function createSchema(t: TFunction) {
  const phone = z
    .string()
    .trim()
    .refine((value) => normalizeRwandaPhone(value) !== null, t('validation.phone'))
  return z
    .object({
      descriptionEn: z.string().max(2000, t('dashboard.business.descriptionInvalid')),
      descriptionRw: z.string().max(2000, t('dashboard.business.descriptionInvalid')),
      address: z.string().trim().min(3, t('dashboard.business.addressInvalid')).max(160, t('dashboard.business.addressInvalid')),
      locationId: z.string().min(1, t('validation.required')),
      hours: z.array(
        z
          .object({ day: z.enum(WEEK), open: z.boolean(), from: z.string(), to: z.string() })
          .refine(
            (row) => !row.open || (CLOCK.test(row.from) && CLOCK.test(row.to) && row.to > row.from),
            { message: t('dashboard.business.hoursInvalid'), path: ['to'] },
          ),
      ),
      phone,
      whatsapp: phone,
      channelCall: z.boolean(),
      channelWhatsapp: z.boolean(),
      tin: z
        .string()
        .trim()
        .refine((value) => value === '' || /^\d{9}$/.test(value), t('dashboard.business.tinInvalid')),
    })
    .refine((values) => values.channelCall || values.channelWhatsapp, {
      message: t('dashboard.business.channelsRequired'),
      path: ['channelWhatsapp'],
    })
}

type Values = z.input<ReturnType<typeof createSchema>>

function toValues(business: BusinessView): Values {
  return {
    descriptionEn: business.description.en ?? '',
    descriptionRw: business.description.rw ?? '',
    address: business.address,
    locationId: business.locationId,
    hours: WEEK.map((day) => {
      const row = business.hours.find((h) => h.day === day)
      return { day, open: Boolean(row), from: row?.open ?? '08:00', to: row?.close ?? '18:00' }
    }),
    phone: formatPhone(business.phone),
    whatsapp: formatPhone(business.whatsapp),
    channelCall: business.publicChannels.includes('call'),
    channelWhatsapp: business.publicChannels.includes('whatsapp'),
    tin: business.tin ?? '',
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  )
}

function BusinessForm({ business }: { business: BusinessView }) {
  const t = useT()
  const id = useId()
  const update = useUpdateBusiness()
  const locations = useLocations()
  const schema = useMemo(() => createSchema(t), [t])
  const defaults = useMemo(() => toValues(business), [business])
  const form = useForm<Values, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
    mode: 'onTouched',
  })
  const { errors, isDirty, isSubmitting } = form.formState
  const readOnly = !business.canManage
  const hours = useWatch({ control: form.control, name: 'hours' })

  const locationOptions = useMemo(
    () =>
      (locations.data ?? [])
        .map((location) => ({ value: location.id, label: location.displayName }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [locations.data],
  )

  const onSubmit = async (values: z.output<typeof schema>) => {
    try {
      const saved = await update.mutateAsync({
        id: business.id,
        patch: {
          description: { en: values.descriptionEn.trim(), rw: values.descriptionRw.trim() },
          address: values.address,
          locationId: values.locationId,
          hours: values.hours
            .filter((row) => row.open)
            .map((row) => ({ day: row.day, open: row.from, close: row.to })),
          phone: normalizeRwandaPhone(values.phone) ?? values.phone,
          whatsapp: normalizeRwandaPhone(values.whatsapp) ?? values.whatsapp,
          publicChannels: [
            ...(values.channelCall ? (['call'] as const) : []),
            ...(values.channelWhatsapp ? (['whatsapp'] as const) : []),
          ],
          tin: values.tin || null,
        },
      })
      form.reset(toValues(saved))
      toast.success(t('dashboard.business.saved'))
    } catch (error) {
      toast.error(t(apiErrorKey(error)))
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex min-w-0 flex-col gap-10">
      {readOnly ? (
        <p className="rounded-card border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
          {t('dashboard.business.readOnly')}
        </p>
      ) : null}
      <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-10">
        <FormSection
          id={`${id}-identity`}
          title={t('dashboard.business.sections.identity')}
          description={t('dashboard.business.sections.identityHint')}
        >
          <FormRow label={t('dashboard.business.logo')} hint={t('dashboard.business.logoHint')}>
            <span
              aria-hidden="true"
              className="flex size-16 items-center justify-center rounded-full bg-gold-50 text-xl font-semibold text-gold-700 ring-1 ring-gold-200 ring-inset"
            >
              {business.monogram}
            </span>
          </FormRow>
          <FormRow label={t('dashboard.business.name')} hint={t('dashboard.business.nameHint')}>
            <p className="flex min-h-10 items-center text-md font-medium text-ink [overflow-wrap:anywhere]">
              {business.name}
            </p>
          </FormRow>
          <FormRow label={t('dashboard.business.type')}>
            <div className="flex min-h-10 flex-wrap items-center gap-2">
              <Badge size="md">{t(`enums.businessType.${business.type}`)}</Badge>
              <Badge size="md" variant={business.verification.status === 'verified' ? 'success' : 'gray'} dot>
                {t(`enums.verificationStatus.${business.verification.status}`)}
              </Badge>
            </div>
          </FormRow>
        </FormSection>

        <FormSection
          id={`${id}-about`}
          title={t('dashboard.business.sections.about')}
          description={t('dashboard.business.sections.aboutHint')}
        >
          <FormRow
            label={t('dashboard.business.descriptionEn')}
            hint={t('dashboard.business.descriptionHint')}
            htmlFor={`${id}-en`}
          >
            <Textarea
              id={`${id}-en`}
              rows={4}
              aria-invalid={errors.descriptionEn ? true : undefined}
              aria-describedby={`${id}-en-error`}
              {...form.register('descriptionEn')}
            />
            <FieldError id={`${id}-en-error`} message={errors.descriptionEn?.message} />
          </FormRow>
          <FormRow label={t('dashboard.business.descriptionRw')} htmlFor={`${id}-rw`}>
            <Textarea
              id={`${id}-rw`}
              rows={4}
              aria-invalid={errors.descriptionRw ? true : undefined}
              aria-describedby={`${id}-rw-error`}
              {...form.register('descriptionRw')}
            />
            <FieldError id={`${id}-rw-error`} message={errors.descriptionRw?.message} />
          </FormRow>
        </FormSection>

        <FormSection
          id={`${id}-location`}
          title={t('dashboard.business.sections.location')}
          description={t('dashboard.business.sections.locationHint')}
        >
          <FormRow
            label={t('dashboard.ui.address')}
            hint={t('dashboard.business.addressHint')}
            htmlFor={`${id}-address`}
            required
          >
            <Input
              id={`${id}-address`}
              autoComplete="street-address"
              aria-invalid={errors.address ? true : undefined}
              aria-describedby={`${id}-address-error`}
              {...form.register('address')}
            />
            <FieldError id={`${id}-address-error`} message={errors.address?.message} />
          </FormRow>
          <FormRow label={t('dashboard.business.location')} htmlFor={`${id}-location-field`} required>
            <Controller
              control={form.control}
              name="locationId"
              render={({ field }) => (
                <Combobox
                  id={`${id}-location-field`}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                  disabled={readOnly}
                  invalid={Boolean(errors.locationId)}
                  describedBy={`${id}-location-error`}
                  options={locationOptions}
                  placeholder={t('dashboard.business.locationChoose')}
                  searchPlaceholder={t('dashboard.business.locationSearch')}
                  emptyText={t('dashboard.business.locationNone')}
                />
              )}
            />
            <FieldError id={`${id}-location-error`} message={errors.locationId?.message} />
          </FormRow>
          <FormRow label={t('dashboard.business.hours')} hint={t('dashboard.business.hoursHint')}>
            <ul className="flex flex-col divide-y divide-line rounded-lg border border-line">
              {WEEK.map((day, index) => {
                const open = hours[index]?.open ?? false
                const error = errors.hours?.[index]?.to?.message
                return (
                  <li key={day} className="flex flex-col gap-2 px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <Controller
                        control={form.control}
                        name={`hours.${index}.open`}
                        render={({ field }) => (
                          <span className="flex w-36 items-center gap-3">
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              aria-label={t('dashboard.business.dayAria', {
                                day: t(`enums.weekday.${day}`),
                              })}
                            />
                            <span className="text-sm font-medium text-ink-2">
                              {t(`enums.weekday.${day}`)}
                            </span>
                          </span>
                        )}
                      />
                      {open ? (
                        <span className="flex flex-wrap items-center gap-2">
                          <Input
                            type="time"
                            inputSize="sm"
                            className="w-28"
                            aria-label={`${t(`enums.weekday.${day}`)} · ${t('dashboard.business.opens')}`}
                            {...form.register(`hours.${index}.from`)}
                          />
                          <span aria-hidden="true" className="text-ink-3">
                            –
                          </span>
                          <Input
                            type="time"
                            inputSize="sm"
                            className="w-28"
                            aria-invalid={error ? true : undefined}
                            aria-label={`${t(`enums.weekday.${day}`)} · ${t('dashboard.business.closes')}`}
                            {...form.register(`hours.${index}.to`)}
                          />
                        </span>
                      ) : (
                        <span className="text-sm text-ink-3">{t('common.closed')}</span>
                      )}
                    </div>
                    {error ? (
                      <p role="alert" className="text-sm text-danger">
                        {error}
                      </p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </FormRow>
        </FormSection>

        <FormSection
          id={`${id}-contact`}
          title={t('dashboard.business.sections.contact')}
          description={t('dashboard.business.sections.contactHint')}
        >
          <FormRow label={t('dashboard.business.phone')} htmlFor={`${id}-phone`} required>
            <Input
              id={`${id}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={`${id}-phone-error`}
              {...form.register('phone')}
            />
            <FieldError id={`${id}-phone-error`} message={errors.phone?.message} />
          </FormRow>
          <FormRow label={t('dashboard.business.whatsapp')} htmlFor={`${id}-whatsapp`} required>
            <Input
              id={`${id}-whatsapp`}
              type="tel"
              inputMode="tel"
              aria-invalid={errors.whatsapp ? true : undefined}
              aria-describedby={`${id}-whatsapp-error`}
              {...form.register('whatsapp')}
            />
            <FieldError id={`${id}-whatsapp-error`} message={errors.whatsapp?.message} />
          </FormRow>
          <FormRow label={t('dashboard.ui.channels')} hint={t('dashboard.business.channelsHint')}>
            <div className="flex flex-col gap-3">
              {(
                [
                  ['channelCall', 'dashboard.business.channelCall'],
                  ['channelWhatsapp', 'dashboard.business.channelWhatsapp'],
                ] as const
              ).map(([name, label]) => (
                <Controller
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-medium text-ink-2">
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                      {t(label)}
                    </label>
                  )}
                />
              ))}
              <FieldError id={`${id}-channels-error`} message={errors.channelWhatsapp?.message} />
            </div>
          </FormRow>
        </FormSection>

        <FormSection
          id={`${id}-private`}
          title={
            <span className="flex items-center gap-2">
              <LockIcon aria-hidden="true" strokeWidth={2} className="size-4 text-gold-600" />
              {t('dashboard.business.sections.private')}
            </span>
          }
          description={t('dashboard.business.sections.privateHint')}
        >
          <FormRow
            label={t('dashboard.business.tin')}
            hint={t('dashboard.business.tinHint')}
            htmlFor={`${id}-tin`}
          >
            <Input
              id={`${id}-tin`}
              inputMode="numeric"
              autoComplete="off"
              maxLength={9}
              className="font-mono tabular-nums sm:max-w-48"
              aria-invalid={errors.tin ? true : undefined}
              aria-describedby={`${id}-tin-error`}
              {...form.register('tin')}
            />
            <FieldError id={`${id}-tin-error`} message={errors.tin?.message} />
          </FormRow>
        </FormSection>
      </fieldset>
      {readOnly ? null : (
        <div
          className={cn(
            'flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end',
          )}
        >
          <Button
            type="button"
            variant="secondary"
            disabled={!isDirty || isSubmitting}
            onClick={() => form.reset(defaults)}
          >
            {t('dashboard.business.discard')}
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            {t('common.saveChanges')}
          </Button>
        </div>
      )}
    </form>
  )
}

export default function BusinessProfilePage() {
  const t = useT()
  const current = useBusinessScope()
  const query = useBusiness(current?.id)

  if (!current) {
    return (
      <PortalPage title="dashboard.meta.business">
        <EmptyState
          icon={StoreIcon}
          title={t('dashboard.business.individualTitle')}
          body={t('dashboard.business.individualBody')}
          actions={
            <Button asChild variant="secondary">
              <Link to="/account">{t('dashboard.business.goAccount')}</Link>
            </Button>
          }
        />
      </PortalPage>
    )
  }

  return (
    <PortalPage
      title="dashboard.meta.business"
      description={t('dashboard.business.description')}
      actions={
        <Button asChild variant="secondary">
          <Link to={`/sellers/${current.slug}`}>
            <ExternalLinkIcon aria-hidden="true" />
            {t('dashboard.business.viewPublic')}
          </Link>
        </Button>
      }
      queries={[query]}
    >
      {query.data ? <BusinessForm key={query.data.id} business={query.data} /> : null}
    </PortalPage>
  )
}
