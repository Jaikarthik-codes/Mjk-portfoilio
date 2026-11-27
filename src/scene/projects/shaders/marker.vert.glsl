// ─────────────────────────────────────────────────────────────────────────────
//  SYSTEM MARKER — VERTEX SHADER
//  A thin ring around each star system, seen from across the galaxy: it says
//  "you can visit this". It breathes gently, and tightens when pointed at.
//  (highlight.glsl is pasted above this file.)
// ─────────────────────────────────────────────────────────────────────────────

attribute float aRadius;    // the system's size (world units)
attribute float aIndex;
attribute float aSeed;

uniform float uViewportHeight;  // device pixels
uniform float uMinRadius;       // CSS pixels
uniform float uTime;

varying float vRing;        // ring radius, in the fragment shader's -1..1 units
varying float vPixel;       // one device pixel, in the same units
varying float vLit;
varying float vAlpha;

void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * view;

  float depth = max(-view.z, 0.001);
  float radius = aRadius * projectionMatrix[1][1] * uViewportHeight * 0.5 / depth * 1.2;
  radius = max(radius, uMinRadius * uPixelRatio);
  vLit = aIndex == uHighlight ? uHover : 0.0;
  radius *= (1.0 + 0.05 * sin(uTime * 1.7 + aSeed * 6.283) * (1.0 - vLit)) * (1.0 - 0.12 * vLit);

  float size = radius * 2.0 + 6.0 * uPixelRatio;
  gl_PointSize = size;
  vRing = radius * 2.0 / size;
  vPixel = 2.0 / size;
  // Only while looking at the whole galaxy.
  vAlpha = uVisible * (1.0 - smoothstep(0.0, 0.35, uFocus));
}
