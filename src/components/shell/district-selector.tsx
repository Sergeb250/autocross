import { ChevronDownIcon, MapPinIcon } from 'lucide-react'
import { useState } from 'react'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useDistrictPreference } from './district-store'
import { DISTRICTS_BY_PROVINCE } from './districts'

interface DistrictSelectorProps {
  /** icon-only trigger for tight widths (tablet); the label stays available to screen readers */
  compact?: boolean
  className?: string
}

/**
 * District selector: a light pill with MapPin and "All Rwanda" (or the chosen district) that opens
 * a searchable list of the 30 districts grouped by province. Saved in this browser.
 */
function DistrictSelector({ compact = false, className }: DistrictSelectorProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const { district, districtName, setDistrict } = useDistrictPreference()
  const label = districtName ?? t('nav.allRwanda')

  const choose = (slug: string | null) => {
    setDistrict(slug)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={t('shell.district.current', { district: label })}
        className={cn(
          'group/district relative inline-flex h-10 shrink-0 after:absolute after:inset-x-0 after:-inset-y-0.5 items-center gap-1.5 rounded-full border border-transparent text-small font-semibold text-ink-2',
          'transition-colors duration-200 ease-out hover:text-ink active:bg-gold-soft',
          'data-[state=open]:border-gold data-[state=open]:bg-gold-soft data-[state=open]:text-gold-ink',
          compact ? 'w-10 justify-center' : 'px-3',
          className,
        )}
      >
        <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4.5 text-gold-ink" />
        {compact ? null : (
          <>
            <span className="max-w-32 truncate">{label}</span>
            <ChevronDownIcon
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4 text-muted transition-transform duration-200 group-data-[state=open]/district:rotate-180"
            />
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0">
        <div className="px-4 pt-4 pb-1">
          <p className="text-body font-bold text-ink">{t('shell.district.title')}</p>
          <p className="text-small text-muted">{t('shell.district.hint')}</p>
        </div>
        <Command>
          <CommandInput placeholder={t('shell.district.filter')} aria-label={t('shell.district.filter')} />
          <CommandList className="max-h-72">
            <CommandEmpty>{t('shell.district.empty')}</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value={t('nav.allRwanda')}
                checked={district === null}
                onSelect={() => choose(null)}
              >
                <MapPinIcon strokeWidth={1.75} />
                {t('nav.allRwanda')}
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            {DISTRICTS_BY_PROVINCE.map((group) => (
              <CommandGroup key={group.province} heading={t(`enums.province.${group.province}`)}>
                {group.districts.map((option) => (
                  <CommandItem
                    key={option.slug}
                    value={option.name}
                    checked={district === option.slug}
                    onSelect={() => choose(option.slug)}
                  >
                    {option.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export { DistrictSelector, type DistrictSelectorProps }
