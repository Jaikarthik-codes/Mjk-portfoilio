# Stardust Origin

The life of stars, and the worlds around them — an interactive 3D story you
scroll through, built from real astronomical images.

1. **Origin** — stardust in a young galaxy; particles spell the title out of a Big Bang.
2. **Remnants** — where stardust comes from: the Crab Nebula (a supernova
   remnant), turning into the Helix Nebula (a dying Sun-like star).
3. **The sky** — real constellations (Orion, Ursa Major, Cassiopeia, Cygnus)
   with every star where it is in the sky, drawn in over faint figures from an
   1824 star atlas. Point at a star to see what it is and how far away.
4. **Worlds** — a galaxy you can explore: fly into real planetary systems —
   the Solar System, Proxima Centauri, TRAPPIST-1, 51 Pegasi, Kepler-186,
   Kepler-90 — and meet their planets. Or **explore the galaxy** yourself:
   fly a comet from system to system, and look for the rogue planet hidden in
   the dark beyond the arms (see below).
5. **Rebirth** — a star collapses, flashes and explodes, and the cycle begins again.
6. **The Solar System** — after the last chapter, the story goes on to a page
   of its own: the Sun with all eight planets circling it at their true pace
   (`/solar-system/page1.html`, see below).

Each picture has two layers: its glowing gas (the reference image itself) and
tens of thousands of particles sampled from it, which fly from one picture to
the next entirely in shaders. **`/text/`** tells the same story as plain HTML
(no 3D); **`/lab/`** is the look test bench.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

Add `?debug` to the address (e.g. `http://localhost:5173/?debug`) for a
developer panel: frame rate, live journey values, a slider that scrubs the
whole page, and a quality toggle (150k / 50k / 10k particles). It also exposes `stardust` in the
browser console — `stardust.gsap.globalTimeline.timeScale(0.2)` plays every
animation, warps included, at a fifth of the speed.

Add `?quality=ultra` (or `high`, `low`) to choose the quality tier yourself;
otherwise it is detected (see **Quality** below).

Deploys to Vercel as-is: import the repo and accept the detected Vite preset
(build `npm run build`, output `dist`).

### The look lab

**`/lab`** (e.g. `http://localhost:5173/lab/`) shows each scene of the
look — stardust, both nebulae, the galaxy, the supernova — live, next to the
reference image it is built from. Switch layers (gas, particles, bloom),
motion, and the phone tier (10k particles, one gas plane) from the buttons.
For tuning: `?ge=1.2` / `?pe=0.8` scale gas / particle exposure, `?gas=0`,
`?particles=0`, `?bloom=0` start with a layer off, `?freeze` stops all motion.

Reference images live in `public/textures/` as WebP (≤ 2048 px); the
full-size originals are in `refs/originals/` and are not deployed. Sources
and licences: [`CREDITS.md`](CREDITS.md). The constellation figures are
plates from Sidney Hall's *Urania's Mirror* (1824, public domain) in
`public/atlas/`; how they were made and lined up with the stars is in
`scripts/atlas/`.

## Edit the content

All text lives in **`src/data/content.ts`**: the title (also spelled out in
particles), the five chapters, the caption for each picture, which
constellations the sky shows, and the planetary systems you can fly to — each
with its star, distance, summary, two facts, planets (kind, size, year length,
one line each) and a "read more" link. Add a system and it appears on the
galaxy's arms (room for 12); its planets' relative speeds follow their real
years.

Star facts (type, distance, a note) sit with the star positions in
`src/scene/sky/catalogue.ts`; six constellations are ready (Leo and Scorpius
too), each with its atlas figure.

## Explore mode

"Explore the galaxy" (a button in the Worlds chapter, and in the top corner)
leaves the scroll and hands you a comet:

- **Fly** with W A S D or the arrow keys (Shift goes faster), or hold the
  mouse button down to fly toward the pointer. On touch screens, drag the
  on-screen joystick or hold a finger on the sky.
