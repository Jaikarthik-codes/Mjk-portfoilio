import * as THREE from 'three'
import { content } from '../../data/content'
import { clock } from '../frame'
import { layoutSystems, systemWorldPosition, type SystemLayout } from '../worlds/systemLayout'

/**
 * Explore mode's flight: the comet, and how it moves.
 *
 * The galaxy faces the camera (GALAXY_SHAPE.tilt stands its disc up), so its
 * disc is the world's x/y plane. The comet flies just in front of it, and the
 * controls follow the screen: up is up, whichever way the comet is pointing.
 * The camera keeps looking at the galaxy nearly face-on, as everywhere else:
 * its gas is a photograph on a flat plane, and from a low angle it would look
 * like one.
 *
 * Plain objects, like the rig: they change every frame and are read in the
 * render loop, so they stay out of React.
 */
export const EXPLORE = {
  /** Cruising speed, and with Shift held, in world units per second (the galaxy is 15 across). */
  speed: 3.2,
  boost: 6.5,
  /** How quickly the comet reaches the speed you ask for, and how quickly it coasts to a stop (per second). */
  thrust: 4.5,
  drag: 1.6,
  /** How far in front of the galaxy's disc the comet flies. */
  height: 0.8,
  /** How far from the galaxy's centre the comet may roam before it is turned gently back. */
  bounds: 14,
  /** How near counts as "near" a planetary system, beyond its outermost orbit. */
  reach: 0.9,
  /**
   * The hidden rogue planet: out in the dark beyond the top-left of the
   * galaxy, where no system's marker points. Not to scale, like everything
   * in the galaxy.
   */
  rogue: { position: [-10.4, 7.2, 0.3] as const, radius: 0.34, reach: 1.4 },
  /** The camera looks this many seconds of travel ahead of the comet … */
  lead: 0.32,
  /** … and follows it this tightly (per second). */
  follow: 3.2,
}

/** What each control is asking for, -1..1 on each axis (x right, y up the screen). */
export const steering = {
  keys: { x: 0, y: 0 },
  /** Holding the mouse button (or a finger) down: fly toward it. */
  pointer: { x: 0, y: 0 },
  /** The on-screen joystick (touch screens). */
  stick: { x: 0, y: 0 },
  /** Shift: go faster. */
  boost: false,
}

/**
 * The mouse button (or a finger) held down on the sky. Written by the explore
 * controls (ui/explore/ExploreHud.tsx); the scene turns it into `steering.pointer`.
 */
export const hold = {
  active: false,
  /** Where the pointer is, in CSS pixels. */
  x: 0,
  y: 0,
  /** True when the last press steered the comet (held, or dragged) rather than being a click. */
  steered: false,
}

export const comet = {
  position: new THREE.Vector3(0, 0, EXPLORE.height),
  velocity: new THREE.Vector3(),
  /** Where the camera looks: the comet, a little ahead of it (smoothed). */
  view: new THREE.Vector3(0, 0, EXPLORE.height),
  /** Where the comet is on screen, in CSS pixels (written by the scene each frame). */
  screen: { x: 0, y: 0 },
}

let systems: SystemLayout[] | null = null

/** The planetary systems' layout (the same one the galaxy draws, see systemLayout.ts). */
export function exploreSystems(): SystemLayout[] {
  return (systems ??= layoutSystems(content.systems))
}

const target = new THREE.Vector3()
const scratch = new THREE.Vector3()

/**
 * Moves the comet one frame. `enabled` = the visitor is in control (not
 * gliding in or out, not visiting a system). With reduced motion the camera
 * follows without lag.
 */
export function stepComet(delta: number, enabled: boolean, calm: boolean) {
  const { keys, pointer, stick } = steering
  let x = keys.x + pointer.x + stick.x
  let y = keys.y + pointer.y + stick.y
  const length = Math.hypot(x, y)
  if (length > 1) {
    x /= length
    y /= length
  }
  const steered = enabled && length > 0.01
  const top = steering.boost ? EXPLORE.boost : EXPLORE.speed
  target.set(steered ? x * top : 0, steered ? y * top : 0, 0)
  comet.velocity.lerp(target, 1 - Math.exp(-(steered ? EXPLORE.thrust : EXPLORE.drag) * delta))

  // Past the edge of the explorable space, turn back toward the galaxy.
  const { position, velocity } = comet
  const r = Math.hypot(position.x, position.y)
  if (r > EXPLORE.bounds) {
    const push = (r - EXPLORE.bounds) * 6 * delta
    velocity.x -= (position.x / r) * push
    velocity.y -= (position.y / r) * push
  }

  position.addScaledVector(velocity, delta)
  position.z = EXPLORE.height

  target.copy(position).addScaledVector(velocity, EXPLORE.lead)
  comet.view.lerp(target, 1 - Math.exp(-(calm ? 14 : EXPLORE.follow) * delta))
}

/**
 * Puts the comet just beside planetary system `index`, inside the distance
 * that counts as near it: on the side it came from, or (when it was far away)
 * on the side toward the galaxy's centre. The camera's aim jumps with it, so
 * call this while the camera is busy elsewhere (gliding in, or visiting).
 */
export function placeCometNear(index: number, towardCentre = false) {
  const system = exploreSystems()[index]
  if (!system) return
  systemWorldPosition(system, clock.time, scratch)
  const reach = system.radius + EXPLORE.reach
  let dx = comet.position.x - scratch.x
  let dy = comet.position.y - scratch.y
  let length = Math.hypot(dx, dy)
  if (towardCentre || length > reach * 3 || length < 1e-3) {
    dx = -scratch.x
    dy = -scratch.y
    length = Math.hypot(dx, dy) || 1
  }
  const distance = system.radius + EXPLORE.reach * 0.55
  comet.position.set(scratch.x + (dx / length) * distance, scratch.y + (dy / length) * distance, EXPLORE.height)
  comet.velocity.set(0, 0, 0)
  comet.view.copy(comet.position)
}

/** What the comet is near right now: a planetary system's index, 'rogue', or null. */
export function cometNear(): number | 'rogue' | null {
  let best: number | 'rogue' | null = null
  let bestScore = 1
  exploreSystems().forEach((system, index) => {
    systemWorldPosition(system, clock.time, scratch)
    const score =
      Math.hypot(comet.position.x - scratch.x, comet.position.y - scratch.y) / (system.radius + EXPLORE.reach)
    if (score < bestScore) {
      bestScore = score
      best = index
    }
  })
  const [rx, ry] = EXPLORE.rogue.position
  if (Math.hypot(comet.position.x - rx, comet.position.y - ry) / EXPLORE.rogue.reach < bestScore) best = 'rogue'
  return best
}
