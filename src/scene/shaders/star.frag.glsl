// ─────────────────────────────────────────────────────────────────────────────
//  STAR FRAGMENT SHADER (the star at the heart of each project's system)
//  Drawn like the hero stars among the particles, in the same light:
//    core   — a white-hot Gaussian centre, bright enough to bloom
//    corona — a soft glow in the star's colour
//    spikes — the thin four-pointed cross a telescope adds to bright stars,
//             turning with the galaxy like the particles' spikes
//  The system's marker ring, orbits and planet dots are drawn crisply on top,
//  after tone mapping (see projects/StarSystems.tsx).
// ─────────────────────────────────────────────────────────────────────────────

uniform float uTime;
uniform float uSpikes;      // how strong the cross is
uniform float uSpikeAngle;  // the galaxy's turn, so the spikes match the particles'

varying vec2 vCorner;    // -1..1 across the square
varying vec3 vColor;
varying float vLit;      // 0..1 — this star is lit up
varying float vGroupLit;
varying float vSeed;
varying float vAlpha;
varying float vFar;      // 1 when the star is far away and held at its minimum size

mat2 rotate(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, s, -s, c);
}

void main() {
  float d = length(vCorner);
  if (d > 1.0) discard;

  // A slow shimmer, each star at its own pace.
  float shimmer = 0.93 + 0.07 * sin(uTime * (1.1 + vSeed * 1.3) + vSeed * 40.0);

  // Far away the whole star is a few dozen pixels across, so the core takes up
  // more of it; up close it is a small hot centre in a wide corona.
  float sigma = mix(0.055, 0.12, vFar);
  float core = exp(-d * d / (2.0 * sigma * sigma));
  float corona = exp(-d / mix(0.17, 0.2, vFar)) * 0.45 + pow(1.0 - d, 3.0) * mix(0.12, 0.05, vFar);

  vec2 a = abs(rotate(uSpikeAngle) * vCorner);
  float thin = mix(0.005, 0.016, vFar);
  float spikes = (exp(-a.y / thin) * exp(-a.x * 3.2) + exp(-a.x / thin) * exp(-a.y * 3.2)) * uSpikes;

  vec3 white = vec3(1.0, 0.98, 0.95);
  vec3 color = vColor * (corona + spikes * 0.9) * 1.5 * (1.0 + 0.7 * vLit)
             + mix(vColor, white, 0.7) * core * (2.4 + 1.6 * vLit);

  float edge = smoothstep(1.0, 0.8, d);
  gl_FragColor = vec4(color * shimmer * edge * vAlpha, 1.0);
}
