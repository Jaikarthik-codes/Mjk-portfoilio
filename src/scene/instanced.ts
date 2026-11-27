import * as THREE from 'three'
import type { Vec3 } from './shapeGenerators/constellationLayout'

/**
 * Builders for "instanced" geometry: one tiny shape (a flat square, two
 * triangles) that the GPU draws many times in one go, once per instance, each
 * time with its own attributes (where, what colour, how big). Hundreds of
 * lines or stars cost a single draw call.
 *
 * The square's corners go in the `position` attribute; the shader decides
 * what they mean (see sprite.vert.glsl).
 */
function createQuad(corners: number[], index: number[]): THREE.InstancedBufferGeometry {
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3))
  // The corner order of each triangle must run anticlockwise as seen from the
  // camera; the GPU skips triangles that run clockwise ("back faces").
  geometry.setIndex(index)
  return geometry
}

function instanceAttribute(
  geometry: THREE.InstancedBufferGeometry,
  name: string,
  data: Float32Array,
  size: number,
) {
  geometry.setAttribute(name, new THREE.InstancedBufferAttribute(data, size))
}

/** One glowing sprite: a square that always faces the camera. */
export interface SpriteSpec {
  center: Vec3
  color: THREE.Color
  /** Diameter in world units. */
  size: number
  /** Two numbers for lighting up: [which item, which group]. */
  tag: [number, number]
  /** A random number 0..1 so sprites don't all twinkle in unison. */
  seed: number
}

/** Corners run -1..1 on both axes. */
export function createSpriteGeometry(sprites: SpriteSpec[]): THREE.InstancedBufferGeometry {
  const geometry = createQuad([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3])
  const center = new Float32Array(sprites.length * 3)
  const color = new Float32Array(sprites.length * 3)
  const size = new Float32Array(sprites.length)
  const tag = new Float32Array(sprites.length * 2)
  const seed = new Float32Array(sprites.length)
  sprites.forEach((sprite, i) => {
    center.set(sprite.center, i * 3)
    color.set([sprite.color.r, sprite.color.g, sprite.color.b], i * 3)
    size[i] = sprite.size
    tag.set(sprite.tag, i * 2)
    seed[i] = sprite.seed
  })
  instanceAttribute(geometry, 'aCenter', center, 3)
  instanceAttribute(geometry, 'aColor', color, 3)
  instanceAttribute(geometry, 'aSize', size, 1)
  instanceAttribute(geometry, 'aTag', tag, 2)
  instanceAttribute(geometry, 'aSeed', seed, 1)
  geometry.instanceCount = sprites.length
  return geometry
}
