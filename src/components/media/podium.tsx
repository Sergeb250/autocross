import type * as React from 'react'
import { cn } from '@/lib/utils'

interface PodiumProps {
  /** what stands on the podium (a cut-out or the framed photo, D-006); omit for the bare podium */
  children?: React.ReactNode
  /** podium width relative to the stage: wide (110%, Showroom) or normal (96%, cards) */
  spread?: 'normal' | 'wide'
  className?: string
  /** classes for the element that holds the children */
  contentClassName?: string
}

/** top face: white at the front edge to the warm podium tone at the back (D-001) */
const TOP_FACE: React.CSSProperties = {
  backgroundImage: 'linear-gradient(180deg, var(--podium) 0%, var(--surface) 78%)',
  boxShadow:
    'inset 0 -10px 18px rgb(140 106 46 / 0.10), inset 0 3px 6px rgb(140 106 46 / 0.12), inset 0 -2px 0 rgb(255 255 255 / 0.9)',
}

/** the turntable's side: the podium tone, darker towards the floor */
const RIM: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(180deg, var(--surface) 0%, var(--podium) 45%, color-mix(in oklab, var(--podium), var(--ink-2) 14%) 100%)',
}

/** a soft contact shadow on the floor */
const FLOOR: React.CSSProperties = {
  backgroundColor: 'rgb(16 16 20 / 0.10)',
  filter: 'blur(10px)',
}

/**
 * Podium: the elliptical turntable under the car (BRIEF §3, D-001: white to the warm podium tone,
 * soft inner shadow). With children, it is a stage: the children stand on the centre of the top
 * face. Decorative; the ellipse is aria-hidden.
 */
function Podium({ children, spread = 'normal', className, contentClassName }: PodiumProps) {
  const ellipse = (
    <div
      aria-hidden="true"
      data-slot="podium-base"
      className={cn('relative aspect-[6/1] shrink-0', spread === 'wide' ? 'w-[110%]' : 'w-[96%]')}
    >
      <div style={FLOOR} className="absolute inset-x-[6%] -bottom-[6%] h-[34%] rounded-[50%]" />
      <div style={RIM} className="absolute inset-x-0 top-[18%] bottom-0 rounded-[50%]" />
      <div style={TOP_FACE} className="absolute inset-x-0 top-0 bottom-[22%] rounded-[50%]" />
    </div>
  )

  if (!children) {
    return (
      <div data-slot="podium" className={cn('flex justify-center', className)}>
        {ellipse}
      </div>
    )
  }

  return (
    <div
      data-slot="podium"
      className={cn('relative isolate flex flex-col items-center', className)}
    >
      <div data-slot="podium-content" className={cn('relative z-10 w-full', contentClassName)}>
        {children}
      </div>
      {/* pulls the ellipse up so the children stand on the middle of its top face */}
      <div className="relative z-0 -mt-[7%] flex w-full justify-center">{ellipse}</div>
    </div>
  )
}

export { Podium, type PodiumProps }
