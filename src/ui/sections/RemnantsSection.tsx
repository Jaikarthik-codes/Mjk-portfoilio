import { content } from '../../data/content'
import { SectionHeading, SectionShell } from './SectionShell'

/** Chapter 2 — where stardust comes from: the Crab Nebula, then the Helix Nebula, beside the text. */
export function RemnantsSection() {
  const { remnants } = content.chapters
  return (
    <SectionShell
      id="remnants"
      className="flex px-6 sm:px-[7vw] portrait:items-end portrait:pb-[max(4rem,9svh)] landscape:items-center"
    >
      <div className="scrim max-w-md landscape:max-w-[min(29rem,38vw)]">
        <SectionHeading id="remnants" label={remnants.label}>
          {remnants.heading}
        </SectionHeading>
        <p className="mt-6 text-[clamp(0.95rem,0.5vw+0.8rem,1.1rem)] font-light leading-relaxed text-white/80">
          {remnants.body}
        </p>
      </div>
    </SectionShell>
  )
}
