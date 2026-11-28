// ─────────────────────────────────────────────────────────────────────────────
//  GLOW POINTS — VERTEX SHADER
//  Points of light that fade as they age. Explore mode draws everything that
//  glows with it: the comet's head, its two tails (blue gas, golden dust),
//  the dim red glint of the rogue planet, and the faint far stars that show
//  you are moving.
// ─────────────────────────────────────────────────────────────────────────────

attribute float aLife;        // 1 = just born … 0 = gone (the far stars stay at 1)
attribute float aSize;        // diameter in CSS pixels when newly born, at uRefDepth
attribute vec3 aColor;        // linear light; above 1 it blooms

uniform float uPixelRatio;    // device pixels per CSS pixel
uniform float uPresence;      // 0..1: everything fades in and out with explore mode
uniform float uRefDepth;      // camera distance at which a point is exactly aSize

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * view;

  // Nearer points are a little bigger, but only a little (square root), like
  // the galaxy's stars. Tail particles shrink as they fade.
  float depth = max(-view.z, 0.001);
  float perspective = clamp(sqrt(uRefDepth / depth), 0.5, 1.8);
  float size = aSize * uPixelRatio * perspective * (0.35 + 0.65 * aLife);

  // Points smaller than a pixel flicker as they move; keep one pixel and dim instead.
  vAlpha = uPresence * aLife * aLife * min(size * size, 1.0);
  gl_PointSize = max(size, 1.0);
  vColor = aColor;
}
