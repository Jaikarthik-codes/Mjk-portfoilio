import { content } from '../../data/content'
import { formatDistance } from '../../data/describe'
import { pickConstellations } from '../../scene/sky/catalogue'
import { useStore } from '../../store/useStore'
import { SectionHeading, SectionShell } from './SectionShell'

const constellations = pickConstellations(content.constellations)

/**
 * Chapter 3 — the sky. The constellations are drawn in the scene; their stars
 * are listed here too. Pointing at a star's name here (or focusing it with
 * the keyboard, or tapping it) lights it up in the sky with its label, and
 * pointing at a star in the sky highlights its name here.
 */
export function SkySection() {
  const { sky } = content.chapters
  const lit = useStore((state) => state.litStar)
  const setListStar = useStore((state) => state.setListStar)

  return (
    <SectionShell id="sky" className="flex flex-col justify-end px-6 pb-[max(2.5rem,6svh)] sm:px-[7vw]">
      <div className="scrim mx-auto w-full max-w-5xl">
        <div className="landscape:text-center">
          <SectionHeading id="sky" label={sky.label}>
            {sky.heading}
          </SectionHeading>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-light leading-relaxed text-white/70 portrait:hidden">{sky.body}</p>
          <p className="mt-2 text-xs font-light text-white/45">{sky.hint}</p>
        </div>

        <ul className="mt-5 grid gap-x-8 gap-y-3 landscape:grid-cols-4 landscape:text-center portrait:grid-cols-2">
          {constellations.map((constellation, group) => (
            <li key={constellation.id}>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.3em] text-ice">{constellation.name}</h3>
              <ul className="mt-1.5 flex flex-wrap gap-x-2 text-[13px] font-light landscape:justify-center">
                {constellation.stars.map((star, index) => {
                  const key = `${group}:${index}`
                  const active = lit === key
                  return (
                    <li key={star.name}>
                      <button
                        type="button"
                        onPointerEnter={() => setListStar(key)}
                        onPointerLeave={() => setListStar(null)}
                        onFocus={() => setListStar(key)}
                        onBlur={() => setListStar(null)}
                        onClick={() => setListStar(key)}
                        aria-label={[star.name, star.type, star.ly ? formatDistance(star.ly) : null].filter(Boolean).join(', ')}
                        className={`interactive cursor-default rounded-sm transition-[color,text-shadow] duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ice/70 ${
                          active ? 'text-white [text-shadow:0_0_14px_rgb(255_255_255/0.7)]' : 'text-white/70'
                        }`}
                      >
                        {star.name}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  )
}
