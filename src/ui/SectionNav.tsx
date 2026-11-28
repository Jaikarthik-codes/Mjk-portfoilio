import type { MouseEvent } from 'react'
import { content } from '../data/content'
import { enterExplore } from '../features/explore'
import { leaveThroughBlack } from '../journey/leave'
import { SECTION_IDS, type SectionId } from '../journey/sections'
import { useStore } from '../store/useStore'

/** Scrolls to a section smoothly, unless the visitor has asked for reduced motion. */
function goToSection(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
  const section = document.getElementById(id)
  if (!section) return // fall back to the link's normal jump
  event.preventDefault()
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  section.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}

/** The small glass buttons in the top corner. */
const PILL =
  'rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/85 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-ice/70'

/**
 * The floating navigation: the site's name in the corner, buttons to explore
 * the galaxy and for the text version in the other, and a column of dots,
 * one per chapter, with the current chapter's name beside its dot.
 */
export function SectionNav() {
  const current = useStore((state) => state.currentSection)
  // Out of the way while visiting a planetary system or exploring (the page is inert then anyway).
  const away = useStore((state) => state.activeSystem !== null || state.explore !== 'off')
  const hide = `transition-opacity duration-500 ${away ? 'pointer-events-none opacity-0' : 'opacity-100'}`

  return (
    <>
      <a
        href="#origin"
        onClick={(event) => goToSection(event, 'origin')}
        className={`${hide} fixed left-5 top-5 z-20 font-mono text-[11px] uppercase tracking-[0.22em] text-white/80 hover:text-white sm:left-7 sm:top-7`}
      >
        {content.title}
      </a>

      {/* Always within reach: flying through the galaxy, and the whole story as plain text. */}
      <div className={`${hide} fixed right-4 top-4 z-20 flex items-center gap-2 sm:right-6 sm:top-6`}>
        <button type="button" onClick={enterExplore} className={PILL}>
          <span aria-hidden="true" className="mr-1.5 text-ice">✦</span>
          {content.explore.navLabel}
        </button>
        <a href="/text/" className={PILL}>
          Text version
        </a>
      </div>

      <nav aria-label="Sections" className={`${hide} fixed right-2 top-1/2 z-20 -translate-y-1/2 sm:right-5`}>
        <ol className="flex flex-col items-end">
          {SECTION_IDS.map((id, index) => {
            const active = index === current
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => goToSection(event, id)}
                  aria-current={active ? 'true' : undefined}
                  className="group flex items-center justify-end gap-3 py-2.5 pl-6 pr-2"
                >
                  {/* The name shows for the current section, and for any dot you hover or focus. */}
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.26em] transition-all duration-300 max-sm:sr-only ${
                      active
                        ? 'text-white opacity-100'
                        : 'translate-x-1 text-white opacity-0 group-hover:translate-x-0 group-hover:opacity-70 group-focus-visible:translate-x-0 group-focus-visible:opacity-70'
                    }`}
                  >
                    {content.chapters[id].label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-6 bg-white shadow-[0_0_12px_rgba(169,204,255,0.9)]'
                        : 'w-1.5 bg-white/35 group-hover:bg-white/80'
                    }`}
                  />
                </a>
              </li>
            )
          })}

          {/* After the last chapter: the Solar System, on a page of its own. A
              ring rather than a dot, and its name shows once you reach the end. */}
          <li>
            <a
              href={content.next.href}
              onClick={leaveThroughBlack}
              className="group flex items-center justify-end gap-3 py-2.5 pl-6 pr-2"
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.26em] text-white transition-all duration-300 max-sm:sr-only ${
                  current === SECTION_IDS.length - 1
                    ? 'opacity-70 group-hover:opacity-100 group-focus-visible:opacity-100'
                    : 'translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-70 group-focus-visible:translate-x-0 group-focus-visible:opacity-70'
                }`}
              >
                {content.next.label} <span aria-hidden="true">→</span>
              </span>
              <span
                aria-hidden="true"
                className="block h-2 w-2 rounded-full border border-white/55 transition-colors duration-300 group-hover:border-white"
              />
            </a>
          </li>
        </ol>
      </nav>
    </>
  )
}
