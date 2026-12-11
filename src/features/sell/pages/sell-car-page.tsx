import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

/** Route shell registered by the lead in Phase 1. The owning workstream builds the screen here. */
export default function SellCarPage() {
  const t = useT()
  usePageTitle(t('sell.meta.sellCar'))
  return (
    <main className="container-app py-10">
      <h1 className="text-h1">{t('sell.meta.sellCar')}</h1>
    </main>
  )
}
