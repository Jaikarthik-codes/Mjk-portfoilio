import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * The overlay: crisp marks drawn on top of the finished picture — after
 * bloom and tone mapping, straight to the screen — so their colours and
 * opacities are exactly the ones written (in screen, sRGB, values), their
 * edges stay sharp, and nothing glows that should not.
 *
 * Used for the constellations (stars, lines, atlas figures) and for the star
 * systems' orbits, planet dots and markers. Components put their objects into
 * `overlayScene` with React Three Fiber's createPortal.
 */
export const overlayScene = new THREE.Scene()

/** Draws the overlay each frame, after the effects (priority 1) have drawn the scene. Mount once. */
export function OverlayPass() {
  const gl = useThree((state) => state.gl)
  const camera = useThree((state) => state.camera)

  useFrame(() => {
    const autoClear = gl.autoClear
    gl.autoClear = false
    gl.setRenderTarget(null)
    gl.render(overlayScene, camera)
    gl.autoClear = autoClear
  }, 2)

  return null
}
