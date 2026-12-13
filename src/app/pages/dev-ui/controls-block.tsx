import { HeartIcon } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Toggle } from '@/components/ui/toggle'
import { DevBlock, DevGroup, SIMULATED_FOCUS, Specimen, SpecimenGrid } from './dev-ui-kit'

/** Checkbox, radio, switch, slider and toggle in every state. */
function ControlsBlock() {
  return (
    <DevBlock
      id="controls"
      title="Selection controls"
      description="Checked controls fill with gold-ink (the light gold fails 3:1 on white); the light gold is only used for the slider range and focus. Every control has a 44px target."
    >
      <DevGroup title="Checkbox">
        <SpecimenGrid min="11rem">
          <Specimen label="Unchecked">
            <Label htmlFor="dev-cb-1">
              <Checkbox id="dev-cb-1" />
              Verified sellers only
            </Label>
          </Specimen>
          <Specimen label="Checked">
            <Label htmlFor="dev-cb-2">
              <Checkbox id="dev-cb-2" defaultChecked />
              Negotiable only
            </Label>
          </Specimen>
          <Specimen label="Indeterminate">
            <Label htmlFor="dev-cb-3">
              <Checkbox id="dev-cb-3" checked="indeterminate" />
              Body types
            </Label>
          </Specimen>
          <Specimen label="Focus">
            <Label htmlFor="dev-cb-4">
              <Checkbox id="dev-cb-4" className={SIMULATED_FOCUS} tabIndex={-1} />
              4×4 / AWD
            </Label>
          </Specimen>
          <Specimen label="Invalid">
            <Label htmlFor="dev-cb-5">
              <Checkbox id="dev-cb-5" aria-invalid />I accept the terms
            </Label>
          </Specimen>
          <Specimen label="Disabled">
            <div className="flex flex-col gap-3">
              <Label htmlFor="dev-cb-6">
                <Checkbox id="dev-cb-6" disabled />
                Finance
              </Label>
              <Label htmlFor="dev-cb-7">
                <Checkbox id="dev-cb-7" disabled defaultChecked />
                Trade-in
              </Label>
            </div>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Radio group">
        <SpecimenGrid min="14rem">
          <Specimen label="Default, one selected">
            <RadioGroup defaultValue="dealer" aria-label="Seller type">
              <Label htmlFor="dev-radio-any">
                <RadioGroupItem id="dev-radio-any" value="any" />
                Any seller
              </Label>
              <Label htmlFor="dev-radio-dealer">
                <RadioGroupItem id="dev-radio-dealer" value="dealer" />
                Dealer
              </Label>
              <Label htmlFor="dev-radio-private">
                <RadioGroupItem id="dev-radio-private" value="private" />
                Private seller
              </Label>
            </RadioGroup>
          </Specimen>
          <Specimen label="Disabled">
            <RadioGroup defaultValue="new" disabled aria-label="Condition">
              <Label htmlFor="dev-radio-new">
                <RadioGroupItem id="dev-radio-new" value="new" />
                New
              </Label>
              <Label htmlFor="dev-radio-used">
                <RadioGroupItem id="dev-radio-used" value="used" />
                Used
              </Label>
            </RadioGroup>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Switch">
        <SpecimenGrid min="12rem">
          <Specimen label="Off">
            <Label htmlFor="dev-switch-1">
              <Switch id="dev-switch-1" />
              Price alerts
            </Label>
          </Specimen>
          <Specimen label="On">
            <Label htmlFor="dev-switch-2">
              <Switch id="dev-switch-2" defaultChecked />
              In stock
            </Label>
          </Specimen>
          <Specimen label="Focus">
            <Label htmlFor="dev-switch-3">
              <Switch id="dev-switch-3" className={SIMULATED_FOCUS} tabIndex={-1} />
              Show WhatsApp
            </Label>
          </Specimen>
          <Specimen label="Disabled off / on">
            <div className="flex items-center gap-4">
              <Switch disabled aria-label="Disabled, off" />
              <Switch disabled defaultChecked aria-label="Disabled, on" />
            </div>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Slider">
        <SpecimenGrid min="16rem">
          <Specimen label="Single (year from 2015)" className="items-stretch">
            <Slider defaultValue={[2015]} min={2005} max={2026} aria-label="Year from" />
          </Specimen>
          <Specimen label="Range (RWF 8M–35M)" className="items-stretch">
            <Slider defaultValue={[8, 35]} min={0} max={80} />
          </Specimen>
          <Specimen label="Disabled" className="items-stretch">
            <Slider defaultValue={[20, 60]} disabled />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="Toggle">
        <SpecimenGrid min="9rem">
          <Specimen label="Off">
            <Toggle>Diesel</Toggle>
          </Specimen>
          <Specimen label="On">
            <Toggle defaultPressed>Hybrid</Toggle>
          </Specimen>
          <Specimen label="md · 44">
            <Toggle size="md" defaultPressed>
              Automatic
            </Toggle>
          </Specimen>
          <Specimen label="Icon">
            <Toggle size="icon" aria-label="Saved only" defaultPressed>
              <HeartIcon strokeWidth={1.75} />
            </Toggle>
          </Specimen>
          <Specimen label="Disabled">
            <Toggle disabled>Electric</Toggle>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>
    </DevBlock>
  )
}

export { ControlsBlock }
