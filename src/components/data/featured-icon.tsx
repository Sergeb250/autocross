import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type FeaturedIconColor = 'gray' | 'brand' | 'success' | 'warning' | 'error'
type FeaturedIconTheme = 'light' | 'outline' | 'modern' | 'dark'
type FeaturedIconSize = 'sm' | 'md' | 'lg' | 'xl'

const SIZE: Record<FeaturedIconSize, { box: string; icon: string; radius: string }> = {
  sm: { box: 'size-8', icon: 'size-4', radius: 'rounded-md' },
  md: { box: 'size-10', icon: 'size-5', radius: 'rounded-lg' },
  lg: { box: 'size-12', icon: 'size-6', radius: 'rounded-[10px]' },
  xl: { box: 'size-14', icon: 'size-7', radius: 'rounded-xl' },
}

const LIGHT: Record<FeaturedIconColor, string> = {
  gray: 'bg-gray-100 text-gray-500',
  brand: 'bg-gold-100 text-gold-600',
  success: 'bg-success-100 text-success-600',
  warning: 'bg-warning-100 text-warning-600',
  error: 'bg-danger-100 text-danger-600',
}

/** outline: the icon colour with two soft rings (Untitled "outline" featured icon) */
const OUTLINE: Record<FeaturedIconColor, string> = {
  gray: 'text-gray-600 ring-gray-600/10 outline-gray-600/30',
  brand: 'text-gold-600 ring-gold-600/10 outline-gold-600/30',
  success: 'text-success-600 ring-success-600/10 outline-success-600/30',
  warning: 'text-warning-600 ring-warning-600/10 outline-warning-600/30',
  error: 'text-danger-600 ring-danger-600/10 outline-danger-600/30',
}

interface FeaturedIconProps {
  icon: LucideIcon
  /** light (default): tinted circle; outline: rings; modern: white square with a gray ring; dark: black square */
  theme?: FeaturedIconTheme
  color?: FeaturedIconColor
  size?: FeaturedIconSize
  className?: string
}

/**
 * FeaturedIcon (Untitled UI): the icon block in empty states, modals, metric cards and
 * settings rows. Decorative: it is always aria-hidden.
 */
function FeaturedIcon({
  icon: Icon,
  theme = 'light',
  color = 'gray',
  size = 'md',
  className,
}: FeaturedIconProps) {
  const s = SIZE[size]
  return (
    <span
      aria-hidden="true"
      data-slot="featured-icon"
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center',
        s.box,
        theme === 'light' && ['rounded-full', LIGHT[color]],
        theme === 'outline' && [
          'rounded-full ring-[6px] outline-[2px] outline-offset-[6px] outline-solid',
          OUTLINE[color],
        ],
        theme === 'modern' && [s.radius, 'bg-surface text-ink-2 shadow-xs-skeuomorphic ring-1 ring-line-strong ring-inset'],
        theme === 'dark' && [s.radius, 'bg-solid text-white shadow-xs-skeuomorphic'],
        className,
      )}
    >
      <Icon strokeWidth={2} className={s.icon} />
    </span>
  )
}

export {
  FeaturedIcon,
  type FeaturedIconColor,
  type FeaturedIconProps,
  type FeaturedIconSize,
  type FeaturedIconTheme,
}
