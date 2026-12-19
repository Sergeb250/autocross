import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'

export function SettingsSkeleton() {
  const t = useT()
  return (
    <div role="status" aria-label={t('common.loading')} className="grid gap-5">
      <Skeleton className="h-7 w-48" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid gap-3 border-t border-line pt-5 md:grid-cols-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  )
}
