/**
 * Stops the page scrolling while the camera is away from it: visiting a
 * planetary system, or exploring the galaxy (otherwise scrolling would move
 * the scroll camera underneath). Both can hold the lock at once, so it is
 * kept per reason, and the page scrolls again only when neither holds it.
 * `scrollbar-gutter: stable` in index.css keeps the layout from shifting when
 * the scrollbar hides.
 */
type Reason = 'warp' | 'explore'

const holders = new Set<Reason>()

export function lockScroll(reason: Reason, locked: boolean) {
  if (locked) holders.add(reason)
  else holders.delete(reason)
  document.documentElement.style.overflow = holders.size > 0 ? 'hidden' : ''
}
