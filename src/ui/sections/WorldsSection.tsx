import { content } from '../../data/content'
import { enterExplore } from '../../features/explore'
import { openSystem } from '../../journey/warp'
import { useStore } from '../../store/useStore'
import { SectionHeading, SectionShell } from './SectionShell'

/**
 * Chapter 4 — worlds. Each planetary system sits in the galaxy; this list is
 * the same systems as text. Pointing at one here lights it up in the galaxy,
 * and choosing one (click, tap, or Enter) flies there and opens its panel.
 */
export function WorldsSection() {
  const { worlds } = content.chapters
  const lit = useStore((state) => state.litSystem)
  const away = useStore((state) => state.activeSystem !== null || state.explore !== 'off')
  const setListSystem = useStore((state) => state.setListSystem)

  return (
    <SectionShell
      id="worlds"
      className="flex px-6 sm:px-[7vw] portrait:items-end portrait:pb-[max(2.5rem,6svh)] landscape:items-center"
    >
      {/* Steps aside while you are off visiting a system, or exploring. */}
      <div
        className={`scrim w-full max-w-md transition-opacity duration-500 landscape:max-w-[min(27rem,36vw)] ${
          away ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <SectionHeading id="worlds" label={worlds.label}>
          {worlds.heading}
        </SectionHeading>
        <p className="mt-3 text-sm font-light leading-relaxed text-white/70 portrait:hidden">{worlds.body}</p>
        <p className="mt-2 text-xs font-light text-white/45">{worlds.hint}</p>

        <ul className="mt-4 grid gap-1 portrait:grid-cols-2 portrait:gap-x-4">
          {content.systems.map((system, index) => {
            const active = lit === index
            const describedBy = `system-${system.id}-summary`
            return (
              <li
                key={system.id}
                className={`relative border-l py-1 pl-3.5 transition-colors duration-300 ${
                  active ? 'border-white/70' : 'border-white/15'
                }`}
              >
                <h3 className="text-[15px] font-normal">
                  {/* The button's ::after stretches over the whole row, so all of it is clickable. */}
                  <button
                    type="button"
                    aria-describedby={describedBy}
                    onClick={() => openSystem(index)}
                    onPointerEnter={() => setListSystem(index)}
                    onPointerLeave={() => setListSystem(null)}
                    onFocus={() => setListSystem(index)}
                    onBlur={() => setListSystem(null)}
                    className="interactive group flex items-baseline gap-2.5 text-left after:absolute after:inset-0 after:content-['']"
                  >
                    <span className={`transition-colors ${active ? 'text-white' : 'text-white/90'}`}>{system.name}</span>
                    <span
                      aria-hidden="true"
                      className={`text-ice transition-[opacity,transform] duration-300 ${
                        active ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'
                      }`}
                    >
                      →
                    </span>
                  </button>
                </h3>
                <p id={describedBy} className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                  {system.planets.length} {system.planets.length === 1 ? 'planet' : 'planets'} · {system.distance}
                </p>
              </li>
            )
          })}
        </ul>

        {/* Or leave the page and fly through the galaxy yourself. */}
        <p className="mt-4">
          <button
            type="button"
            onClick={enterExplore}
            className="interactive inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm text-white/90 transition-colors hover:border-white/60 hover:text-white"
          >
            <span aria-hidden="true" className="text-ice">✦</span>
            {content.explore.enter}
          </button>
        </p>

        <p className="mt-4 text-[11px] font-light leading-snug text-white/40 portrait:hidden">{worlds.note}</p>
      </div>
    </SectionShell>
  )
}
