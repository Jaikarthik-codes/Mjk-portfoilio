import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { rig } from '../../journey/rig'
import { createRng } from '../../lib/random'
import { LOOK_PALETTE } from '../../look/palette'
import { useStore } from '../../store/useStore'
import { placeEdgeMarker } from '../../ui/explore/edgeMarkers'
import type { QualityTier } from '../../lib/device'
import { cameraView } from '../CameraRig'
import { clock, pointerOverride } from '../frame'
import { toScreen, type ScreenPoint } from '../picking'
import { systemWorldPosition } from '../worlds/systemLayout'
import { comet, cometNear, EXPLORE, exploreSystems, hold, steering, stepComet } from './flight'
import glowFragment from './shaders/glow.frag.glsl?raw'
import glowVertex from './shaders/glow.vert.glsl?raw'
import rogueFragment from './shaders/rogue.frag.glsl?raw'
import rogueVertex from './shaders/rogue.vert.glsl?raw'

/**
 * How much each quality tier draws: tail particles (a pool, reused), far
 * stars, and how many tail particles are born per second (a base rate, plus
 * more the faster the comet goes, per unit of speed).
 */
const DETAIL: Record<QualityTier, { tail: number; stars: number; birth: number }> = {
  ultra: { tail: 2400, stars: 9000, birth: 1.8 },
  high: { tail: 1200, stars: 4500, birth: 1 },
  low: { tail: 400, stars: 1800, birth: 0.45 },
}

/** Tail particles born per second at rest, and extra per unit of speed (scaled by `birth` above). */
const BIRTH = { base: 40, perSpeed: 80 }

/**
 * The comet's two tails, as in a real comet: a straight blue one of gas, and a
 * broader, slower golden one of dust. `share` = fraction of particles.
 */
const TAILS = {
  gas: { share: 0.6, life: 1.3, drag: 0.35, spread: 0.12, size: [9, 16], color: LOOK_PALETTE.ice, glow: [2.2, 3.4] },
  dust: { share: 0.4, life: 2.0, drag: 0.18, spread: 0.3, size: [5, 9], color: LOOK_PALETTE.gold, glow: [1.2, 1.8] },
} as const

/** The head's wide halo, in CSS pixels at rest (it swells with speed). */
const HALO = 130

/** Pixel threshold before steering by pointer reaches full speed. */
const STEER_PIXELS = 140

/**
 * Explore mode in the 3D scene: flies the comet (see flight.ts) and draws it
 * with its tails, the faint far stars that show you are moving, and the rogue
 * planet hidden in the dark beyond the arms. It also notices what the comet is
 * near (for the preview cards), points the edge arrows at systems out of view,
 * and has the galaxy's dust make way for the comet as it passes.
 *
 * Mount it right after the frame ticker: the flight runs before the camera,
 * which follows the comet.
 */
