import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm, type FieldErrors } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useT, type TFunction } from '@/lib/i18n'
import { sleep } from '@/lib/utils'
import { DevBlock } from './dev-ui-kit'
import { PROVINCES } from './sample-data'

/** Rwandan mobile numbers: 07 then 2, 3, 8 or 9, then 7 digits (spaces allowed). */
const RWANDA_MOBILE = /^07[2389]\d{7}$/

function createSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t('validation.minLength', { count: 2 })),
    phone: z
      .string()
      .transform((value) => value.replace(/\s+/g, ''))
      .refine((value) => RWANDA_MOBILE.test(value), t('validation.phone')),
    district: z.string().min(1, t('validation.required')),
    message: z.string().max(500, t('validation.maxLength', { count: 500 })),
    shareNumber: z.boolean(),
  })
}

type ContactValues = z.input<ReturnType<typeof createSchema>>

const DEFAULT_VALUES: ContactValues = {
  name: 'Aline Uwase',
  phone: '0781 23',
  district: '',
  message: '',
  shareNumber: true,
}

function FormBlock() {
  const t = useT()
  const schema = React.useMemo(() => createSchema(t), [t])
  // shown invalid on load so the error styling is visible without submitting
  const initialErrors = React.useMemo<FieldErrors<ContactValues>>(
    () => ({
      phone: { type: 'custom', message: t('validation.phone') },
      district: { type: 'custom', message: t('validation.required') },
    }),
    [t],
  )

  const form = useForm<ContactValues, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    errors: initialErrors,
    // the preset errors must not pull focus (and scroll the page) to the phone field on load
    shouldFocusError: false,
    mode: 'onTouched',
  })

  const onSubmit = async (values: z.output<typeof schema>) => {
    await sleep(900)
    toast.success(t('common.saved'), { description: `${values.name}, ${values.district}` })
  }

  return (
    <DevBlock
      id="form"
      title="Form"
      description="react-hook-form with a zod schema through the Form bindings: 13/18 semibold labels (danger when invalid), muted descriptions, danger messages. The phone and district errors are set on load; fix them and submit to see the loading button and a toast."
    >
      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid max-w-3xl gap-x-6 gap-y-6 md:grid-cols-2"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input autoComplete="name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.phoneLabel')}</FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder={t('auth.phonePlaceholder')}
                    {...field}
                  />
                </FormControl>
                <FormDescription>MTN or Airtel, starting with 07</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="district"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('common.district')}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger onBlur={field.onBlur} ref={field.ref}>
                      <SelectValue placeholder={t('a11y.selectDistrict')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PROVINCES.map((province) => (
                      <SelectGroup key={province.key}>
                        <SelectLabel>{t(`enums.province.${province.key}`)}</SelectLabel>
                        {province.districts.map((district) => (
                          <SelectItem key={district} value={district}>
                            {district}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>
                  Message
                  <span className="font-medium text-muted">{t('common.optional')}</span>
                </FormLabel>
                <FormControl>
                  <Textarea placeholder="Is the Toyota RAV4 still available?" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="shareNumber"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start gap-3 md:col-span-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    className="mt-px"
                  />
                </FormControl>
                <div className="grid gap-1">
                  <FormLabel className="text-body font-medium text-ink">
                    Share my number with the seller
                  </FormLabel>
                  <FormDescription>{t('contact.recorded')}</FormDescription>
                </div>
              </FormItem>
            )}
          />
          <div className="flex flex-col-reverse gap-3 md:col-span-2 md:flex-row md:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => form.reset(DEFAULT_VALUES)}
              disabled={form.formState.isSubmitting}
            >
              {t('common.reset')}
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              {t('common.saveChanges')}
            </Button>
          </div>
        </form>
      </Form>
    </DevBlock>
  )
}

export { FormBlock }
