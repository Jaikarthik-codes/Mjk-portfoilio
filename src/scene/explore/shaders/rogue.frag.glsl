// ─────────────────────────────────────────────────────────────────────────────
//  ROGUE PLANET — FRAGMENT SHADER
//  A young gas giant with no star. Nothing lights it from outside; it glows
//  faintly on its own, a dull red, with the heat left over from its birth.
//  The only other light is the faint glow of the galaxy, catching one side.
//  Linear light (tone mapped later, see Scene.tsx).
// ─────────────────────────────────────────────────────────────────────────────

uniform float uPresence;      // 0..1: fades in and out with explore mode
uniform vec3 uGalaxyDir;      // world direction from the planet toward the galaxy's centre

varying vec3 vNormal;
varying vec3 vToCamera;
varying vec3 vSurface;

void main() {
  vec3 normal = normalize(vNormal);
  float facing = max(dot(normal, normalize(vToCamera)), 0.0);   // 1 = facing us, 0 = the edge

  // Cloud bands by latitude, wobbling a little with longitude, like any gas giant.
  float latitude = vSurface.y;
  float longitude = atan(vSurface.z, vSurface.x);
  float bands = 0.5 + 0.5 * sin(latitude * 11.0 + 0.6 * sin(longitude * 2.0 + latitude * 4.0));

  // Its own heat: brightest where we look straight in, darker toward the edge
  // (we see higher, cooler cloud there: "limb darkening").
  vec3 heat = mix(vec3(0.05, 0.007, 0.006), vec3(0.11, 0.018, 0.01), bands) * (0.25 + 0.75 * facing * facing);

  // The faint light of the galaxy's stars on the side facing it, and a thin cool rim.
  float lit = max(dot(normal, uGalaxyDir), 0.0);
  float rim = pow(1.0 - facing, 3.0);
  vec3 color = heat
             + vec3(0.62, 0.56, 0.46) * 0.035 * lit
             + vec3(0.32, 0.42, 0.62) * rim * (0.06 + 0.16 * lit);

  gl_FragColor = vec4(color, uPresence);
}
