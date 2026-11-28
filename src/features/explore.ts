import gsap from 'gsap'
import { rig } from '../journey/rig'
import { lockScroll } from '../lib/scrollLock'
import { placeCometNear, steering } from '../scene/explore/flight'
import { useStore } from '../store/useStore'

/**
 * Explore mode: leave the scroll journey and fly a comet through the galaxy.
 *
 * Entering goes to the Worlds chapter (if you are not there already), waits
 * for the galaxy to form, puts the comet beside the Solar System and glides
 * the camera down to it (`rig.explore` 0 → 1). Leaving glides back to the
 * page. While exploring the page cannot scroll and its text is out of the way;
 * the controls and cards are in ui/explore/, the comet and the flight in
 * scene/explore/.
 */
export const exploreAvailable = true

const GLIDE_IN = 2
const GLIDE_OUT = 1.6

let glide: gsap.core.Tween | null = null
let waiting: (() => void) | null = null
/** Where focus goes back to on leaving (the button that started it). */
let returnFocus: HTMLElement | null = null

const calm = () => useStore.getState().calm

export function enterExplore(): void {
  const store = useStore.getState()
  if (store.explore !== 'off' || store.activeSystem !== null) return

  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  useStore.setState({ explore: 'on', exploreNear: null })

  // Start from the Worlds chapter, where the galaxy is formed.
  const atWorlds = rig.journey > 2.97 && rig.journey < 3.3
  if (!atWorlds) document.getElementById('worlds')?.scrollIntoView({ block: 'start', behavior: 'auto' })
  lockScroll('explore', true)

  const begin = () => {
    waiting = null
    if (useStore.getState().explore !== 'on') return
    placeCometNear(0, true) // home: beside the Solar System, on the side toward the galaxy's centre
    glide?.kill()
    glide = gsap.to(rig, { explore: 1, duration: calm() ? 0 : GLIDE_IN, ease: 'power2.inOut' })
  }

  // The scroll catches up smoothly (see useJourney's scrub), so wait for the
  // galaxy to finish forming and the camera to settle before gliding down.
  const settled = () => Math.abs(rig.morph - 4) < 0.01 && Math.abs(rig.camera - 3) < 0.01
  if (settled()) {
    begin()
    return
  }
  const started = performance.now()
  const check = () => {
    if (settled() || performance.now() - started > 3000) {
      gsap.ticker.remove(check)
      begin()
    }
  }
  waiting = () => gsap.ticker.remove(check)
  gsap.ticker.add(check)
}

export function leaveExplore(): void {
  const store = useStore.getState()
  if (store.explore !== 'on' || store.activeSystem !== null) return

  waiting?.()
  waiting = null
  useStore.setState({ explore: 'leaving', exploreNear: null })
  steering.boost = false

  const finish = () => {
    lockScroll('explore', false)
    useStore.setState({ explore: 'off' })
    // Once React has made the page usable again (no longer inert), hand focus back.
    const target = returnFocus
    returnFocus = null
    window.setTimeout(() => {
      if (target?.isConnected) target.focus({ preventScroll: true })
    }, 0)
  }

  glide?.kill()
  if (calm() || rig.explore === 0) {
    rig.explore = 0
    finish()
    return
  }
  glide = gsap.to(rig, { explore: 0, duration: GLIDE_OUT * rig.explore, ease: 'power2.inOut', onComplete: finish })
}
