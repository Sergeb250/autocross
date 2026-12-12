import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { SiWhatsapp } from 'react-icons/si'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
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
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { BRAND } from '@/config/brand'
import { formatPhone, normalizeRwandaPhone } from '@/lib/contact'
import { useT, type TFunction } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { apiErrorKey } from '@/services/api'
import { useSendSupportMessage } from '@/services/queries'
import { SUPPORT_TOPICS } from '@/services/support'
import { StaticPage, StaticSection } from './static/static-layout'

function createSchema(t: TFunction) {
  return z.object({
    name: z.string().trim().min(2, t('pages.contact.form.errors.name')),
    phone: z
      .string()
      .trim()
      .refine(
        (value) => normalizeRwandaPhone(value) !== null,
        t('pages.contact.form.errors.phone'),
      ),
    topic: z.enum(SUPPORT_TOPICS),
    message: z.string().trim().min(20, t('pages.contact.form.errors.message')),
  })
}

type Values = z.input<ReturnType<typeof createSchema>>

const DEFAULTS: Values = { name: '', phone: '', topic: 'account', message: '' }

function ContactForm() {
  const t = useT()
  const schema = React.useMemo(() => createSchema(t), [t])
  const send = useSendSupportMessage()
  const form = useForm<Values, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
    mode: 'onTouched',
  })

  const onSubmit = async (values: z.output<typeof schema>) => {
    try {
      const { reference } = await send.mutateAsync(values)
      toast.success(t('pages.contact.form.sent', { reference }))
      form.reset(DEFAULTS)
    } catch (error) {
      toast.error(t(apiErrorKey(error)))
    }
  }

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="mt-4 grid gap-5 md:grid-cols-2"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('pages.contact.form.name')}</FormLabel>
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
              <FormLabel>{t('pages.contact.form.phone')}</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="078 812 3456"
                  {...field}
                />
              </FormControl>
              <FormDescription>{t('pages.contact.form.phoneHint')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="topic"
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>{t('pages.contact.form.topic')}</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {SUPPORT_TOPICS.map((topic) => (
                    <SelectItem key={topic} value={topic}>
                      {t(`pages.contact.form.topics.${topic}`)}
                    </SelectItem>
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
              <FormLabel>{t('pages.contact.form.message')}</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder={t('pages.contact.form.messagePlaceholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="md:col-span-2">
          <Button type="submit" loading={send.isPending}>
            {send.isPending ? t('pages.contact.form.sending') : t('pages.contact.form.submit')}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export default function ContactPage() {
  const t = useT()
  usePageTitle(t('pages.meta.contact'))
  const rows = [
    {
      icon: Phone,
      label: t('pages.contact.channels.phone'),
      value: formatPhone(BRAND.supportPhone),
      href: `tel:${BRAND.supportPhone}`,
    },
    {
      icon: SiWhatsapp,
      label: t('pages.contact.channels.whatsapp'),
      value: formatPhone(BRAND.supportWhatsapp),
      href: `https://wa.me/${BRAND.supportWhatsapp.replace('+', '')}`,
    },
    {
      icon: Mail,
      label: t('pages.contact.channels.email'),
      value: BRAND.supportEmail,
      href: `mailto:${BRAND.supportEmail}`,
    },
    {
      icon: MapPin,
      label: t('pages.contact.channels.office'),
      value: t('pages.contact.channels.officeValue'),
    },
    {
      icon: Clock,
      label: t('pages.contact.channels.hours'),
      value: t('pages.contact.channels.hoursValue'),
    },
  ]
  return (
    <StaticPage
      eyebrow={t('pages.contact.eyebrow')}
      title={t('pages.contact.title')}
      intro={t('pages.contact.intro')}
      aside={
        <section className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-h3 text-ink">{t('pages.contact.channels.title')}</h2>
          <dl className="mt-3 flex flex-col divide-y divide-line">
            {rows.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-3 py-3">
                <Icon
                  aria-hidden
                  className="mt-0.5 size-4.5 shrink-0 text-gold-ink"
                  strokeWidth={1.75}
                />
                <div className="min-w-0">
                  <dt className="text-small text-muted">{label}</dt>
                  <dd className="text-body font-semibold break-words text-ink">
                    {href ? (
                      <a
                        href={href}
                        className="rounded-sm hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      }
    >
      <StaticSection id="message" title={t('pages.contact.form.title')}>
        <ContactForm />
      </StaticSection>
    </StaticPage>
  )
}
