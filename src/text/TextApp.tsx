import type { ReactNode } from 'react'
import { content, type Caption } from '../data/content'
import { IMAGE_CREDITS } from '../data/credits'
import { formatDistance, KIND_LABEL, planetSummary } from '../data/describe'
import { pickConstellations } from '../scene/sky/catalogue'

/**
 * The text version (/text): the whole story as plain, fast, readable HTML —
 * no 3D, no scroll effects. For slow devices, screen readers, printing and
 * anyone in a hurry. All text comes from src/data/content.ts (and the star
 * facts from src/scene/sky/catalogue.ts).
 */
export function TextApp() {
  const { chapters, captions } = content

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 text-white/85 sm:py-16">
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 border-b border-white/10 pb-8">
        <div>
          <h1 className="text-4xl font-light tracking-tight text-white">{content.title}</h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.3em] text-ice">{content.tagline}</p>
        </div>
        <nav aria-label="Links" className="text-sm">
          <a href="/" className="underline decoration-white/30 underline-offset-4 hover:text-white">
            The 3D version
          </a>
        </nav>
      </header>

      <main>
        <Section id="origin" title={chapters.origin.label}>
          <Figure caption={captions.stardust} />
        </Section>

        <Section id="remnants" title={chapters.remnants.label} heading={chapters.remnants.heading}>
          <p className="text-lg font-light leading-relaxed">{chapters.remnants.body}</p>
          <Figure caption={captions.crab} />
          <Figure caption={captions.helix} />
        </Section>

        <Section id="sky" title={chapters.sky.label} heading={chapters.sky.heading}>
          <p className="font-light leading-relaxed">{chapters.sky.body}</p>
          {pickConstellations(content.constellations).map((constellation) => (
            <section key={constellation.id} aria-labelledby={`${constellation.id}-heading`} className="mt-7">
              <h3 id={`${constellation.id}-heading`} className="text-lg text-white">
                {constellation.name} <span className="text-sm font-light italic text-white/50">— {constellation.meaning}</span>
              </h3>
              <ul className="mt-2 space-y-1 text-sm font-light">
                {constellation.stars.map((star) => (
                  <li key={star.name}>
                    <span className="text-white">{star.name}</span>
                    {star.type && <> — {star.type}</>}
                    {star.ly && <span className="text-white/50">. {formatDistance(star.ly)}.</span>}
                    {star.note && <span className="text-white/60"> {star.note}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <Figure caption={captions.sky} />
        </Section>

        <Section id="worlds" title={chapters.worlds.label} heading={chapters.worlds.heading}>
          <p className="font-light leading-relaxed">{chapters.worlds.body}</p>
          {content.systems.map((system) => (
            <section key={system.id} aria-labelledby={`${system.id}-heading`} className="mt-9">
              <h3 id={`${system.id}-heading`} className="text-xl font-normal text-white">
                {system.name}
              </h3>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-ice/80">
                {system.star} · {system.distance}
              </p>
              <p className="mt-3 font-light leading-relaxed">{system.summary}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 font-light text-white/75 marker:text-ice/70">
                {system.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              <table className="mt-4 w-full text-left text-sm font-light">
                <caption className="sr-only">The planets of {system.name}, from the star outward</caption>
                <thead className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                  <tr>
                    <th scope="col" className="py-1 pr-3 font-normal">Planet</th>
                    <th scope="col" className="py-1 pr-3 font-normal">Kind</th>
                    <th scope="col" className="py-1 font-normal">Year and size</th>
                  </tr>
                </thead>
                <tbody>
                  {system.planets.map((planet) => (
                    <tr key={planet.name} className="border-t border-white/10 align-top">
                      <th scope="row" className="py-1.5 pr-3 font-normal text-white">{planet.name}</th>
                      <td className="py-1.5 pr-3">{KIND_LABEL[planet.kind]}<span className="block text-white/55">{planet.fact}</span></td>
                      <td className="py-1.5 text-white/70">{planetSummary(planet)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {system.link && (
                <p className="mt-3 text-sm">
                  <ExternalLink href={system.link.url}>{system.link.label}</ExternalLink>
                </p>
              )}
            </section>
          ))}
          {/* The planet explore mode hides in the dark: here for anyone who cannot fly there. */}
          <section aria-labelledby="rogue-heading" className="mt-9">
            <h3 id="rogue-heading" className="text-xl font-normal text-white">
              {content.explore.rogue.name}
            </h3>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-ice/80">
              {content.explore.rogue.kind} · {content.explore.rogue.distance}
            </p>
            <p className="mt-3 font-light leading-relaxed">{content.explore.rogue.summary}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 font-light text-white/75 marker:text-ice/70">
              {content.explore.rogue.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <p className="mt-2 text-sm font-light text-white/55">
              In the 3D version it hides in the dark beyond the galaxy’s arms, for you to find when you explore the galaxy.
            </p>
          </section>

          <p className="mt-8 text-sm font-light text-white/55">{chapters.worlds.note}</p>
          <Figure caption={captions.galaxy} />
        </Section>

        <Section id="rebirth" title={chapters.rebirth.label} heading={chapters.rebirth.heading}>
          <p className="text-lg font-light leading-relaxed">{chapters.rebirth.body}</p>
          <Figure caption={captions.supernova} />
        </Section>

        <Section id="next" title="Next" heading={content.next.label}>
          <p className="font-light leading-relaxed">
            The journey goes on in 3D: the Sun with all eight planets circling it, each at its true pace.{' '}
            <a href={content.next.href} className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
              {content.next.cta} <span aria-hidden="true">→</span>
            </a>
          </p>
        </Section>

        <Section id="credits" title="Image credits">
          <p className="font-light text-white/70">The pictures in the 3D version are real astronomical images and an 1824 star atlas:</p>
          <ul className="mt-4 space-y-3 text-sm font-light">
            {IMAGE_CREDITS.map((credit) => (
              <li key={credit.subject}>
                <span className="text-white">{credit.subject}</span> — {credit.credit}.{' '}
                <span className="text-white/50">
                  {credit.licence}. Used for: {credit.usedFor}.
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </div>
  )
}

function Section({ id, title, heading, children }: { id: string; title: string; heading?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="border-b border-white/10 py-10">
      <h2 id={`${id}-heading`} className="mb-5 font-mono text-[11px] uppercase tracking-[0.32em] text-white/50">
        {title}
      </h2>
      {heading && <p className="mb-4 text-2xl font-light tracking-tight text-white">{heading}</p>}
      {children}
    </section>
  )
}

/** A picture's caption, standing in for the picture. */
function Figure({ caption }: { caption: Caption }) {
  return (
    <p className="mt-5 border-l border-ice/40 pl-3 text-sm font-light text-white/60">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ice/80">Picture: {caption.title}</span>
      <span className="mt-0.5 block">{caption.detail}</span>
    </p>
  )
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
      {children} <span aria-hidden="true">↗</span>
    </a>
  )
}
