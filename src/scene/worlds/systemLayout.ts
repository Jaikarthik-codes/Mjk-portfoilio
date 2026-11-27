import * as THREE from 'three'
import type { Planet, PlanetKind, PlanetSystem } from '../../data/content'
import { hash01 } from '../../lib/hash'
import { LOOK_PALETTE } from '../../look/palette'
import { LOOK_SCENES } from '../../look/scenes'
import { SHAPE_INDEX, STAGES } from '../config'
import { getGalaxyMatrix } from '../galaxyFrame'

/** One planet, placed in its system. */
export interface PlanetLayout {
  info: Planet
  /** Radius of its (circular) orbit, in world units. Spacing is not to scale. */
  orbit: number
  /** Radius of the planet itself (from its real size, squeezed so giants still fit). */
  size: number
  /** Orbital speed in radians per second: true relative to the other planets of its system. */
  speed: number
  /** Starting angle around the star. */
  phase: number
  /** CSS hex colour, from the kind of world it is. */
  color: string
}

/** One planetary system, placed on the galaxy's arms. */
export interface SystemLayout {
  info: PlanetSystem
  index: number
  /** Position in the galaxy before it is spun and tilted (see galaxyFrame.ts). */
  center: THREE.Vector3
  /** The star's colour (CSS hex). */
  color: string
  /** Outer edge of the system: the furthest orbit plus its planet. */
  radius: number
  planets: PlanetLayout[]
}

const TAU = Math.PI * 2

/** Planet colours by kind of world, from the site palette. */
export const PLANET_COLOURS: Record<PlanetKind, string> = {
  rocky: '#C7865C',
  temperate: LOOK_PALETTE.seaGreen,
  'super-earth': '#D9A77E',
  'mini-neptune': '#9EC2E6',
  'ice giant': LOOK_PALETTE.ice,
  'gas giant': LOOK_PALETTE.gold,
  'hot jupiter': LOOK_PALETTE.ember,
}

/** Star colours: a warm white for Sun-like stars, orange-red for red dwarfs. */
const STAR_COLOURS: Record<PlanetSystem['starKind'], string> = {
  'sun-like': '#F6D9A8',
  'red dwarf': '#E8845A',
}

/**
 * Spots on the spiral arms of the galaxy picture (galaxy.jpg) where systems
 * go, as fractions of the image: (0, 0) is its top left corner. Most are the
 * brightest point of an arm at a different distance from the core (found by
 * blurring the image and searching rings around the centre). The first six
 * go round the galaxy like a clock face, well apart, and clear of the bright
 * foreground star near the bottom right; there is room for 12.
 */
const ARM_SLOTS: [number, number][] = [
  [0.57, 0.1625],
  [0.6615, 0.3967],
  [0.83, 0.56],
  [0.5332, 0.8232],
  [0.2524, 0.7626],
  [0.2372, 0.4228],
  [0.4067, 0.7364],
  [0.6666, 0.2471],
  [0.5444, 0.3414],
  [0.3708, 0.318],
  [0.4908, 0.6347],
  [0.6834, 0.8532],
]

export const SYSTEM_LOOK = {
  /** Orbit radius of the innermost planet. */
  innerOrbit: 0.28,
  /** Space left between neighbouring planets' paths, beyond their own sizes. */
  orbitMargin: 0.026,
  /** Planet radius for a planet of Earth's size, and how much bigger the giants get (logarithmic). */
  planetSize: 0.02,
  planetGrowth: 0.016,
  /** Seconds the innermost planet of each system takes to go round once. */
  innerPeriod: 8,
  /** Diameter of the glow around each star. */
  starSize: 0.46,
}

/**
 * Places one system per entry in content.systems on the galaxy's arms
 * (ARM_SLOTS), with its planets in order from the star outward.
 *
 * Not to scale: orbits are spaced evenly (by the planets' sizes), and planet
 * sizes are squeezed so that Jupiter is not thirty times wider than Mercury.
 * Speeds are true within each system: the innermost planet goes round in
 * SYSTEM_LOOK.innerPeriod seconds, and the others in proportion to their
 * real years. Deterministic: the same content always gives the same galaxy.
 */
export function layoutSystems(systems: PlanetSystem[]): SystemLayout[] {
  const height = STAGES.galaxy.height
  const width = height * LOOK_SCENES.find((scene) => scene.id === STAGES.galaxy.scene)!.aspect

  return systems.map((info, index) => {
    // From the picture to the galaxy's flat frame (x/z, see galaxyFrame.ts):
    // image x → x, image y (downward) → z.
    const [u, v] = ARM_SLOTS[index % ARM_SLOTS.length]
    const center = new THREE.Vector3((u - 0.5) * width, 0, (v - 0.5) * height)

    const fastest = Math.min(...info.planets.map((planet) => planet.days))
    let orbit = SYSTEM_LOOK.innerOrbit
    let previous = 0
    const planets = info.planets.map((planet, k): PlanetLayout => {
      const size = SYSTEM_LOOK.planetSize + SYSTEM_LOOK.planetGrowth * Math.log2(1 + planet.size)
      if (k > 0) orbit += previous + size + SYSTEM_LOOK.orbitMargin
      previous = size
      return {
        info: planet,
        orbit,
        size,
        speed: (TAU / SYSTEM_LOOK.innerPeriod) * (fastest / planet.days),
        phase: hash01(`${info.id}:${planet.name}`) * TAU,
        color: PLANET_COLOURS[planet.kind],
      }
    })

    const outer = planets.reduce((edge, planet) => Math.max(edge, planet.orbit + planet.size), 0.4)
    return {
      info,
      index,
      center,
      color: STAR_COLOURS[info.starKind],
      radius: outer,
      planets,
    }
  })
}

/** Where a planet is relative to its star, at `time`, in the flat galaxy's orientation. */
export function planetOffset(planet: PlanetLayout, time: number, out: THREE.Vector3): THREE.Vector3 {
  const angle = planet.phase + planet.speed * time
  return out.set(Math.cos(angle) * planet.orbit, 0, Math.sin(angle) * planet.orbit)
}

const galaxyMatrix = new THREE.Matrix4()

/** Where a star system is in the world at `time`, after the galaxy's spin and tilt. */
export function systemWorldPosition(system: SystemLayout, time: number, out: THREE.Vector3) {
  return out.copy(system.center).applyMatrix4(getGalaxyMatrix(time, galaxyMatrix))
}

/** Where a planet is in the world at `time`. */
export function planetWorldPosition(
  system: SystemLayout,
  planet: PlanetLayout,
  time: number,
  out: THREE.Vector3,
) {
  return planetOffset(planet, time, out).add(system.center).applyMatrix4(getGalaxyMatrix(time, galaxyMatrix))
}

/** How visible the star systems are, from the particle morph: only while the galaxy has formed. */
export function galaxyVisibility(morph: number): number {
  const galaxy = SHAPE_INDEX.galaxy
  return (
    THREE.MathUtils.smoothstep(morph, galaxy - 0.18, galaxy - 0.01) *
    (1 - THREE.MathUtils.smoothstep(morph, galaxy + 0.02, galaxy + 0.14))
  )
}
