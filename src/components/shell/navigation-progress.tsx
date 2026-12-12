import { useNavigation } from 'react-router'
import { useT } from '@/lib/i18n'

/**
 * A 2px gold-ink bar across the top of the screen while the next route (a lazy page chunk or a
 * loader) is loading. It appears after 120ms so fast navigations do not flash it.
 */
function NavigationProgress() {
  const t = useT()
  const navigation = useNavigation()
  if (navigation.state !== 'loading') return null

  return (
    <div
      role="progressbar"
      aria-label={t('common.loading')}
      data-slot="navigation-progress"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5"
    >
      <div className="h-full origin-left animate-[nav-progress_6s_cubic-bezier(0.1,0.6,0.2,1)_120ms_both] rounded-r-full bg-gold-ink" />
    </div>
  )
}

export { NavigationProgress }
