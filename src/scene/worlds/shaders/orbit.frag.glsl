// ─────────────────────────────────────────────────────────────────────────────
//  ORBIT — FRAGMENT SHADER
//  A circle exactly uWidth pixels wide, however near or far, with an
//  anti-aliased edge: the distance to the circle is measured in screen pixels
//  using how fast vLocal changes from one pixel to the next (fwidth).
// ─────────────────────────────────────────────────────────────────────────────

uniform float uWidth;       // CSS pixels
uniform float uPixelRatio;

varying vec2 vLocal;
varying vec3 vColor;
varying float vAlpha;

void main() {
  float d = length(vLocal);
  float pixels = abs(d - 1.0) / max(fwidth(d), 1e-6);
  float halfWidth = uWidth * uPixelRatio * 0.5;
  float coverage = clamp(halfWidth + 0.5 - pixels, 0.0, 1.0);
  if (coverage * vAlpha < 0.002) discard;
  gl_FragColor = vec4(vColor, coverage * vAlpha);
}
