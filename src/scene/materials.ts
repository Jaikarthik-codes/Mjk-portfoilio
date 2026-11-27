import * as THREE from 'three'
import { frameUniforms } from './frame'
import pointerGlsl from './shaders/pointer.glsl?raw'
import spriteVertex from './shaders/sprite.vert.glsl?raw'
import starFragment from './shaders/star.frag.glsl?raw'

/** The light-up controls for the stars (see sprite.vert.glsl for what each does). */
function highlightUniforms() {
  return {
    uVisible: { value: 0 },
    uHighlight: { value: -1 },
    uHighlightSub: { value: -1 },
    uHighlightGroup: { value: -1 },
    uHover: { value: 0 },
    uActive: { value: -1 },
    uFocus: { value: 0 },
  }
}

/** Glowing light: each draw adds to what is already on screen, and never hides anything. */
const glowing = {
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  // Flat shapes we build ourselves: draw them whichever way round they face.
  side: THREE.DoubleSide,
} as const

/** Camera-facing glowing stars (see star.frag.glsl): the star of each planetary system. */
export function createStarMaterial(options: {
  pointerPush: boolean
  /** Smallest size on screen, in CSS pixels. */
  minPixels: number
  /** Strength of the four-pointed cross. */
  spikes: number
}) {
  return new THREE.ShaderMaterial({
    vertexShader: `${options.pointerPush ? '#define POINTER_PUSH\n' : ''}${pointerGlsl}\n${spriteVertex}`,
    fragmentShader: starFragment,
    uniforms: {
      ...frameUniforms,
      ...highlightUniforms(),
      uMinPixels: { value: options.minPixels },
      uSpikes: { value: options.spikes },
      uSpikeAngle: { value: 0 },
    },
    ...glowing,
  })
}