- **Near a planetary system** a card appears: Space (or its button, or a
  click on the system) flies in and opens the system's panel as usual.
  Closing it brings you back to the comet, beside the system you were last at.
- **Arrows** at the screen's edge point to the systems out of view.
- **The secret:** PSO J318.5−22, a real rogue planet (a world with no star),
  drifts in the dark beyond the top left of the galaxy. Its dim red glint
  gives it away; reach it for its card. (Its facts are on the text version too.)
- **Esc**, or Leave, glides back to the page.

The camera follows the comet from a little below and in front, always
looking at the galaxy nearly face-on: its gas is a photograph on a flat
plane, so the comet flies over the disc rather than around it. With reduced
motion the glides become cuts. The text and controls of the page are inert
while you explore.

The text for all of it is `content.explore` in `src/data/content.ts`.
Speeds, reach and where the rogue planet hides are `EXPLORE` in
`src/scene/explore/flight.ts`; how many tail particles and far stars each
quality tier draws is `DETAIL` in `src/scene/explore/ExploreMode.tsx`.

## The Solar System page

`public/solar-system/` is the first page of *A journey through the universe*,
copied **byte for byte** from the `journey-universe` repository (commit
`0bcc2ed`): `index.html`, `page1.html`, `CREDITS.md` and `assets/`. It is
deployed exactly as written and nothing in this repository edits it — do not
change it here. To update it, copy the files over again from that repository
and keep the folder's layout (the page loads `assets/…` by relative path).
It is a standalone page (three.js r184 from jsDelivr); Vite copies it into
`dist/` untouched.

It is reached from the end of the story: the main button of the Rebirth
chapter, the ring after the chapter dots, and the end of the text version.
`src/journey/leave.ts` fades the screen to black first, so the two pages meet
in the dark (the Solar System opens from black).

Its own "next" arrow opens `page2.html`, which doesn't exist yet. Until it
does, `vercel.json` sends that address to `public/after-solar-system.html`,
which goes back to the start of Stardust Origin. Files win over rewrites on
Vercel, so once a real `page2.html` is added to `public/solar-system/` it is
served instead and the rewrite simply stops applying.

## Where things are

The look of each picture lives in `src/look/`: `scenes.ts` (per-image
tuning, shared by the site and the lab), `sampleImage.ts` (image →
particles), `GasLayer.tsx` (the gas material), `palette.ts`, and the lab's
own `StarParticles.tsx` and `LookEffects.tsx`. The lab page itself is
`src/lab/`.

