import { CarFrontIcon, ChevronDownIcon, PlusIcon, WrenchIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useT } from '@/lib/i18n'

/** "New listing" primary button with a menu: Car → /sell/car, Spare part → /sell/part. */
function NewListingMenu() {
  const t = useT()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" aria-label={t('shell.portal.newListing')} className="max-md:w-10 max-md:px-0">
          <PlusIcon strokeWidth={1.75} aria-hidden="true" />
          <span aria-hidden="true" className="max-md:hidden">
            {t('shell.portal.newListing')}
          </span>
          <ChevronDownIcon
            strokeWidth={1.75}
            aria-hidden="true"
            className="-mr-1 size-4 max-md:hidden"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link to="/sell/car">
            <CarFrontIcon strokeWidth={1.75} />
            {t('shell.portal.newCar')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/sell/part">
            <WrenchIcon strokeWidth={1.75} />
            {t('shell.portal.newPart')}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { NewListingMenu }
