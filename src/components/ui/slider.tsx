import { Slider as SliderPrimitive } from 'radix-ui'
import * as React from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * Accessible name of each thumb, in order. Defaults to "Min" / "Max" for a range and to
   * "Value 1 of 3" style labels for more thumbs (Radix would otherwise announce English).
   */
  thumbLabels?: string[]
}

/**
 * Slider: 4px line track, gold range, 24px white thumbs with a 2px gold-ink ring and the card
 * shadow (44px invisible target). Pass two values for a range.
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  ...props
}: SliderProps) {
  const t = useT()
  const values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]),
    [value, defaultValue, min, max],
  )

  const labelFor = (index: number): string | undefined => {
    if (thumbLabels?.[index]) return thumbLabels[index]
    if (values.length === 2) return index === 0 ? t('common.min') : t('common.max')
    if (values.length > 2) return t('a11y.sliderValue', { index: index + 1, total: values.length })
    return undefined
  }

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        'relative flex h-11 w-full touch-none items-center select-none',
        'data-[disabled]:opacity-50',
        'data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-11 data-[orientation=vertical]:flex-col',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-line data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute rounded-full bg-gold data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {values.map((_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={labelFor(index)}
          className={cn(
            'relative block size-6 shrink-0 cursor-grab rounded-full border-2 border-gold-ink bg-surface shadow-card',
            'transition-[background-color,scale] duration-150 ease-out',
            'after:absolute after:-inset-2.5',
            'hover:bg-gold-soft active:scale-110 active:cursor-grabbing active:bg-gold-soft',
            'data-[disabled]:cursor-not-allowed data-[disabled]:hover:bg-surface',
          )}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider, type SliderProps }
