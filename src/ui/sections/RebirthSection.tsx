import type { MouseEvent } from 'react'
import { content } from '../../data/content'
import { IMAGE_CREDITS } from '../../data/credits'
import { leaveThroughBlack } from '../../journey/leave'
import { SectionHeading, SectionShell } from './SectionShell'

/** Back to the top, smoothly unless the visitor has asked for reduced motion. */
function startAgain(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
  history.replaceState(null, '', '#origin')
}

/** Chapter 5 — rebirth: the supernova, with the closing words over its blue heart. */
export function RebirthSection() {
  const { rebirth } = content.chapters

  return (
    <SectionShell id="rebirth" className="flex items-center justify-center px-6">
      {/* Sized to fit inside the shell: a share of the screen's height on wide
          screens (where the shell fills the height), of its width on tall ones. */}
      <div className="scrim text-center portrait:w-[min(70vw,22rem)] landscape:w-[min(52vh,30rem)]">
        <SectionHeading id="rebirth" label={rebirth.label}>
          {rebirth.heading}
        </SectionHeading>
        <p className="mt-5 text-[clamp(0.92rem,0.4vw+0.8rem,1.05rem)] font-light leading-relaxed text-white/85">
          {rebirth.body}
        </p>

        {/* The journey goes on to the Sun's own family: a page of its own. */}
        <p className="mt-7">
          <a
            href={content.next.href}
            onClick={leaveThroughBlack}
            className="interactive inline-block rounded-full bg-white/90 px-5 py-2.5 text-sm text-void transition-colors hover:bg-white"
          >
            {content.next.cta} <span aria-hidden="true">→</span>
          </a>
        </p>

        <p className="mt-3 flex flex-wrap items-center justify-center gap-3 text-sm">
          <a
            href="#origin"
            onClick={startAgain}
            className="interactive rounded-full border border-white/25 px-4 py-2 text-white/85 transition-colors hover:border-white/60 hover:text-white"
          >
            {rebirth.again} <span aria-hidden="true">↑</span>
          </a>
          <a
            href="/text/"
            className="interactive rounded-full border border-white/25 px-4 py-2 text-white/85 transition-colors hover:border-white/60 hover:text-white"
          >
            Text version
          </a>
        </p>
      </div>

      {/* Image credits: one line along the bottom of the last screen. */}
      <footer className="absolute inset-x-0 bottom-[max(1rem,2.5svh)] px-6 text-center font-mono text-[9px] leading-relaxed tracking-[0.06em] text-white/40">
        <p>
          Images: {IMAGE_CREDITS.map((credit) => credit.credit).join(' · ')}.{' '}
          <a href="/text/#credits" className="interactive underline decoration-white/25 underline-offset-2 hover:text-white">
            Full credits
          </a>
        </p>
      </footer>
    </SectionShell>
  )
}
