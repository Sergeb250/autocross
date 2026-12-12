import * as React from 'react'

/**
 * Selected tabs and toggles switch their label to bold. An invisible bold copy of the text in a
 * zero-height ::after reserves the bold width, so the label (and its neighbours) never shift
 * when the state changes. The copy is CSS-only: it is not in the DOM or the accessibility tree.
 */
function StableText({ children }: { children: string }) {
  return (
    <span
      data-slot="stable-text"
      data-text={children}
      className="inline-flex flex-col items-center after:invisible after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-text)] after:select-none"
    >
      {children}
    </span>
  )
}

/** Wraps the text parts of a label in StableText; icons and other elements pass through. */
function stableLabel(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) =>
    typeof child === 'string' || typeof child === 'number' ? (
      <StableText>{String(child)}</StableText>
    ) : (
      child
    ),
  )
}

export { StableText, stableLabel }
