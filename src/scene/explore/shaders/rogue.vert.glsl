// ─────────────────────────────────────────────────────────────────────────────
//  ROGUE PLANET — VERTEX SHADER
//  A sphere. The mesh's own rotation tilts its axis and turns it slowly, so
//  the cloud bands (worked out from the sphere's own coordinates) turn with it.
// ─────────────────────────────────────────────────────────────────────────────

varying vec3 vNormal;         // surface direction, world space
varying vec3 vToCamera;       // from this point toward the camera
varying vec3 vSurface;        // the point on the unit sphere, before rotation: latitude and longitude

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vToCamera = normalize(cameraPosition - world.xyz);
  vSurface = normal;
  gl_Position = projectionMatrix * viewMatrix * world;
}