```
src/
  data/content.ts              all site content
  data/describe.ts             plain-words labels for planets and distances
  data/credits.ts              image credits (footer and text version)
  store/useStore.ts            global state (Zustand): current section, lit star/system/planet, open system, quality
  journey/
    sections.ts                section order, lengths and timing
    rig.ts                     the live values scroll and warps drive (morph, camera, warp)
    useJourney.ts              the GSAP ScrollTrigger timeline + the opening Big Bang
    warp.ts                    flying to a planetary system, between systems, and back
    leave.ts                   fading to black before opening the Solar System page
  features/
    explore.ts                 explore mode: entering (from any chapter) and leaving
    audio.ts                   hook for optional sound (not built)
  lib/                         device detection, seeded random, hashing, font loading, the scroll lock
  ui/
    Overlay.tsx                the five HTML chapters
    sections/                  one component per chapter
    SectionNav.tsx             floating nav with dots, and the text-version link
    ImageCaption.tsx           the caption naming the picture on screen
    ConstellationTitles.tsx    the titles under the constellations
    SystemPanel.tsx            the glass panel a flight opens (a native modal <dialog>)
    Tooltip.tsx                the label beside stars and planets
    explore/                   explore mode's controls: keys and mouse, cards, edge arrows, the touch joystick
  text/                        the text version (/text/)
    DebugHud.tsx               the ?debug panel
  scene/
    config.ts                  look-and-feel constants: quality tiers, shapes and their pictures, motion
    Scene.tsx                  the WebGL canvas (and a note on colour)
    frame.ts                   shared clock, canvas size and cursor uniforms
    GasStack.tsx, gasState.ts  the gas pictures, and how they fade into each other as you scroll
    ParticleSystem.tsx         builds the geometry + material, updates uniforms
    CameraRig.tsx              scroll camera, warp flight, and where the warp is heading
    cameraPoses.ts             one camera pose per chapter, and the planetary-system close-up
    Effects.tsx                bloom, ACES tone mapping, space black, the warp's colour fringing
    galaxyFrame.ts             the galaxy's spin and orientation, mirrored from the shader
    picking.ts                 hover and tap tests, done on screen
    instanced.ts, materials.ts thin lines and glowing sprites, many per draw call
    sky/
      catalogue.ts             real constellations: star positions, magnitudes, types, distances, stick figures
      atlas.ts                 where each star-atlas figure sits behind its stars
      Constellations.tsx       stars, lines (drawn in), atlas figures, labels; drawn after tone mapping
    nova/SupernovaFlash.tsx    the supernova's flash and shock ring
    overlay.tsx                the overlay pass: crisp marks drawn after tone mapping (constellations, orbits)
    GasStack.tsx, gasState.ts  (see above)
    worlds/
      systemLayout.ts          where each planetary system and its planets go (on the galaxy's arms)
      StarSystems.tsx          stars, planets, and their overlay orbits, dots and markers; hover and click to fly in
      shaders/                 orbit rings, planet dots and marker rings (overlay)
    warp/                      hyperspace streaks and the colour-fringing effect
    explore/
      flight.ts                the comet: how it moves, what it is near, where it waits
      ExploreMode.tsx          the comet and its two tails, the far stars, the rogue planet
      shaders/                 glow points (comet, tails, far stars) and the rogue planet
    shapeGenerators/           every shape: sampled from the pictures (index.ts), the name (text.ts), the star field (field.ts)
    shaders/
      particles.vert.glsl      the morph engine (start reading here)
      particles.frag.glsl      draws each particle: Gaussian core, and spikes for hero stars
      pointer.glsl             cursor gravity, shared by several shaders
      sprite.vert, star.frag   the planetary systems' stars
      planet.*                 lit planets with cloud bands and atmosphere
      streak.*, warp.frag      hyperspace streaks and the warp's chromatic aberration
      noise.glsl               smooth-noise helpers
```

## How it works

**Two layers.** Each picture is a reference image (`public/textures/`) shown
twice. The gas is the image itself on a plane — softened, drifting very slowly,
feathered to black at the edges, and on capable devices on two planes at
different depths so they shift against each other. The particles are sampled
from the same image: more where it is brighter, each with its pixel's colour,
with depth from brightness. 2% are hero stars (some with diffraction spikes),
13% medium stars and 85% faint dust; a particle keeps its class in every shape.

**The morph.** Every particle stores its position and colour in every shape as
vertex attributes. JavaScript sends a single number, `uProgress` (0 name,
1 nebula A, 2 nebula B, 3 star field, 4 galaxy, 5 supernova), and the vertex
shader blends between the stored shapes. Each particle travels in its own time
window with its own delay, and is twisted and blown off course by noise
mid-flight, so morphs look organic and play identically forwards and
backwards. Meanwhile the old picture's gas fades out and the new one's fades in
(`gasState.ts`). The last morph is special: the galaxy collapses to a point, a
short flash, then the supernova bursts out of it.

**The scroll.** `useJourney` builds one GSAP timeline for the whole page and
ScrollTrigger scrubs it with the scrollbar. The timeline only writes plain
numbers into `rig`; the shaders and the camera read them every frame.
Each section is two screens tall, and its text is pinned in place while you
scroll through it. Remnants holds two pictures: the Crab Nebula turns into
the Helix Nebula while its text is on screen, and the caption in the corner
(`ImageCaption.tsx`) always names the picture you are looking at.

