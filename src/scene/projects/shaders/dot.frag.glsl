varying vec3 vColor;
varying float vRadius;
varying float vPixel;
varying float vAlpha;

void main() {
  float d = length((gl_PointCoord - 0.5) * 2.0);
  float disc = 1.0 - smoothstep(vRadius - vPixel * 0.7, vRadius + vPixel * 0.7, d);
  float halo = exp(-max(d - vRadius, 0.0) / (vRadius * 0.6)) * 0.3 * (1.0 - disc);
  float alpha = (disc + halo) * vAlpha;
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(vColor, alpha);
}
