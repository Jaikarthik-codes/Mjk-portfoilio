import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { content } from '../../data/content'
import { rig } from '../../journey/rig'
import { openSystem } from '../../journey/warp'
import { hold } from '../explore/flight'
import { useStore } from '../../store/useStore'
import { KIND_LABEL, planetSummary } from '../../data/describe'
import { moveTooltip } from '../../ui/tooltipAnchor'
import { GALAXY_SHAPE } from '../config'
import { clock } from '../frame'
import { getGalaxyMatrix } from '../galaxyFrame'
import { createSpriteGeometry } from '../instanced'
import { createStarMaterial } from '../materials'
import { overlayScene } from '../overlay'
import { isPageControl, nearest, pixelsAcross, toScreen, type ScreenPoint } from '../picking'
import { pointer } from '../pointer'
import planetFragment from '../shaders/planet.frag.glsl?raw'
import planetVertex from '../shaders/planet.vert.glsl?raw'
import dotFragment from './shaders/dot.frag.glsl?raw'
import dotVertex from './shaders/dot.vert.glsl?raw'
import highlightGlsl from './shaders/highlight.glsl?raw'
import markerFragment from './shaders/marker.frag.glsl?raw'
import markerVertex from './shaders/marker.vert.glsl?raw'
import orbitFragment from './shaders/orbit.frag.glsl?raw'
import orbitVertex from './shaders/orbit.vert.glsl?raw'
import {
  galaxyVisibility,
  layoutSystems,
  planetOffset,
  planetWorldPosition,
  SYSTEM_LOOK,
  systemWorldPosition,
} from './systemLayout'

/** Smallest hover target around a star system, in CSS pixels (also the marker ring's smallest radius). */
const MIN_REACH = 26
/** The overlay's look, matching the constellations: 1 px lines in #7FA6D9. */
const LINE = '#7FA6D9'
const LINE_LIT = '#E6EEFF'
/** Planet dots seen from across the galaxy, CSS pixels. */
const DOT_SIZE = 3.6

/**
 * The Worlds chapter's planetary systems (content.systems), sitting on the
 * spiral galaxy's arms and turning with it. Each has a star (drawn like the
 * hero stars among the particles), its real planets,
 * and, drawn crisply on top in the overlay (see overlay.tsx), its orbits and
 * a thin marker ring.
 *
 * From across the galaxy the planets are coloured dots; warp in and they
 * become small lit worlds circling their star.
 *
 * Point at a system to see its name; click (or tap) it to fly in. While
 * visiting, point at a planet to see what kind of world it is.
 */
