import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from 'react'
import { content } from '../data/content'
import { KIND_LABEL, planetSummary } from '../data/describe'
import { closeSystem, stepSystem } from '../journey/warp'
import { layoutSystems } from '../scene/worlds/systemLayout'
import { useStore } from '../store/useStore'

/** How long the panel takes to fade out (matches .panel-body in index.css). */
const FADE_MS = 320

/**
 * The glass panel that opens when you fly to a planetary system: the star,
 * the system in a few lines, and its planets.
 *
 * It is a real modal <dialog>: focus moves into it, Tab stays inside it,
 * Escape closes it, and the rest of the page is inert while it is open.
 * The browser handles all of that for us via showModal().
 */
export function SystemPanel() {
  const panelSystem = useStore((state) => state.panelSystem)
  const visible = useStore((state) => state.panelVisible)
  const litPlanet = useStore((state) => state.litPlanet)
  const setListPlanet = useStore((state) => state.setListPlanet)
  const dialog = useRef<HTMLDialogElement>(null)
  const systems = useMemo(() => layoutSystems(content.systems), [])

  // Keep the last system's content while the panel fades out.
  const [shown, setShown] = useState(0)
  if (panelSystem !== null && panelSystem !== shown) setShown(panelSystem)

  // Open and close the dialog with the store.
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (panelSystem !== null) {
      if (!element.open) element.showModal()
      return
    }
    if (!element.open) return
    const timer = window.setTimeout(() => element.close(), FADE_MS)
    return () => window.clearTimeout(timer)
  }, [panelSystem])

  const info = content.systems[shown]
  const system = systems[shown]
  const count = content.systems.length
  const previous = content.systems[(shown - 1 + count) % count]
  const next = content.systems[(shown + 1) % count]
  const litInfo = litPlanet !== null ? info.planets[litPlanet] : undefined
  const number = (index: number) => String(index + 1).padStart(2, '0')

  // Escape: fly back, rather than letting the browser close the dialog instantly.
  const onCancel = (event: SyntheticEvent) => {
    event.preventDefault()
    closeSystem()
  }

  // A click outside the glass (on the dialog's see-through backdrop) also flies
  // back — unless it was on a planet, which the visitor may be exploring.
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) return
    const panel = event.currentTarget.querySelector('.panel-body')?.getBoundingClientRect()
    const inside =
      panel &&
      event.clientX >= panel.left &&
      event.clientX <= panel.right &&
      event.clientY >= panel.top &&
      event.clientY <= panel.bottom
    const onPlanet = useStore.getState().litPlanet !== null && useStore.getState().listPlanet === null
    if (!inside && !onPlanet) closeSystem()
  }

  // ← and → step through the systems.
  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowLeft') stepSystem(-1)
    if (event.key === 'ArrowRight') stepSystem(1)
  }

  return (
    <dialog
      ref={dialog}
      className="system-dialog"
      data-visible={visible}
      aria-labelledby="system-title"
      aria-describedby="system-description"
      onCancel={onCancel}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <article className="glass panel-body" style={{ '--tone': system.color } as CSSProperties}>
        <header className="flex items-start justify-between gap-4">
          <p className="pt-1 font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">
            System <span className="text-(--tone)">{number(shown)}</span>
            <span className="text-white/30"> / {number(count - 1)}</span>
          </p>
          <button
            type="button"
            autoFocus
            onClick={closeSystem}
            aria-label="Back to the galaxy"
            className="-mr-2 -mt-2 grid size-10 place-items-center rounded-full text-xl font-light text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <h2 id="system-title" className="mt-3 text-[clamp(1.6rem,2vw+1rem,2.3rem)] font-light leading-tight tracking-tight">
          {info.name}
        </h2>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-(--tone)">
          {info.star} · {info.distance}
        </p>
        <p id="system-description" className="mt-4 font-light leading-relaxed text-white/80">
          {info.summary}
        </p>
        <ul className="mt-4 space-y-1.5 text-[15px] font-light leading-snug text-white/70">
          {info.facts.map((fact) => (
            <li key={fact} className="flex gap-2.5">
              <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-ice/80" />
              {fact}
            </li>
          ))}
        </ul>

        <h3 className="mt-7 font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
          {info.planets.length === 1 ? 'Its planet' : `Its ${info.planets.length} planets, from the star outward`}
        </h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {info.planets.map((planet, index) => {
            const colour = system.planets[index]?.color ?? '#ffffff'
            const lit = litPlanet === index
            return (
              <li key={planet.name}>
                <button
                  type="button"
                  onPointerEnter={() => setListPlanet(index)}
                  onPointerLeave={() => setListPlanet(null)}
                  onFocus={() => setListPlanet(index)}
                  onBlur={() => setListPlanet(null)}
                  aria-describedby="planet-detail"
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-light transition-colors ${
                    lit ? 'border-white/40 bg-white/12 text-white' : 'border-white/12 bg-white/4 text-white/80'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ background: colour, boxShadow: `0 0 ${lit ? 12 : 6}px ${colour}` }}
                  />
                  {planet.name}
                </button>
              </li>
            )
          })}
        </ul>

        {/* What the lit planet is: pointed at here, focused, or pointed at in the scene. */}
        <div id="planet-detail" aria-live="polite" className="mt-3 min-h-[3.4rem] text-sm font-light leading-snug">
          {litInfo ? (
            <>
              <p className="text-white">
                {litInfo.name} <span className="text-white/45">· {KIND_LABEL[litInfo.kind]}</span>
              </p>
              <p className="mt-0.5 text-white/70">{litInfo.fact}</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">{planetSummary(litInfo)}</p>
            </>
          ) : (
            <p className="text-white/45">Point at a planet, here or in the system, to learn about it.</p>
          )}
        </div>

        {info.link && (
          <div className="mt-5 flex flex-wrap gap-3">
            <PanelLink href={info.link.url}>{info.link.label}</PanelLink>
          </div>
        )}

        {count > 1 && (
          <nav aria-label="Other planetary systems" className="mt-8 flex justify-between gap-4 border-t border-white/10 pt-4 text-sm">
            <button
              type="button"
              onClick={() => stepSystem(-1)}
              className="group min-w-0 text-left text-white/60 transition-colors hover:text-white"
            >
              <span className="block font-mono text-[9px] uppercase tracking-[0.26em] text-white/40">Previous</span>
              <span className="block truncate">
                <span aria-hidden="true" className="mr-1.5 inline-block transition-transform group-hover:-translate-x-0.5">←</span>
                {previous.name}
              </span>
            </button>
            <button
              type="button"
              onClick={() => stepSystem(1)}
              className="group min-w-0 text-right text-white/60 transition-colors hover:text-white"
            >
              <span className="block font-mono text-[9px] uppercase tracking-[0.26em] text-white/40">Next</span>
              <span className="block truncate">
                {next.name}
                <span aria-hidden="true" className="ml-1.5 inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </button>
          </nav>
        )}

        <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.26em] text-white/35 pointer-coarse:hidden">
          Esc to return · ← → to travel
        </p>
      </article>
    </dialog>
  )
}

function PanelLink({ href, primary = false, children }: { href: string; primary?: boolean; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`rounded-full px-4 py-2 text-sm transition-colors ${
        primary
          ? 'bg-white/90 text-void hover:bg-white'
          : 'border border-white/20 text-white/85 hover:border-white/50 hover:text-white'
      }`}
    >
      {children} <span aria-hidden="true">↗</span>
    </a>
  )
}
