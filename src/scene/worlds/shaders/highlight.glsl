// Shared by the star-system overlay shaders (orbits, planet dots, markers):
// which system and planet are lit up or being visited.
uniform float uVisible;       // the galaxy is formed (or a system is being visited), 0..1
uniform float uHighlight;     // the system being lit up (-1 = none) …
uniform float uHighlightSub;  // … and the planet in it (-1 = the whole system)
uniform float uHover;         // how far the light-up has animated in, 0..1
uniform float uActive;        // the system being visited (-1 = none) …
uniform float uFocus;         // … and how close we are to it, 0..1
uniform float uPixelRatio;

// Screen colours: these marks are drawn after tone mapping, so they are
// written in sRGB; colours from three.js (linear) are converted here.
vec3 toScreen(vec3 linear) {
  return mix(linear * 12.92, 1.055 * pow(max(linear, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, linear));
}
