// ─────────────────────────────────────────────────────────────────────────────
//  ORBIT — VERTEX SHADER
//  Each orbit is one square lying flat in its system's orbital plane, a little
//  bigger than the orbit; the fragment shader draws the circle inside it.
//  (highlight.glsl is pasted above this file.)
// ─────────────────────────────────────────────────────────────────────────────

attribute vec3 aCenter;     // the system's star, in the flat galaxy
attribute float aRadius;    // the orbit's radius
attribute vec3 aColor;      // its planet's colour (linear)
attribute vec2 aTag;        // [system, planet]

uniform vec3 uLine;         // the line colour (sRGB)

varying vec2 vLocal;        // position in the orbit's own units: the orbit is the circle of radius 1
varying vec3 vColor;
varying float vAlpha;

void main() {
  vLocal = position.xy * 1.1;
  vec3 world = aCenter + vec3(vLocal.x * aRadius, 0.0, vLocal.y * aRadius);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);

  bool system = aTag.x == uHighlight;
  bool planet = system && aTag.y == uHighlightSub;
  float visiting = aTag.x == uActive ? uFocus : 0.0;
  float elsewhere = (uActive >= 0.0 && aTag.x != uActive) ? uFocus : 0.0;

  // Faint from across the galaxy, clearer up close; other systems fade while visiting one.
  float alpha = mix(0.26, 0.4, visiting) * (1.0 - 0.8 * elsewhere);
  if (system && uHighlightSub < 0.0) alpha = mix(alpha, 0.62, uHover);
  if (planet) alpha = mix(alpha, 0.9, uHover);
  vAlpha = alpha * uVisible;
  vColor = planet ? mix(uLine, toScreen(aColor), uHover) : uLine;
}
