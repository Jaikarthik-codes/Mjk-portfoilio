/**
 * While exploring, a small arrow at the edge of the screen points toward each
 * planetary system that is out of view. The scene works out where they go
 * every frame and moves the elements directly (like the tooltip, see
 * tooltipAnchor.ts), so React does not re-render 60 times a second.
 */
const markers: (HTMLElement | null)[] = []

export function registerEdgeMarker(index: number, element: HTMLElement | null) {
  markers[index] = element
}

/** How far in from the edges the arrows sit, in CSS pixels (more at the top, where the controls are). */
const INSET = { top: 72, side: 26, bottom: 30 }

/**
 * Points marker `index` at a system seen at (x, y) on screen (CSS pixels), or
 * hides it when the system is in view or `shown` is false.
 */
export function placeEdgeMarker(index: number, x: number, y: number, width: number, height: number, shown: boolean) {
  const element = markers[index]
  if (!element) return
  const inView = x > INSET.side && x < width - INSET.side && y > INSET.top && y < height - INSET.bottom
  if (!shown || inView) {
    if (element.dataset.shown !== 'false') element.dataset.shown = 'false'
    return
  }

  // From the middle of the screen toward the system, stopping at the inset edge.
  const cx = width / 2
  const cy = (INSET.top + height - INSET.bottom) / 2
  const dx = x - cx
  const dy = y - cy
  const reachX = (dx > 0 ? width - INSET.side - cx : cx - INSET.side) / Math.max(Math.abs(dx), 1e-3)
  const reachY = (dy > 0 ? height - INSET.bottom - cy : cy - INSET.top) / Math.max(Math.abs(dy), 1e-3)
  const scale = Math.min(reachX, reachY)
  element.style.transform = `translate3d(${Math.round(cx + dx * scale)}px, ${Math.round(cy + dy * scale)}px, 0)`
  element.style.setProperty('--angle', `${Math.atan2(dy, dx)}rad`)
  // The name sits on the inner side of the arrow: to its left at the right edge, below it at the top, and so on.
  element.dataset.side = reachX <= reachY ? (dx > 0 ? 'left' : 'right') : dy > 0 ? 'above' : 'below'
  if (element.dataset.shown !== 'true') element.dataset.shown = 'true'
}
