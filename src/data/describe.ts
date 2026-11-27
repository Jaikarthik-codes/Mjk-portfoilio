import type { Planet, PlanetKind } from './content'

/** Plain-words labels for each kind of world. */
export const KIND_LABEL: Record<PlanetKind, string> = {
  rocky: 'Rocky planet',
  temperate: 'In the habitable zone',
  'super-earth': 'Super-Earth',
  'mini-neptune': 'Mini-Neptune',
  'ice giant': 'Ice giant',
  'gas giant': 'Gas giant',
  'hot jupiter': 'Hot Jupiter',
}

/** "88 days", "1.5 days", "11.9 years". */
export function formatYear(days: number): string {
  if (days >= 1000) return `${(days / 365.25).toFixed(days >= 3650 ? 0 : 1)} years`
  return `${days < 10 ? Number(days.toFixed(2)) : Math.round(days)} days`
}

/** "Year: 6.1 days · 0.92 × Earth's size" (the size only when it has been measured). */
export function planetSummary(planet: Planet): string {
  const year = `Year: ${formatYear(planet.days)}`
  return planet.sizeKnown === false ? year : `${year} · ${planet.size} × Earth’s size`
}

/** "About 550 light-years away". */
export function formatDistance(ly: number): string {
  return `About ${ly.toLocaleString('en')} light-years away`
}
