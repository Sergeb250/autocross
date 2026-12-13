import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { SearchIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp'
import { Label } from '@/components/ui/label'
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
import { DEMO_OTP } from '@/config/demo'
import { useT } from '@/lib/i18n'
import { DevBlock, DevGroup, SIMULATED_FOCUS, Specimen, SpecimenGrid } from './dev-ui-kit'
import { PROVINCES } from './sample-data'

function FieldMessage({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-small font-medium text-danger">
      {children}
    </p>
  )
}

function DistrictOptions() {
  const t = useT()
  return (
    <>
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
    </>
  )
}

/**
 * OTP specimen with a starting value. input-otp passes unknown props to its native input, so a
 * defaultValue would sit next to its own value prop (a React warning); keep the value in state.
 */
function SampleOtp({
  initial,
  children,
  ...props
}: {
  initial: string
  maxLength: number
  pattern?: string
  disabled?: boolean
  children: ReactNode
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}) {
  const [value, setValue] = useState(initial)
  return (
    <InputOTP {...props} value={value} onChange={setValue}>
      {children}
    </InputOTP>
  )
}

function OtpSlots() {
  return (
    <>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </>
  )
}

function FieldsBlock() {
  const t = useT()

  return (
    <DevBlock
      id="fields"
      title="Text fields"
      description="48px fields on warm white with a transparent border (hairline on hover), radius 16, 15px text and muted placeholders. Focus draws the gold ring; aria-invalid turns the border danger with a soft tint."
    >
      <DevGroup title="Input">
        <SpecimenGrid>
          <Specimen label="Default" className="items-stretch">
            <Label htmlFor="dev-input-default">Make or model</Label>
            <Input id="dev-input-default" placeholder="Toyota, RAV4, Hilux…" />
          </Specimen>
          <Specimen label="Filled" className="items-stretch">
            <Label htmlFor="dev-input-filled">Make or model</Label>
            <Input id="dev-input-filled" defaultValue="Toyota Land Cruiser Prado" />
          </Specimen>
          <Specimen label="Hover" className="items-stretch">
            <Label htmlFor="dev-input-hover">Make or model</Label>
            <Input
              id="dev-input-hover"
              className="border-line"
              tabIndex={-1}
              defaultValue="Suzuki Swift"
            />
          </Specimen>
          <Specimen label="Focus" className="items-stretch">
            <Label htmlFor="dev-input-focus">Make or model</Label>
            <Input
              id="dev-input-focus"
              className={SIMULATED_FOCUS}
              tabIndex={-1}
              defaultValue="Hyundai Tucson"
            />
          </Specimen>
          <Specimen label="Invalid" className="items-stretch">
            <Label htmlFor="dev-input-invalid">{t('auth.phoneLabel')}</Label>
            <Input
              id="dev-input-invalid"
              inputMode="tel"
              defaultValue="0781 23"
              aria-invalid
              aria-describedby="dev-input-invalid-message"
            />
            <FieldMessage id="dev-input-invalid-message">{t('validation.phone')}</FieldMessage>
          </Specimen>
          <Specimen label="Disabled" className="items-stretch">
            <Label htmlFor="dev-input-disabled">{t('common.district')}</Label>
            <Input id="dev-input-disabled" defaultValue="Gasabo" disabled />
          </Specimen>
          <Specimen label="Leading icon" className="items-stretch">
            <Label htmlFor="dev-input-search">{t('terms.search')}</Label>
            <div className="relative">
              <SearchIcon
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted"
              />
              <Input
                id="dev-input-search"
                type="search"
                placeholder="Cars and spare parts"
                className="pl-11"
              />
            </div>
          </Specimen>
          <Specimen label="Trailing unit" className="items-stretch">
            <Label htmlFor="dev-input-mileage">Mileage</Label>
            <div className="relative">
              <Input
                id="dev-input-mileage"
                inputMode="numeric"
                defaultValue="48,200"
                className="pr-12 tabular-nums"
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-small font-semibold text-muted">
                km
              </span>
            </div>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Textarea">
        <SpecimenGrid min="18rem">
          <Specimen label="Default" className="items-stretch">
            <Label htmlFor="dev-textarea">{t('common.description')}</Label>
            <Textarea
              id="dev-textarea"
              placeholder="Condition, service history and anything a buyer should know"
            />
          </Specimen>
          <Specimen label="Invalid" className="items-stretch">
            <Label htmlFor="dev-textarea-invalid">{t('common.description')}</Label>
            <Textarea
              id="dev-textarea-invalid"
              defaultValue="Good car"
              aria-invalid
              aria-describedby="dev-textarea-invalid-message"
            />
            <FieldMessage id="dev-textarea-invalid-message">
              {t('validation.minLength', { count: 40 })}
            </FieldMessage>
          </Specimen>
          <Specimen label="Disabled" className="items-stretch">
            <Label htmlFor="dev-textarea-disabled">{t('common.description')}</Label>
            <Textarea
              id="dev-textarea-disabled"
              defaultValue="Imported from Japan in 2021, cleared at Kigali customs."
              disabled
            />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Select">
        <SpecimenGrid>
          <Specimen label="Placeholder" className="items-stretch">
            <Label htmlFor="dev-select-placeholder">{t('common.district')}</Label>
            <Select>
              <SelectTrigger id="dev-select-placeholder" data-testid="open-select">
                <SelectValue placeholder={t('a11y.selectDistrict')} />
              </SelectTrigger>
              <SelectContent>
                <DistrictOptions />
              </SelectContent>
            </Select>
          </Specimen>
          <Specimen label="Selected" className="items-stretch">
            <Label htmlFor="dev-select-selected">{t('common.district')}</Label>
            <Select defaultValue="Kicukiro">
              <SelectTrigger id="dev-select-selected">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <DistrictOptions />
              </SelectContent>
            </Select>
          </Specimen>
          <Specimen label="Invalid" className="items-stretch">
            <Label htmlFor="dev-select-invalid">{t('common.district')}</Label>
            <Select>
              <SelectTrigger
                id="dev-select-invalid"
                aria-invalid
                aria-describedby="dev-select-invalid-message"
              >
                <SelectValue placeholder={t('a11y.selectDistrict')} />
              </SelectTrigger>
              <SelectContent>
                <DistrictOptions />
              </SelectContent>
            </Select>
            <FieldMessage id="dev-select-invalid-message">{t('validation.required')}</FieldMessage>
          </Specimen>
          <Specimen label="Disabled" className="items-stretch">
            <Label htmlFor="dev-select-disabled">{t('common.district')}</Label>
            <Select defaultValue="Musanze" disabled>
              <SelectTrigger id="dev-select-disabled">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <DistrictOptions />
              </SelectContent>
            </Select>
          </Specimen>
          <Specimen label="Small · 40 (toolbar)">
            <Select defaultValue="newest">
              <SelectTrigger size="sm" aria-label={t('common.sortBy')} className="w-auto min-w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="newest">{t('enums.carSort.newest')}</SelectItem>
                <SelectItem value="price_asc">{t('enums.carSort.price_asc')}</SelectItem>
                <SelectItem value="price_desc">{t('enums.carSort.price_desc')}</SelectItem>
                <SelectItem value="mileage_asc">{t('enums.carSort.mileage_asc')}</SelectItem>
              </SelectContent>
            </Select>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="One-time code" description={t('auth.demoCode', { code: DEMO_OTP })}>
        <SpecimenGrid min="20rem">
          <Specimen label="Empty">
            <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} aria-label={t('auth.codeLabel')}>
              <OtpSlots />
            </InputOTP>
          </Specimen>
          <Specimen label="Partly filled">
            <SampleOtp
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              initial={DEMO_OTP.slice(0, 3)}
              aria-label={t('auth.codeLabel')}
            >
              <OtpSlots />
            </SampleOtp>
          </Specimen>
          <Specimen label="Invalid">
            <SampleOtp
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              initial="123456"
              aria-invalid
              aria-label={t('auth.codeLabel')}
              aria-describedby="dev-otp-invalid-message"
            >
              <OtpSlots />
            </SampleOtp>
            <FieldMessage id="dev-otp-invalid-message">
              {t('validation.otpWrong', { code: DEMO_OTP })}
            </FieldMessage>
          </Specimen>
          <Specimen label="Disabled">
            <SampleOtp
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              initial={DEMO_OTP}
              disabled
              aria-label={t('auth.codeLabel')}
            >
              <OtpSlots />
            </SampleOtp>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>
    </DevBlock>
  )
}

export { FieldsBlock }