**The flight.** Click a planetary system (or choose it in the list) and `warp.ts`
animates `rig.warp` from 0 to 1. The camera blends from its scroll pose to a
close-up of the system — distance on a logarithmic scale, so the approach feels
like constant acceleration — while `rig.warpFx` drives the hyperspace streaks,
a wider lens and a radial chromatic aberration. The galaxy's dust clears around
the system, its planets become lit worlds, and its panel opens as the camera
brakes. Escape, the close
button or a click on empty space flies you back to the exact scroll position.

**Pointing at things.** Rather than casting rays into the scene, every frame
the site works out where each star, system and planet lands on screen and
compares that with the cursor (`picking.ts`). It is cheap, and it matches what
you see, including the cursor push.

**Colour.** Every shader works in linear light, and light may add up past 1.
The scene is drawn into a high-range image, then `Effects.tsx` blooms the
brightest light, tone maps it (ACES filmic, so bright gas compresses instead of
clipping to white), and lays space black (#04050A) underneath.

**Quality.** Three tiers (`QUALITY` in `src/scene/config.ts`):
*ultra* — detected from a dedicated graphics card (NVIDIA, AMD Radeon RX/Pro,
Intel Arc, Apple Pro/Max/Ultra chips) — gets 150,000 particles (the extra ones
all fine dust), pictures read at 1024 px, a pixel ratio up to 2 and full bloom;
*high* gets 50,000 particles, two gas planes and bloom at a pixel ratio up to
1.5; phones and low-power devices get *low*: 10,000 particles, one gas plane and
no bloom. The shapes are built in the background (one at a time) and the Big
Bang starts when they are ready. On a laptop with two graphics chips, let the
browser use the dedicated one (Windows: Settings → Display → Graphics).

**The constellations** are drawn in a second pass, straight to the screen
after tone mapping and bloom, so their colours are exact: crisp white discs,
1 px lines in #7FA6D9 at 50%, atlas figures at 12%. Lines draw in one after
another when the chapter arrives; a star's name, type and distance appear when
you point at it, focus or hover it in the list, or tap it.

To tune the feel, change `STAGES`, `MOTION` and `SHAPE_LOOK` in
`src/scene/config.ts`, the per-image looks in `src/look/scenes.ts` (try them in
the lab), `SYSTEM_LOOK` in `src/scene/worlds/systemLayout.ts`, `TIMING` and
`MORPHS` in `src/journey/sections.ts`, the poses in `src/scene/cameraPoses.ts`,
and the flight times at the top of `src/journey/warp.ts`.

## Accessibility

- Everything is real HTML text first: the chapter texts, the star list, the
  systems list and the system panel carry the content; the 3D scene is
  decoration (`aria-hidden`).
- Systems open from keyboard-focusable buttons. The panel is a native modal
  dialog: focus moves into it, Tab stays inside, Escape closes it, and focus
  returns to where it was. ← and → step between systems; the planets are
  buttons too, and focusing one describes it.
- Each star in the sky's list is a button: focusing it with the keyboard
  lights it in the sky and shows its label.
- Explore mode flies from the keyboard alone (arrow keys or W A S D, Space,
  Escape). Entering moves focus to its title and leaving returns it to the
  button you came from; the page behind is inert meanwhile, and what the comet
  reaches is announced. The rogue planet's facts are also on the text version.
- `/text/` tells the whole story as plain HTML — captions, every star's facts,
  every planet in a table — linked from the navigation on every screen.
- With *reduced motion* switched on, the pictures are still: no drift, spin or
  twinkle, no cursor push, the Big Bang and the supernova flash are skipped,
  each picture dissolves into the next instead of flying, the constellations
  appear fully drawn, the camera cuts rather than glides, warps cut
  straight to the system with no streaks or colour fringing, and explore
  mode cuts in and out and follows the comet without lag.

## History and next steps

The engine began as a 3D portfolio (the last portfolio version is commit
`cbbb453` in this repository's history) and was reworked into this story.

- [x] Explore mode: fly a comet from system to system, find the rogue planet
- [ ] Loader, sound (optional — hook in `src/features/audio.ts`), final polish