export function StarSystems() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const size = useThree((state) => state.size)
  const quality = useStore((state) => state.quality)

  const systems = useMemo(() => layoutSystems(content.systems), [])
  const planets = useMemo(
    () =>
      systems.flatMap((system) =>
        system.planets.map((planet, planetIndex) => ({ system, planet, planetIndex })),
      ),
    [systems],
  )

  // ── Geometry and materials (made once) ──────────────────────────────────────
  const starGeometry = useMemo(
    () =>
      createSpriteGeometry(
        systems.map((system) => ({
          center: system.center.toArray(),
          color: new THREE.Color(system.color),
          size: SYSTEM_LOOK.starSize,
          tag: [system.index, 0],
          seed: (system.index * 0.618) % 1,
        })),
      ),
    [systems],
  )

  // One square per orbit, lying in the orbital plane (orbit.frag.glsl draws the circle).
  const orbitGeometry = useMemo(() => {
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3))
    geometry.setIndex([0, 1, 2, 2, 1, 3])
    const center: number[] = []
    const radius: number[] = []
    const color: number[] = []
    const tag: number[] = []
    planets.forEach(({ system, planet, planetIndex }) => {
      center.push(...system.center.toArray())
      radius.push(planet.orbit)
      color.push(...new THREE.Color(planet.color).toArray())
      tag.push(system.index, planetIndex)
    })
    geometry.setAttribute('aCenter', new THREE.InstancedBufferAttribute(new Float32Array(center), 3))
    geometry.setAttribute('aRadius', new THREE.InstancedBufferAttribute(new Float32Array(radius), 1))
    geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(color), 3))
    geometry.setAttribute('aTag', new THREE.InstancedBufferAttribute(new Float32Array(tag), 2))
    geometry.instanceCount = planets.length
    return geometry
  }, [planets])

  // A marker ring around each system, and a dot per planet (moved every frame).
  const markerGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(systems.flatMap((s) => s.center.toArray()), 3))
    geometry.setAttribute('aRadius', new THREE.Float32BufferAttribute(systems.map((s) => s.radius), 1))
    geometry.setAttribute('aIndex', new THREE.Float32BufferAttribute(systems.map((s) => s.index), 1))
    geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(systems.map((s) => (s.index * 0.618) % 1), 1))
    return geometry
  }, [systems])
  const dotGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(planets.length * 3), 3))
    geometry.setAttribute(
      'aColor',
      new THREE.Float32BufferAttribute(planets.flatMap(({ planet }) => new THREE.Color(planet.color).toArray()), 3),
    )
    geometry.setAttribute('aTag', new THREE.Float32BufferAttribute(planets.flatMap(({ system, planetIndex }) => [system.index, planetIndex]), 2))
    return geometry
  }, [planets])

  // One sphere, drawn once per planet, plus per-planet colour, star and tag.
  const planetGeometry = useMemo(() => {
    const detail = quality === 'low' ? [18, 12] : [32, 20]
    const geometry = new THREE.SphereGeometry(1, detail[0], detail[1])
    const color = new Float32Array(planets.length * 3)
    const star = new Float32Array(planets.length * 3)
    const tag = new Float32Array(planets.length * 2)
    const seed = new Float32Array(planets.length)
    planets.forEach(({ system, planet, planetIndex }, i) => {
      const c = new THREE.Color(planet.color)
      color.set([c.r, c.g, c.b], i * 3)
      star.set(system.center.toArray(), i * 3)
      tag.set([system.index, planetIndex], i * 2)
      seed[i] = (i * 0.754877) % 1
    })
    geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(color, 3))
    geometry.setAttribute('aStar', new THREE.InstancedBufferAttribute(star, 3))
    geometry.setAttribute('aTag', new THREE.InstancedBufferAttribute(tag, 2))
    geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1))
    return geometry
  }, [planets, quality])

  const starMaterial = useMemo(() => createStarMaterial({ pointerPush: false, minPixels: 34, spikes: 0.8 }), [])
  const planetMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
        uniforms: {
          uVisible: { value: 0 },
          uHighlight: { value: -1 },
          uHighlightSub: { value: -1 },
          uHover: { value: 0 },
          uActive: { value: -1 },
          uFocus: { value: 0 },
        },
        // Solid worlds: they hide what is behind them (unlike the glowing stars).
        transparent: true,
      }),
    [],
  )
  const overlay = useMemo(() => createOverlayMaterials(), [])

  useEffect(() => () => starGeometry.dispose(), [starGeometry])
  useEffect(() => () => orbitGeometry.dispose(), [orbitGeometry])
  useEffect(() => () => markerGeometry.dispose(), [markerGeometry])
  useEffect(() => () => dotGeometry.dispose(), [dotGeometry])
  useEffect(() => () => planetGeometry.dispose(), [planetGeometry])
  useEffect(
    () => () => {
      starMaterial.dispose()
      planetMaterial.dispose()
      Object.values(overlay).forEach((material) => material.dispose())
    },
    [starMaterial, planetMaterial, overlay],
  )

  // ── Per-frame state ──────────────────────────────────────────────────────────
  const group = useRef<THREE.Group>(null)
  const overlayGroup = useRef<THREE.Group>(null)
  const planetMesh = useRef<THREE.InstancedMesh>(null)
  const scratch = useMemo(
    () => ({ position: new THREE.Vector3(), matrix: new THREE.Matrix4() }),
    [],
  )
  const systemScreen = useMemo(() => systems.map((): ScreenPoint => ({ x: 0, y: 0, visible: false })), [systems])
  const systemReach = useMemo(() => systems.map(() => MIN_REACH), [systems])
  const planetScreen = useMemo(() => planets.map((): ScreenPoint => ({ x: 0, y: 0, visible: false })), [planets])
  const planetReach = useMemo(() => planets.map(() => 12), [planets])
  const live = useRef({ visible: 0, browsing: false, litSystem: -1, litPlanet: -1, hover: 0, pointing: false })

  // Click or tap a star system to warp to it.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const state = live.current
      if (!state.browsing || isPageControl(event.target)) return
      // Exploring, a press that was held or dragged steered the comet: not a click.
      const explore = useStore.getState().explore
      if (explore === 'leaving' || (explore === 'on' && hold.steered)) return
      // Fingers are less precise than a cursor, so taps get a bigger target.
      const reach = systemReach.map((r) => r * (pointer.type === 'touch' ? 1.3 : 1))
      const index = nearest(systemScreen, event.clientX, event.clientY, reach)
      if (index >= 0) openSystem(index)
    }
    window.addEventListener('click', onClick)
    return () => window.removeEventListener('click', onClick)
  }, [systemScreen, systemReach])

  useFrame((frame, delta) => {
    const state = live.current
    const store = useStore.getState()
    const time = clock.time
    const active = store.activeSystem

    // While visiting, the systems are always there; otherwise only while the galaxy has formed.
    const visible = active !== null ? 1 : galaxyVisibility(rig.morph)
    state.visible = visible
    // "Browsing" = looking at the whole galaxy, free to pick a system.
    state.browsing = active === null && visible > 0.6

    const root = group.current
    const marks = overlayGroup.current
    if (!root || !marks) return
    root.visible = marks.visible = visible > 0.001
    if (!root.visible) {
      if (state.litSystem !== -1 || state.litPlanet !== -1) light(-1, -1)
      setPointing(false)
      return
    }

    // Ride along with the galaxy's spin and tilt (the overlay marks too).
    getGalaxyMatrix(time, root.matrix)
    root.matrixWorldNeedsUpdate = true
    marks.matrix.copy(root.matrix)
    marks.matrixWorldNeedsUpdate = true

    // Planets: move each one along its orbit — the lit spheres (seen up close)
    // and the dots (seen from afar). Growing the spheres in with `visible`
    // makes the systems "condense" as the galaxy forms.
    const mesh = planetMesh.current
    const dots = dotGeometry.getAttribute('position') as THREE.BufferAttribute
    planets.forEach(({ system, planet }, i) => {
      planetOffset(planet, time, scratch.position).add(system.center)
      dots.setXYZ(i, scratch.position.x, scratch.position.y, scratch.position.z)
      if (mesh) {
        const radius = planet.size * (0.3 + 0.7 * visible)
        scratch.matrix.makeScale(radius, radius, radius).setPosition(scratch.position)
        mesh.setMatrixAt(i, scratch.matrix)
      }
    })
    dots.needsUpdate = true
    if (mesh) mesh.instanceMatrix.needsUpdate = true

    // The system being visited glows a little brighter as we arrive.
    const visiting = active ?? -1
    starMaterial.uniforms.uVisible.value = visible
    starMaterial.uniforms.uActive.value = visiting
    starMaterial.uniforms.uFocus.value = rig.warp
    // The stars' spikes turn with the galaxy, like the particles' (see particles.vert.glsl).
    starMaterial.uniforms.uSpikeAngle.value = -time * GALAXY_SHAPE.spin
    planetMaterial.uniforms.uVisible.value = Math.min(1, visible * 1.5)
    planetMaterial.uniforms.uActive.value = visiting
    planetMaterial.uniforms.uFocus.value = rig.warp
    for (const material of Object.values(overlay)) {
      material.uniforms.uVisible.value = visible
      material.uniforms.uActive.value = visiting
      material.uniforms.uFocus.value = rig.warp
      material.uniforms.uPixelRatio.value = frame.viewport.dpr
    }
    overlay.marker.uniforms.uViewportHeight.value = frame.size.height * frame.viewport.dpr
    overlay.marker.uniforms.uTime.value = time

    // ── What is the visitor pointing at? ──────────────────────────────────────
    const canHover = pointer.active && pointer.type !== 'touch'
    const cursorX = ((pointer.x + 1) / 2) * size.width
    const cursorY = ((1 - pointer.y) / 2) * size.height
    let litSystem = -1
    let litPlanet = -1
    let hoveringSystem = false

    if (active === null) {
      // Browsing the galaxy: point at whole systems.
      systems.forEach((system, i) => {
        systemWorldPosition(system, time, scratch.position)
        toScreen(scratch.position, camera, size, systemScreen[i])
        systemReach[i] = Math.max(MIN_REACH, pixelsAcross(system.radius * 2, scratch.position, camera, size.height) * 0.45)
      })
      const hovered = state.browsing && canHover ? nearest(systemScreen, cursorX, cursorY, systemReach) : -1
      hoveringSystem = hovered >= 0
      litSystem = hovered >= 0 ? hovered : visible > 0.3 ? (store.listSystem ?? -1) : -1
    } else if (store.panelVisible && rig.warp > 0.95) {
      // Visiting a system: point at its planets.
      planets.forEach(({ system, planet }, i) => {
        if (system.index !== active) {
          planetScreen[i].visible = false
          return
        }
        planetWorldPosition(system, planet, time, scratch.position)
        toScreen(scratch.position, camera, size, planetScreen[i])
        planetReach[i] = Math.max(14, pixelsAcross(planet.size * 2, scratch.position, camera, size.height) * 0.9)
      })
      const hovered = canHover ? nearest(planetScreen, cursorX, cursorY, planetReach) : -1
      const listed = store.listPlanet ?? -1
      litPlanet = hovered >= 0 ? planets[hovered].planetIndex : listed
      if (litPlanet >= 0) litSystem = active
    }

    if (litSystem !== state.litSystem || litPlanet !== state.litPlanet) light(litSystem, litPlanet)
    setPointing(hoveringSystem)

    state.hover = THREE.MathUtils.damp(state.hover, litSystem >= 0 ? 1 : 0, 10, delta)
    starMaterial.uniforms.uHover.value = state.hover
    planetMaterial.uniforms.uHover.value = state.hover
    for (const material of Object.values(overlay)) material.uniforms.uHover.value = state.hover

    // Keep the label beside whatever is lit.
    if (litPlanet >= 0) {
      const i = planets.findIndex((p) => p.system.index === litSystem && p.planetIndex === litPlanet)
      if (i >= 0) moveTooltip(planetScreen[i].x, planetScreen[i].y, planetReach[i] * 0.7 + 8)
    } else if (litSystem >= 0) {
      moveTooltip(systemScreen[litSystem].x, systemScreen[litSystem].y, systemReach[litSystem] * 0.55 + 10)
    }
  })

  /** Lights up a system (galaxy view) or one of its planets (while visiting); -1 = nothing. */
  function light(systemIndex: number, planetIndex: number) {
    const store = useStore.getState()
    const state = live.current
    state.litSystem = systemIndex
    state.litPlanet = planetIndex
    state.hover = 0

    const system = systems[systemIndex]
    const planet = system?.planets[planetIndex]
    if (planet) {
      // A planet in the system being visited.
      starMaterial.uniforms.uHighlight.value = -1
      for (const material of Object.values(overlay)) {
        material.uniforms.uHighlight.value = systemIndex
        material.uniforms.uHighlightSub.value = planetIndex
      }
      planetMaterial.uniforms.uHighlight.value = systemIndex
      planetMaterial.uniforms.uHighlightSub.value = planetIndex
      store.setLitPlanet(planetIndex)
      store.setTooltip({
        eyebrow: KIND_LABEL[planet.info.kind],
        title: planet.info.name,
        hint: planetSummary(planet.info),
        tone: planet.color,
      })
    } else {
      // A whole system, or nothing.
      starMaterial.uniforms.uHighlight.value = systemIndex
      for (const material of Object.values(overlay)) {
        material.uniforms.uHighlight.value = systemIndex
        material.uniforms.uHighlightSub.value = -1
      }
      planetMaterial.uniforms.uHighlight.value = -1
      store.setLitPlanet(null)
      store.setTooltip(
        system
          ? {
              eyebrow: `${system.info.star} · ${system.info.distance}`,
              title: system.info.name,
              hint: pointer.type === 'touch' ? 'Tap to fly in' : 'Click to fly in',
              tone: system.color,
            }
          : null,
      )
    }
    store.setLitSystem(planet ? null : system ? systemIndex : null)
  }

  /** Shows the hand cursor while over a clickable system. */
  function setPointing(pointing: boolean) {
    if (live.current.pointing === pointing) return
    live.current.pointing = pointing
    document.documentElement.style.cursor = pointing ? 'pointer' : ''
  }

  return (
    // The group's matrix is the galaxy's spin and tilt, set by hand each frame.
    <>
      <group ref={group} matrixAutoUpdate={false} visible={false}>
        <instancedMesh
          ref={planetMesh}
          args={[planetGeometry, planetMaterial, planets.length]}
          frustumCulled={false}
          renderOrder={1}
        />
        <mesh geometry={starGeometry} material={starMaterial} frustumCulled={false} renderOrder={3} />
      </group>
      {createPortal(
        <group ref={overlayGroup} matrixAutoUpdate={false} visible={false}>
          <mesh geometry={orbitGeometry} material={overlay.orbit} frustumCulled={false} renderOrder={10} />
          <points geometry={dotGeometry} material={overlay.dot} frustumCulled={false} renderOrder={11} />
          <points geometry={markerGeometry} material={overlay.marker} frustumCulled={false} renderOrder={12} />
        </group>,
        overlayScene,
      )}
    </>
  )
}

