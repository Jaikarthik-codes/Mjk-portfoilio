uniform vec3 uLine;         // sRGB
uniform vec3 uLit;          // sRGB, when pointed at
uniform vec3 uShade;        // a faint dark edge either side, so the ring reads over bright gas

varying float vRing;
varying float vPixel;
varying float vLit;
varying float vAlpha;

void main() {
  float d = length((gl_PointCoord - 0.5) * 2.0);
  float pixels = abs(d - vRing) / vPixel;
  float coverage = clamp(0.5 + 0.5 - pixels, 0.0, 1.0);          // a 1 px ring
  float line = coverage * mix(0.5, 0.95, vLit);
  float shade = clamp(2.0 - pixels, 0.0, 1.0) * 0.2;              // a little dark either side
  // The line laid over its shade (both with ordinary transparency).
  float alpha = line + shade * (1.0 - line);
  if (alpha * vAlpha < 0.002) discard;
  vec3 colour = (mix(uLine, uLit, vLit) * line + uShade * shade * (1.0 - line)) / max(alpha, 0.0001);
  gl_FragColor = vec4(colour, alpha * vAlpha);
}
