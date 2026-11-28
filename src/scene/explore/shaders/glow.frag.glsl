// ─────────────────────────────────────────────────────────────────────────────
//  GLOW POINTS — FRAGMENT SHADER
//  A bright core with a soft glow around it (two Gaussians), reaching zero at
//  the edge of the point. Drawn additively, so overlapping light adds up.
// ─────────────────────────────────────────────────────────────────────────────

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;   // -1..1 across the point
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float light = (exp(-r2 * 9.0) + 0.22 * exp(-r2 * 3.0)) * (1.0 - r2);
  gl_FragColor = vec4(vColor * light, vAlpha);
}
