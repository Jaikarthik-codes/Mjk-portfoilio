// ─────────────────────────────────────────────────────────────────────────────
//  PLANET DOT — VERTEX SHADER
//  From across the galaxy a planet is a few pixels across: drawn as a crisp
//  coloured dot. Close up (visiting its system) the lit sphere takes over.
//  (highlight.glsl is pasted above this file.)
// ─────────────────────────────────────────────────────────────────────────────

attribute vec3 aColor;      // linear
attribute vec2 aTag;        // [system, planet]

uniform float uSize;        // CSS pixels

varying vec3 vColor;
varying float vRadius;
varying float vPixel;
varying float vAlpha;

void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float lit = (aTag.x == uHighlight && (uHighlightSub < 0.0 || aTag.y == uHighlightSub)) ? uHover : 0.0;
  float diameter = uSize * uPixelRatio * (1.0 + 0.35 * lit);
  float size = diameter * 2.0 + 2.0;
  gl_PointSize = size;
  vRadius = diameter / size;
  vPixel = 2.0 / size;
  vColor = toScreen(aColor);
  float own = aTag.x == uActive ? 1.0 - smoothstep(0.12, 0.5, uFocus) : 1.0 - 0.8 * uFocus;
  vAlpha = uVisible * own;
}
