import { EyeIcon, LayersIcon, PhoneIcon, ShieldCheckIcon } from 'lucide-react'
import { KpiTile, ResultsSkeleton } from '@/components/data'
import { DevBlock, DevGroup, Specimen } from './dev-ui-kit'
import { VIEWS_TREND } from './listing-fixtures'

/** KpiTile and ResultsSkeleton. */
function DashboardBlock() {
  return (
    <DevBlock
      id="kpi"
      title="KPIs and loading"
      description="KpiTile tone follows which direction is good; ResultsSkeleton matches every card variant (src/components/data)."
    >
      <DevGroup title="KpiTile">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile label="Active listings" value={12} previous={10} icon={LayersIcon} />
          <KpiTile
            label="Pending review"
            value={3}
            previous={1}
            goodWhen="down"
            icon={ShieldCheckIcon}
          />
          <KpiTile
            label="Views in 30 days"
            value={1_884}
            previous={2_041}
            trend={VIEWS_TREND}
            icon={EyeIcon}
          />
          <KpiTile label="Contact taps in 30 days" value={64} previous={64} icon={PhoneIcon} />
          <KpiTile label="New this month" value={5} previous={0} />
          <KpiTile label="Loading" value={0} loading />
        </div>
      </DevGroup>

      <DevGroup title="ResultsSkeleton">
        <div className="flex flex-col gap-8">
          <Specimen label="Car grid" className="w-full">
            <ResultsSkeleton kind="car" variant="grid" count={3} className="w-full" />
          </Specimen>
          <Specimen label="Car list" className="w-full">
            <ResultsSkeleton kind="car" variant="list" count={1} className="w-full" />
          </Specimen>
          <div className="grid w-full gap-6 md:grid-cols-3">
            <Specimen label="Car mobile" className="w-full">
              <ResultsSkeleton kind="car" variant="mobile" count={1} className="w-full" />
            </Specimen>
            <Specimen label="Part mobile" className="w-full">
              <ResultsSkeleton kind="part" variant="mobile" count={1} className="w-full" />
            </Specimen>
            <Specimen label="Featured" className="w-full">
              <ResultsSkeleton kind="featured" count={1} layout={false} className="w-full" />
            </Specimen>
          </div>
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { DashboardBlock }
