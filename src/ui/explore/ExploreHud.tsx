import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { content } from '../../data/content'
import { leaveExplore } from '../../features/explore'
import { openSystem } from '../../journey/warp'
import { hold, steering } from '../../scene/explore/flight'
import { isPageControl } from '../../scene/picking'
import { layoutSystems } from '../../scene/worlds/systemLayout'
import { useStore } from '../../store/useStore'
import { Joystick } from './Joystick'
import { registerEdgeMarker } from './edgeMarkers'

/** Keys that fly the comet, and which way (x right, y up the screen). */
const DIRECTIONS: Record<string, [number, number]> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
}

/** A press held longer than this, or dragged further, steered the comet rather than clicking. */
const CLICK = { ms: 250, pixels: 8 }

const SYSTEM_COLOURS = layoutSystems(content.systems).map((system) => system.color)

/**
 * Explore mode's controls and screen furniture: the title, a way out, how to
 * fly, a card for whatever the comet is near, arrows toward systems out of
 * view, and a joystick on touch screens. Also listens to the keyboard and to
 * a held mouse button (or finger) while exploring.
 */
export function ExploreHud() {
  const explore = useStore((state) => state.explore)
  const visiting = useStore((state) => state.activeSystem !== null)
  const near = useStore((state) => state.exploreNear)
  const found = useStore((state) => state.rogueFound)
  const touch = useCoarsePointer()
  const heading = useRef<HTMLHeadingElement>(null)
  const shown = explore === 'on' && !visiting

  useExploreControls(explore === 'on')

  // On arrival, move focus here, so screen readers announce where you are and
  // Tab reaches the way out.
  useEffect(() => {
    if (explore !== 'on') return
    const timer = window.setTimeout(() => heading.current?.focus({ preventScroll: true }), 50)
    return () => window.clearTimeout(timer)
  }, [explore])

  return (
    <div
      inert={!shown}
      aria-hidden={!shown}
      className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-700 ${
        shown ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <h2
        ref={heading}
        tabIndex={-1}
        className="fixed left-5 top-5 font-mono text-[11px] uppercase tracking-[0.22em] text-white/80 outline-none sm:left-7 sm:top-7"
      >
        {content.explore.title}
      </h2>

      <button
        type="button"
        data-ui
        onClick={leaveExplore}
        className="pointer-events-auto fixed right-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/85 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-ice/70 sm:right-6 sm:top-6"
      >
        {content.explore.leave}
        {!touch && <kbd className="rounded border border-white/20 px-1 text-[9px] text-white/60">Esc</kbd>}
      </button>

      {/* Arrows toward systems out of view (placed by the scene, see edgeMarkers.ts). */}
      <div aria-hidden="true">
        {content.systems.map((system, index) => (
          <div
            key={system.id}
            ref={(element) => registerEdgeMarker(index, element)}
            className="edge-marker"
            data-shown="false"
            style={{ '--tone': SYSTEM_COLOURS[index] } as CSSProperties}
          >
            <svg className="edge-arrow" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 2.5 9 7l-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="edge-label">{system.name}</span>
          </div>
        ))}
      </div>

      {/* A nudge toward the hidden planet, under the title, until it is found. */}
      {!found && (
        <p className="fixed left-5 top-12 max-w-[min(20rem,calc(100vw-7rem))] text-[11px] font-light italic leading-snug text-white/55 [text-shadow:0_0_8px_rgb(4_5_10)] sm:left-7 sm:top-14">
          {content.explore.teaser}
        </p>
      )}

      {/* How to fly. It fades once you have had time to read it. */}
      <p
        key={explore === 'on' ? 'flying' : 'idle'}
        className={`explore-keys fixed left-5 max-w-[min(24rem,calc(100vw-2.5rem))] rounded-xl bg-void/55 px-3 py-2 text-[11px] font-light leading-relaxed text-white/70 backdrop-blur-sm sm:left-7 ${
          touch ? 'top-[6.5rem]' : 'bottom-5 sm:bottom-7'
        }`}
      >
        {touch ? content.explore.touch : content.explore.keys}
      </p>

      <NearCard near={near} touch={touch} shown={shown} />

      {touch && explore === 'on' && <Joystick />}
    </div>
  )
}

/**
 * The card for whatever the comet is near: a planetary system, with a button
 * to fly in, or the rogue planet with its story. It keeps showing the last
 * one while it fades out.
 */
function NearCard({ near, touch, shown }: { near: number | 'rogue' | null; touch: boolean; shown: boolean }) {
  const [last, setLast] = useState<number | 'rogue'>(0)
  if (near !== null && near !== last) setLast(near)
  const open = near !== null && shown
  const { rogue } = content.explore

  // Said out loud too: what you have reached, and what you can do.
  const announcement = !open
    ? ''
    : near === 'rogue'
      ? `${rogue.found}: ${rogue.name}, a ${rogue.kind.toLowerCase()}.`
      : `Near ${content.systems[near as number].name}. ${touch ? 'Tap Fly in' : 'Press Space'} to fly in.`

  let card
  if (last === 'rogue') {
    card = (
      <div className="glass explore-card" style={{ '--tone': '#c2452f' } as CSSProperties}>
        <p className="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.22em] text-ice/80">
          <span>
            {rogue.kind} · {rogue.distance}
          </span>
          <span className="rounded-full border border-gold/40 px-2 py-0.5 text-gold">{rogue.found}</span>
        </p>
        <h3 className="mt-1.5 text-xl font-light text-white">{rogue.name}</h3>
        <p className="mt-2 text-[13px] font-light leading-relaxed text-white/80">{rogue.summary}</p>
        <ul className="mt-2 space-y-1.5 text-[12px] font-light leading-snug text-white/60">
          {rogue.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </div>
    )
  } else {
    const system = content.systems[last]
    card = (
      <div className="glass explore-card" style={{ '--tone': SYSTEM_COLOURS[last] } as CSSProperties}>
        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-ice/80">
          {system.star} · {system.distance}
        </p>
        <div className="mt-1.5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-light text-white">{system.name}</h3>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
              {system.planets.length} {system.planets.length === 1 ? 'planet' : 'planets'}
            </p>
          </div>
          <button
            type="button"
            data-ui
            onClick={() => openSystem(last)}
            className="pointer-events-auto flex shrink-0 items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm text-void transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice"
          >
            {content.explore.flyIn}
            {!touch && <kbd className="rounded border border-void/25 px-1 font-mono text-[9px] text-void/70">Space</kbd>}
          </button>
        </div>
        <p className="mt-2 line-clamp-3 text-[13px] font-light leading-relaxed text-white/75">{system.summary}</p>
      </div>
    )
  }

  return (
    <>
      {/* data-ui: pressing on the card is not steering the comet toward it. */}
      <div
        inert={!open}
        data-ui
        className={`explore-card-frame fixed left-1/2 z-10 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 transition-[opacity,translate] duration-500 ${
          // On touch screens, above the joystick.
          touch ? 'bottom-[calc(max(1.5rem,env(safe-area-inset-bottom))+8.25rem)]' : 'bottom-6 sm:bottom-8'
        } ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      >
        {card}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  )
}

/** True on touch screens (no fine pointer): show the joystick and touch hints. */
function useCoarsePointer() {
  const query = '(pointer: coarse)'
  const [coarse, setCoarse] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const onChange = () => setCoarse(list.matches)
    list.addEventListener('change', onChange)
    return () => list.removeEventListener('change', onChange)
  }, [])
  return coarse
}

/**
 * The keyboard and the held mouse button (or finger), while exploring:
 * WASD or the arrow keys fly, Shift goes faster, Space (or Enter) flies in to
 * the system the comet is near, Escape leaves. Holding the mouse button down
 * on the sky flies toward the pointer (the scene works out the direction).
 */
function useExploreControls(active: boolean) {
  useEffect(() => {
    if (!active) return
    const pressed = new Set<string>()
    const visiting = () => useStore.getState().activeSystem !== null

    const update = () => {
      let x = 0
      let y = 0
      for (const code of pressed) {
        x += DIRECTIONS[code][0]
        y += DIRECTIONS[code][1]
      }
      steering.keys.x = Math.sign(x)
      steering.keys.y = Math.sign(y)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || visiting()) return
      if (event.code in DIRECTIONS) {
        event.preventDefault()
        pressed.add(event.code)
        update()
      } else if (event.key === 'Shift') {
        steering.boost = true
      } else if (event.key === 'Escape') {
        event.preventDefault()
        leaveExplore()
      } else if ((event.key === ' ' || event.key === 'Enter') && !isPageControl(event.target)) {
        event.preventDefault()
        const near = useStore.getState().exploreNear
        if (typeof near === 'number' && !event.repeat) openSystem(near)
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code in DIRECTIONS) {
        pressed.delete(event.code)
        update()
      } else if (event.key === 'Shift') {
        steering.boost = false
      }
    }

    // Hold the mouse button (or a finger) down on the sky to fly toward it.
    let start = { time: 0, x: 0, y: 0 }
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || isPageControl(event.target) || visiting()) return
      hold.active = true
      hold.steered = false
      hold.x = event.clientX
      hold.y = event.clientY
      start = { time: performance.now(), x: event.clientX, y: event.clientY }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!hold.active) return
      hold.x = event.clientX
      hold.y = event.clientY
    }
    const onPointerUp = (event: PointerEvent) => {
      if (!hold.active) return
      hold.active = false
      hold.steered =
        performance.now() - start.time > CLICK.ms || Math.hypot(event.clientX - start.x, event.clientY - start.y) > CLICK.pixels
    }

    // Let go of everything if the window loses focus (keys released elsewhere never arrive).
    const reset = () => {
      pressed.clear()
      update()
      steering.boost = false
      hold.active = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    window.addEventListener('blur', reset)
    // Visiting a system: let go too (keys released inside the panel still arrive, but be safe).
    const unsubscribe = useStore.subscribe((state, previous) => {
      if (state.activeSystem !== null && previous.activeSystem === null) reset()
    })
    return () => {
      reset()
      unsubscribe()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('blur', reset)
    }
  }, [active])
}
