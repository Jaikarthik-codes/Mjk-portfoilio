import { useEffect, useRef, useState } from 'react'
import { content, type Caption } from '../data/content'
import { rig } from '../journey/rig'
import { useStore } from '../store/useStore'

/** One caption per picture, in the order the particles visit them (rig.morph 0 … 5). */
const CAPTIONS: Caption[] = [
  content.captions.stardust,
  content.captions.crab,
  content.captions.helix,
  content.captions.sky,
  content.captions.galaxy,
  content.captions.supernova,
]

/**
 * What you are looking at: a small caption in the top corner naming the picture
 * on screen (and how far away it is), which changes as you scroll — fading
 * out mid-change, while the particles are in flight.
 *
 * Decorative here (hidden from screen readers): the text version carries the
 * same captions.
 */
export function ImageCaption() {
  const [index, setIndex] = useState(0)
  const element = useRef<HTMLDivElement>(null)
  const away = useStore((state) => state.activeSystem !== null || state.explore !== 'off')
  const ready = useStore((state) => state.introDone)

  // Follow the scroll every frame, but only re-render when the picture changes.
  useEffect(() => {
    let current = 0
    let frame = requestAnimationFrame(function tick() {
      const morph = rig.morph
      const nearest = Math.max(0, Math.min(CAPTIONS.length - 1, Math.round(morph)))
      if (nearest !== current) {
        current = nearest
        setIndex(nearest)
      }
      // Fully shown at rest, gone halfway between two pictures.
      const between = Math.abs(morph - nearest)
      if (element.current) element.current.style.opacity = String(Math.max(0, 1 - between / 0.3))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const caption = CAPTIONS[index]
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed right-5 top-16 z-20 max-w-[min(20rem,62vw)] text-right transition-[visibility] sm:right-7 sm:top-[4.75rem] ${
        away || !ready ? 'invisible' : ''
      }`}
    >
      <div ref={element} className="border-r border-ice/40 pr-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-ice/80">{caption.title}</p>
        <p className="mt-1 text-[11px] font-light leading-snug text-white/55">{caption.detail}</p>
      </div>
    </div>
  )
}