export function ExploreMode() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const size = useThree((state) => state.size)
  const quality = useStore((state) => state.quality)
  const detail = DETAIL[quality]

  // ── The tails: a pool of particles, reused in turn ────────────────────────
  const tail = useMemo(() => {
    const count = detail.tail
    const geometry = new THREE.BufferGeometry()
    const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    const life = new THREE.BufferAttribute(new Float32Array(count), 1)
    position.setUsage(THREE.DynamicDrawUsage)
    life.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('position', position)
    geometry.setAttribute('aLife', life)
    geometry.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(count), 1))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    return {
      geometry,
      count,
      velocity: new Float32Array(count * 3),
      decay: new Float32Array(count),
      drag: new Float32Array(count),
      next: 0,
      owed: 0,
      rng: createRng(5),
    }
  }, [detail.tail])

  // ── The head: a white-hot core, a bright ice-blue coma, and a wide faint halo ─
  const head = useMemo(
    () =>
      glowGeometry([
        { position: [0, 0, 0], size: 22, color: new THREE.Color('#ffffff').multiplyScalar(7) },
        { position: [0, 0, 0], size: 50, color: new THREE.Color(LOOK_PALETTE.ice).multiplyScalar(1.1) },
        { position: [0, 0, 0], size: HALO, color: new THREE.Color(LOOK_PALETTE.ice).multiplyScalar(0.3) },
      ]),
    [],
  )

  // ── Far stars: spread wide and deep behind the galaxy, for a sense of motion ─
  const stars = useMemo(() => {
    const rng = createRng(31)
    const tones = [LOOK_PALETTE.white, LOOK_PALETTE.white, LOOK_PALETTE.ice, LOOK_PALETTE.gold]
    return glowGeometry(
      Array.from({ length: detail.stars }, () => ({
        position: [(rng() * 2 - 1) * 46, (rng() * 2 - 1) * 34, -6 - rng() * 42] as [number, number, number],
        size: 1 + rng() * rng() * 2.4,
        color: new THREE.Color(tones[Math.floor(rng() * tones.length)]).multiplyScalar(0.25 + 0.75 * rng() * rng()),
      })),
    )
  }, [detail.stars])

  // ── The rogue planet: a dark world, and a dim red glint that gives it away from afar ─
  const [rx, ry, rz] = EXPLORE.rogue.position
  const glint = useMemo(
    () => glowGeometry([{ position: [rx, ry, rz], size: 22, color: new THREE.Color(0.4, 0.06, 0.035) }]),
    [rx, ry, rz],
  )
  const sphere = useMemo(() => new THREE.SphereGeometry(EXPLORE.rogue.radius, 48, 32), [])

  const materials = useMemo(
    () => ({
      tail: glowMaterial(),
      head: glowMaterial(),
      stars: glowMaterial(30),
      glint: glowMaterial(),
      rogue: new THREE.ShaderMaterial({
        vertexShader: rogueVertex,
        fragmentShader: rogueFragment,
        uniforms: {
          uPresence: { value: 0 },
          uGalaxyDir: { value: new THREE.Vector3(-rx, -ry, -rz).normalize() },
        },
        transparent: true,
      }),
    }),
    [rx, ry, rz],
  )

  useEffect(() => () => tail.geometry.dispose(), [tail])
  useEffect(() => () => stars.dispose(), [stars])
  useEffect(
    () => () => {
      head.dispose()
      glint.dispose()
      sphere.dispose()
      Object.values(materials).forEach((material) => material.dispose())
    },
    [head, glint, sphere, materials],
  )

  const group = useRef<THREE.Group>(null)
  const headPoints = useRef<THREE.Points>(null)
  const planet = useRef<THREE.Mesh>(null)
  const live = useRef({ presence: 0 })
  const scratch = useMemo(() => ({ position: new THREE.Vector3(), screen: { x: 0, y: 0, visible: true } as ScreenPoint }), [])

  // ── Before the camera: fly ─────────────────────────────────────────────────
  useFrame((_, delta) => {
    const store = useStore.getState()
    if (store.explore === 'off' && rig.explore === 0) return
    const step = Math.min(delta, 0.1)
    const flying = store.explore === 'on' && rig.explore > 0.6 && store.activeSystem === null
    stepComet(step, flying, store.calm)
  }, -2)

  // ── After the camera: draw, and see what is around ─────────────────────────
  useFrame((frame, delta) => {
    const store = useStore.getState()
    const state = live.current
    const root = group.current
    if (!root) return
    const step = Math.min(delta, 0.1)

    // The comet is there while exploring, and steps aside while you visit a system.
    const wanted = store.explore === 'off' ? 0 : rig.explore * (store.activeSystem === null ? 1 : 0)
    state.presence = THREE.MathUtils.damp(state.presence, wanted, 5, step)
    if (store.explore === 'off' && rig.explore === 0 && state.presence < 0.002) {
      if (root.visible) {
        root.visible = false
        pointerOverride.active = false
        exploreSystems().forEach((_, i) => placeEdgeMarker(i, 0, 0, size.width, size.height, false))
      }
      return
    }
    root.visible = true

    materials.tail.uniforms.uPresence.value = state.presence
    materials.head.uniforms.uPresence.value = state.presence
    materials.glint.uniforms.uPresence.value = rig.explore
    materials.stars.uniforms.uPresence.value = rig.explore
    materials.rogue.uniforms.uPresence.value = rig.explore
    for (const material of [materials.tail, materials.head, materials.glint, materials.stars]) {
      material.uniforms.uPixelRatio.value = frame.viewport.dpr
    }
    const refDepth = cameraView.scrollDistance * 0.62
    materials.tail.uniforms.uRefDepth.value = refDepth
    materials.head.uniforms.uRefDepth.value = refDepth
    materials.glint.uniforms.uRefDepth.value = refDepth

    // The head, swelling a little with speed.
    headPoints.current?.position.copy(comet.position)
    const speed = comet.velocity.length()
    const sizes = head.getAttribute('aSize') as THREE.BufferAttribute
    sizes.setX(2, HALO + speed * 10)
    sizes.needsUpdate = true

    updateTail(step, state.presence)

    // The planet turns slowly on its tilted axis.
    if (planet.current) planet.current.rotation.y += step * 0.06

    // Where the comet is on screen: for steering by pointer, and for the dust to part around it.
    toScreen(comet.position, camera, size, scratch.screen)
    comet.screen.x = scratch.screen.x
    comet.screen.y = scratch.screen.y
    pointerOverride.active = state.presence > 0.3
    pointerOverride.x = (scratch.screen.x / size.width) * 2 - 1
    pointerOverride.y = 1 - (scratch.screen.y / size.height) * 2

    if (hold.active) {
      const dx = hold.x - comet.screen.x
      const dy = hold.y - comet.screen.y
      const length = Math.hypot(dx, dy) || 1
      const strength = Math.min(1, length / STEER_PIXELS)
      steering.pointer.x = (dx / length) * strength
      steering.pointer.y = (-dy / length) * strength
    } else {
      steering.pointer.x = steering.pointer.y = 0
    }

    // What is the comet near? (Only while flying, not on the way in or out.)
    const flying = store.explore === 'on' && rig.explore > 0.95 && store.activeSystem === null
    const near = flying ? cometNear() : null
    if (near !== store.exploreNear && (flying || store.exploreNear !== null)) {
      useStore.setState({ exploreNear: near, rogueFound: store.rogueFound || near === 'rogue' })
    }

    // Arrows at the screen's edge toward systems out of view.
    exploreSystems().forEach((system, i) => {
      systemWorldPosition(system, clock.time, scratch.position)
      toScreen(scratch.position, camera, size, scratch.screen)
      placeEdgeMarker(i, scratch.screen.x, scratch.screen.y, size.width, size.height, flying)
    })
  })

  /** Ages the tail particles, and adds new ones at the head (more the faster it goes). */
  function updateTail(step: number, presence: number) {
    const position = tail.geometry.getAttribute('position') as THREE.BufferAttribute
    const life = tail.geometry.getAttribute('aLife') as THREE.BufferAttribute
    const sizes = tail.geometry.getAttribute('aSize') as THREE.BufferAttribute
    const colors = tail.geometry.getAttribute('aColor') as THREE.BufferAttribute
    const p = position.array as Float32Array
    const l = life.array as Float32Array
    const v = tail.velocity

    for (let i = 0; i < tail.count; i++) {
      if (l[i] <= 0) continue
      l[i] = Math.max(0, l[i] - tail.decay[i] * step)
      const slow = Math.exp(-tail.drag[i] * step)
      v[i * 3] *= slow
      v[i * 3 + 1] *= slow
      v[i * 3 + 2] *= slow
      p[i * 3] += v[i * 3] * step
      p[i * 3 + 1] += v[i * 3 + 1] * step
      p[i * 3 + 2] += v[i * 3 + 2] * step
    }

    // New particles: spread along the stretch the head covered this frame, so the tail has no gaps.
    const speed = comet.velocity.length()
    tail.owed += step * (BIRTH.base + BIRTH.perSpeed * speed) * detail.birth * (presence > 0.05 ? 1 : 0)
    const rng = tail.rng
    const color = new THREE.Color()
    while (tail.owed >= 1) {
      tail.owed -= 1
      const i = tail.next
      tail.next = (tail.next + 1) % tail.count
      const kind = rng() < TAILS.gas.share ? TAILS.gas : TAILS.dust
      const back = rng() * step
      const jitter = () => (rng() * 2 - 1) * 0.035
      p[i * 3] = comet.position.x - comet.velocity.x * back + jitter()
      p[i * 3 + 1] = comet.position.y - comet.velocity.y * back + jitter()
      p[i * 3 + 2] = comet.position.z + jitter()
      // Streaming back from the head, and spreading out.
      const keep = kind === TAILS.gas ? 0.3 : 0.12
      v[i * 3] = -comet.velocity.x * keep + (rng() * 2 - 1) * kind.spread
      v[i * 3 + 1] = -comet.velocity.y * keep + (rng() * 2 - 1) * kind.spread
      v[i * 3 + 2] = (rng() * 2 - 1) * kind.spread * 0.5
      l[i] = 1
      tail.decay[i] = 1 / (kind.life * (0.75 + 0.5 * rng()))
      tail.drag[i] = kind.drag
      sizes.setX(i, kind.size[0] + (kind.size[1] - kind.size[0]) * rng())
      color.set(kind.color).multiplyScalar(kind.glow[0] + (kind.glow[1] - kind.glow[0]) * rng())
      colors.setXYZ(i, color.r, color.g, color.b)
      sizes.needsUpdate = true
      colors.needsUpdate = true
    }
    position.needsUpdate = true
    life.needsUpdate = true
  }

  return (
    <group ref={group} visible={false}>
      <points geometry={stars} material={materials.stars} frustumCulled={false} renderOrder={4} />
      <mesh ref={planet} geometry={sphere} material={materials.rogue} position={[rx, ry, rz]} rotation={[0.42, 0, 0.18]} renderOrder={4} />
      <points geometry={glint} material={materials.glint} frustumCulled={false} renderOrder={5} />
      <points geometry={tail.geometry} material={materials.tail} frustumCulled={false} renderOrder={6} />
      <points ref={headPoints} geometry={head} material={materials.head} frustumCulled={false} renderOrder={7} />
    </group>
  )
}

/** Points of light that fade with age (see shaders/glow.*.glsl), drawn additively. */
function glowMaterial(refDepth = 10) {
  return new THREE.ShaderMaterial({
    vertexShader: glowVertex,
    fragmentShader: glowFragment,
    uniforms: {
      uPixelRatio: { value: 1 },
      uPresence: { value: 0 },
      uRefDepth: { value: refDepth },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

/** A fixed set of glow points. */
function glowGeometry(points: { position: [number, number, number]; size: number; color: THREE.Color }[]) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap((point) => point.position), 3))
  geometry.setAttribute('aLife', new THREE.Float32BufferAttribute(points.map(() => 1), 1))
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(points.map((point) => point.size), 1))
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(points.flatMap((point) => point.color.toArray()), 3))
  return geometry
}