/** A CSS colour as raw sRGB numbers, for the overlay (drawn straight to the screen, no conversion). */
function srgb(hex: string) {
  const channel = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
  return new THREE.Vector3(channel(0), channel(1), channel(2))
}

/** The overlay's materials: orbits, planet dots and marker rings, all crisp and in screen colours. */
function createOverlayMaterials() {
  const uniforms = () => ({
    uVisible: { value: 0 },
    uHighlight: { value: -1 },
    uHighlightSub: { value: -1 },
    uHover: { value: 0 },
    uActive: { value: -1 },
    uFocus: { value: 0 },
    uPixelRatio: { value: 1 },
  })
  const common = { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide } as const
  return {
    orbit: new THREE.ShaderMaterial({
      vertexShader: `${highlightGlsl}\n${orbitVertex}`,
      fragmentShader: orbitFragment,
      uniforms: { ...uniforms(), uLine: { value: srgb(LINE) }, uWidth: { value: 1 } },
      ...common,
    }),
    dot: new THREE.ShaderMaterial({
      vertexShader: `${highlightGlsl}\n${dotVertex}`,
      fragmentShader: dotFragment,
      uniforms: { ...uniforms(), uSize: { value: DOT_SIZE } },
      ...common,
    }),
    marker: new THREE.ShaderMaterial({
      vertexShader: `${highlightGlsl}\n${markerVertex}`,
      fragmentShader: markerFragment,
      uniforms: {
        ...uniforms(),
        uLine: { value: srgb(LINE) },
        uLit: { value: srgb(LINE_LIT) },
        uShade: { value: srgb('#04050A') },
        uViewportHeight: { value: 1080 },
        uMinRadius: { value: MIN_REACH * 0.62 },
        uTime: { value: 0 },
      },
      ...common,
    }),
  }
}
