import type { MouseEvent } from 'react'
import { prefersReducedMotion } from '../lib/device'

/** How long the screen takes to fade to black before the browser moves on. */
const FADE_MS = 900

let curtain: HTMLDivElement | null = null

/**
 * Leaves for another page (the Solar System) through black: the screen fades
 * out, then the browser goes. The Solar System opens from black, so the two
 * pages meet in the dark.
 *
 * A click with a modifier key (new tab, new window) is left to the browser,
 * and so is everything when the visitor has asked for reduced motion.
 */
export function leaveThroughBlack(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (prefersReducedMotion()) return
  event.preventDefault()
  if (curtain) return // already on the way

  const href = event.currentTarget.href
  curtain = document.createElement('div')
  curtain.setAttribute('aria-hidden', 'true')
  Object.assign(curtain.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '1000',
    background: '#000',
    opacity: '0',
    transition: `opacity ${FADE_MS}ms ease-in`,
  })
  document.body.appendChild(curtain)
  curtain.getBoundingClientRect() // start from transparent
  curtain.style.opacity = '1'
  window.setTimeout(() => window.location.assign(href), FADE_MS)
}

// Coming back with the browser's Back button can restore this page as it was
// left, curtain and all: lift it.
window.addEventListener('pageshow', (event) => {
  if (!event.persisted || !curtain) return
  curtain.remove()
  curtain = null
})
