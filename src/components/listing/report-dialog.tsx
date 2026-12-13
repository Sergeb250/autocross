import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { useT, type TFunction } from '@/lib/i18n'
import { apiErrorKey, isApiError } from '@/services/api'
import { useHasReported, useReportListing } from '@/services/queries'
import { REPORT_REASONS, type ListingType, type ReportReason } from '@/types'

interface ReportDialogProps {
  listingType: ListingType
  listingId: string
  /** controlled open state (ListingMenu); call requireAuth before opening */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Optional trigger (e.g. a text button "Report"). A visitor who taps it gets the login sheet
   * first; the dialog opens after login.
   */
  trigger?: React.ReactElement<{ onClick?: (event: React.MouseEvent) => void }>
}

/** Reasons that make sense for the listing type. */
function reasonsFor(type: ListingType): ReportReason[] {
  return REPORT_REASONS.filter((reason) =>
    type === 'car' ? reason !== 'counterfeit_part' : reason !== 'stolen_vehicle',
  )
}

function createSchema(t: TFunction) {
  return z.object({
    reason: z.enum(REPORT_REASONS, { message: t('listing.report.reasonRequired') }),
    note: z
      .string()
      .trim()
      .max(1000, t('validation.maxLength', { count: 1000 })),
  })
}

type ReportValues = z.input<ReturnType<typeof createSchema>>

/**
 * ReportDialog: REPORT_REASONS as a RadioGroup plus an optional note. Needs a login (the trigger
 * runs useRequireAuth('report', …)); one report per listing per user, so an earlier report (or the
 * 'already_reported' conflict) shows a note instead of the form. Success closes with a toast.
 */
function ReportDialog({ listingType, listingId, open, onOpenChange, trigger }: ReportDialogProps) {
  const requireAuth = useRequireAuth()
  const [innerOpen, setInnerOpen] = React.useState(false)
  const isOpen = open ?? innerOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }

  const triggerElement = trigger
    ? React.cloneElement(trigger, {
        onClick: (event: React.MouseEvent) => {
          trigger.props.onClick?.(event)
          event.preventDefault()
          requireAuth('report', () => setOpen(true))
        },
      })
    : null

  return (
    <>
      {triggerElement}
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent className="md:max-w-lg">
          {isOpen ? (
            <ReportForm
              listingType={listingType}
              listingId={listingId}
              onDone={() => setOpen(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}

function ReportForm({
  listingType,
  listingId,
  onDone,
}: {
  listingType: ListingType
  listingId: string
  onDone: () => void
}) {
  const t = useT()
  const schema = React.useMemo(() => createSchema(t), [t])
  const hasReported = useHasReported({ listingType, listingId })
  const report = useReportListing()
  const [blocked, setBlocked] = React.useState<'already' | 'own' | null>(null)
  const form = useForm<ReportValues, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { reason: undefined, note: '' },
  })
  const reasons = reasonsFor(listingType)
  const already = blocked === 'already' || hasReported.data === true

  const onSubmit = async (values: z.output<typeof schema>) => {
    try {
      await report.mutateAsync({ listingType, listingId, reason: values.reason, note: values.note })
      toast.success(t('listing.report.sent'))
      onDone()
    } catch (error) {
      if (isApiError(error) && error.reason === 'already_reported') setBlocked('already')
      else if (isApiError(error) && error.reason === 'own_listing') setBlocked('own')
      else toast.error(t(apiErrorKey(error)))
    }
  }

  const header = (
    <DialogHeader>
      <DialogTitle>{t('listing.report.title')}</DialogTitle>
      <DialogDescription>{t('listing.report.description')}</DialogDescription>
    </DialogHeader>
  )

  if (already || blocked === 'own') {
    return (
      <>
        {header}
        <p className="rounded-tile bg-surface-2 p-4 text-body text-ink-2">
          {t(already ? 'listing.report.alreadyReported' : 'listing.report.ownListing')}
        </p>
        <DialogFooter>
          <Button variant="secondary" onClick={onDone}>
            {t('common.close')}
          </Button>
        </DialogFooter>
      </>
    )
  }

  return (
    <>
      {header}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
          <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('listing.report.reason')}</FormLabel>
                <FormControl>
                  <RadioGroup
                    value={field.value ?? ''}
                    onValueChange={field.onChange}
                    className="grid gap-1 sm:grid-cols-2"
                  >
                    {reasons.map((reason) => (
                      <Label
                        key={reason}
                        className="flex min-h-11 items-center gap-3 rounded-btn px-2 text-body font-medium text-ink hover:bg-surface-2"
                      >
                        <RadioGroupItem value={reason} />
                        {t(`enums.reportReason.${reason}`)}
                      </Label>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('listing.report.note')}</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={t('listing.report.notePlaceholder')}
                    maxLength={1000}
                    {...field}
                  />
                </FormControl>
                <FormDescription>{t('listing.report.noteHint')}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onDone}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={report.isPending}>
              {t('listing.report.submit')}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  )
}

export { ReportDialog, type ReportDialogProps }
