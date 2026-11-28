/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES HERE.
 *  Edit this file to change any text, the constellations shown, or the
 *  planetary systems you can fly to. You never need to touch the 3D code.
 *
 *  Facts are rounded and kept simple on purpose ("about 40 light-years").
 *  Star facts (type, distance) live with the star positions, in
 *  src/scene/sky/catalogue.ts.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** What kind of world a planet is. Decides its colour in the scene. */
export type PlanetKind = 'rocky' | 'temperate' | 'super-earth' | 'mini-neptune' | 'ice giant' | 'gas giant' | 'hot jupiter'

export interface Planet {
  name: string
  kind: PlanetKind
  /** Size compared with Earth (Earth = 1). Sets how big the planet is drawn. */
  size: number
  /**
   * False for planets found only by the wobble they give their star: their
   * size has never been measured, so `size` is just for drawing and is not shown.
   */
  sizeKnown?: boolean
  /** How long its year is, in Earth days. Sets how fast it circles its star, relative to its neighbours. */
  days: number
  /** One line about it, shown when you point at it. */
  fact: string
}

export interface PlanetSystem {
  /** Short unique id, used for keys. Lowercase, no spaces. */
  id: string
  name: string
  /** The star, in plain words, and its distance. */
  star: string
  distance: string
  /** Decides the star's colour. */
  starKind: 'sun-like' | 'red dwarf'
  summary: string
  /** Two short facts, shown in the system's panel. */
  facts: [string, string]
  planets: Planet[]
  /** Where to read more. */
  link?: { label: string; url: string }
}

/** What you are looking at, shown in the corner of the screen for each picture. */
export interface Caption {
  title: string
  detail: string
}

export interface Chapter {
  /** Shown in the navigation. */
  label: string
  heading: string
  body: string
}

/** Explore mode: flying a comet through the galaxy (see src/features/explore.ts). */
export interface ExploreContent {
  /** The button in the Worlds chapter, and the shorter one in the navigation. */
  enter: string
  navLabel: string
  /** The heading while exploring (read out by screen readers too). */
  title: string
  /** How to fly: with a keyboard and mouse, and on a touch screen. */
  keys: string
  touch: string
  /** A nudge toward the hidden planet, shown until it is found. */
  teaser: string
  leave: string
  /** On a planetary system's preview card. */
  flyIn: string
  /**
   * The rogue planet hidden in the dark beyond the galaxy's arms: a real one,
   * with no star. Like the systems, it is not placed to scale.
   */
  rogue: {
    name: string
    kind: string
    distance: string
    summary: string
    facts: [string, string]
    /** A badge on its card: the reward for finding it. */
    found: string
  }
}

export interface Content {
  /** The site's name. Also spelled out in particles on the opening screen (keep it short). */
  title: string
  tagline: string
  scrollHint: string
  chapters: {
    origin: { label: string }
    remnants: Chapter
    sky: Chapter & { hint: string }
    worlds: Chapter & { hint: string; note: string }
    rebirth: Chapter & { again: string }
  }
  /**
   * The page after the last chapter: the Solar System, a separate page kept
   * exactly as written (public/solar-system/, see the README).
   */
  next: { label: string; cta: string; href: string }
  explore: ExploreContent
  /** One per picture, in scroll order: stardust, Crab, Helix, the sky, the galaxy, the Crab again. */
  captions: {
    stardust: Caption
    crab: Caption
    helix: Caption
    sky: Caption
    galaxy: Caption
    supernova: Caption
  }
  /** Which real constellations the sky shows (ids from src/scene/sky/catalogue.ts), in order. */
  constellations: string[]
  /** The planetary systems in the galaxy, in order (up to 12). */
  systems: PlanetSystem[]
}

export const content: Content = {
  title: 'Stardust Origin',
  tagline: 'The life of stars, and the worlds around them',
  scrollHint: 'Scroll to begin',

  chapters: {
    origin: { label: 'Origin' },
    remnants: {
      label: 'Remnants',
      heading: 'Stars give back what they are made of.',
      body:
        'Almost every atom heavier than helium — the carbon in you, the iron in your blood — was made inside a star and returned to space when it died. Massive stars explode: the Crab Nebula is what is left of one seen to blow up in the year 1054. Stars like the Sun end gently, puffing their outer layers into glowing shells like the Helix Nebula.',
    },
    sky: {
      label: 'The sky',
      heading: 'The stars we see.',
      body:
        'Real constellations, with every star where it is in the sky. Some are near neighbours, some are giants hundreds of light-years away — and Betelgeuse, Orion’s red shoulder, is a star near the end of its life.',
      hint: 'Point at a star, or choose one below, to meet it.',
    },
    worlds: {
      label: 'Worlds',
      heading: 'Worlds around other stars.',
      body:
        'In 1995 astronomers found the first planet circling a Sun-like star. Thousands are known today: scorched giants, rocky worlds, and a few where water could be liquid.',
      hint: 'Choose a system to fly in.',
      note: 'The galaxy is a stand-in for our own Milky Way, which cannot be photographed from outside; all these systems are really our close neighbours. Orbits are not to scale, but within each system the planets keep their true relative speeds.',
    },
    rebirth: {
      label: 'Rebirth',
      heading: 'And back to stardust.',
      body:
        'When a massive star dies it scatters what it made across space. That dust will gather into new clouds, new stars and new worlds — as it once gathered into the Sun, the Earth and you.',
      again: 'Start again',
    },
  },

  next: {
    label: 'The Solar System',
    cta: 'Continue to the Solar System',
    href: '/solar-system/page1.html',
  },

  explore: {
    enter: 'Explore the galaxy',
    navLabel: 'Explore',
    title: 'Exploring the galaxy',
    keys: 'W A S D or arrow keys to fly · Shift to go faster · or hold the mouse button to steer · Space to fly in · Esc to leave',
    touch: 'Drag the stick, or hold anywhere, to fly · tap a card to fly in',
    teaser: 'Somewhere beyond the arms, a planet drifts in the dark without a star.',
    leave: 'Leave',
    flyIn: 'Fly in',
    rogue: {
      name: 'PSO J318.5−22',
      kind: 'Rogue planet',
      distance: 'about 80 light-years',
      summary:
        'A world with no star: a young gas giant about eight times the mass of Jupiter, drifting alone through space. It still glows faintly with the heat left over from its birth, some 23 million years ago.',
      facts: [
        'Found in 2013 by the Pan-STARRS telescope in Hawaii. Astronomers still debate whether to call it a planet or a brown dwarf, something between a planet and a star.',
        'Worlds like it may be common: a 2023 study estimates around 20 for every star in the Milky Way, most of them small. They are found when one drifts in front of a distant star and its gravity briefly brightens that star.',
      ],
      found: 'You found it',
    },
  },

  captions: {
    stardust: {
      title: 'A2744_YD4 (artist’s impression)',
      detail: 'A galaxy seen as it was about 600 million years after the Big Bang, already full of dust made by earlier stars.',
    },
    crab: {
      title: 'Crab Nebula · Hubble',
      detail: 'The remains of a star that exploded in 1054. About 6,500 light-years away.',
    },
    helix: {
      title: 'Helix Nebula · VISTA, in infrared',
      detail: 'The shed outer layers of a dying Sun-like star. About 650 light-years away.',
    },
    sky: {
      title: 'The night sky',
      detail: 'Real star positions; figures from Sidney Hall’s star atlas “Urania’s Mirror” (1824).',
    },
    galaxy: {
      title: 'A spiral galaxy · Hubble',
      detail: 'Standing in for the Milky Way, our home galaxy.',
    },
    supernova: {
      title: 'Crab Nebula · James Webb Space Telescope',
      detail: 'The same wreck seen in infrared in 2023: filaments of dust and gas around a spinning neutron star.',
    },
  },

  constellations: ['orion', 'ursa-major', 'cassiopeia', 'cygnus'],

  systems: [
    {
      id: 'solar-system',
      name: 'The Solar System',
      star: 'The Sun, a yellow dwarf',
      distance: 'Home',
      starKind: 'sun-like',
      summary: 'Our own: four rocky planets close to the Sun, then two gas giants and two ice giants further out.',
      facts: ['Earth is the only planet known to have life.', 'Jupiter is more than twice as massive as all the other planets put together.'],
      planets: [
        { name: 'Mercury', kind: 'rocky', size: 0.38, days: 88, fact: 'The smallest planet, and the closest to the Sun.' },
        { name: 'Venus', kind: 'rocky', size: 0.95, days: 225, fact: 'Wrapped in thick clouds: the hottest planet.' },
        { name: 'Earth', kind: 'temperate', size: 1, days: 365, fact: 'Liquid water, and life.' },
        { name: 'Mars', kind: 'rocky', size: 0.53, days: 687, fact: 'A cold desert with the tallest volcano known.' },
        { name: 'Jupiter', kind: 'gas giant', size: 11.2, days: 4333, fact: 'The largest planet; its Great Red Spot is a storm wider than Earth.' },
        { name: 'Saturn', kind: 'gas giant', size: 9.4, days: 10759, fact: 'Its rings are made of ice and rock.' },
        { name: 'Uranus', kind: 'ice giant', size: 4, days: 30687, fact: 'Spins on its side.' },
        { name: 'Neptune', kind: 'ice giant', size: 3.9, days: 60190, fact: 'The windiest planet, and the furthest from the Sun.' },
      ],
      link: { label: 'NASA: the Solar System', url: 'https://science.nasa.gov/solar-system/' },
    },
    {
      id: 'proxima-centauri',
      name: 'Proxima Centauri',
      star: 'A red dwarf',
      distance: 'About 4.2 light-years',
      starKind: 'red dwarf',
      summary: 'The nearest star to the Sun, a small, cool red dwarf with at least two planets.',
      facts: ['Its light takes just over four years to reach us.', 'Proxima b orbits where water could be liquid — if it has any.'],
      planets: [
        { name: 'Proxima d', kind: 'rocky', size: 0.8, sizeKnown: false, days: 5.1, fact: 'At least a quarter of Earth’s mass, very close to its star.' },
        { name: 'Proxima b', kind: 'temperate', size: 1.1, sizeKnown: false, days: 11.2, fact: 'At least as massive as Earth, in the habitable zone.' },
      ],
      link: { label: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/overview/Proxima%20Centauri' },
    },
    {
      id: 'trappist-1',
      name: 'TRAPPIST-1',
      star: 'A small red dwarf',
      distance: 'About 40 light-years',
      starKind: 'red dwarf',
      summary: 'Seven rocky, Earth-sized planets, all closer to their star than Mercury is to the Sun.',
      facts: ['The most Earth-sized planets found around one star.', 'Three of them — e, f and g — orbit where water could be liquid.'],
      planets: [
        { name: 'TRAPPIST-1b', kind: 'rocky', size: 1.12, days: 1.51, fact: 'A year lasts a day and a half.' },
        { name: 'TRAPPIST-1c', kind: 'rocky', size: 1.1, days: 2.42, fact: 'Rocky, and probably without a thick atmosphere.' },
        { name: 'TRAPPIST-1d', kind: 'rocky', size: 0.79, days: 4.05, fact: 'The smallest but one, on the warm edge of the habitable zone.' },
        { name: 'TRAPPIST-1e', kind: 'temperate', size: 0.92, days: 6.1, fact: 'In the habitable zone, close to Earth in size.' },
        { name: 'TRAPPIST-1f', kind: 'temperate', size: 1.05, days: 9.21, fact: 'In the habitable zone.' },
        { name: 'TRAPPIST-1g', kind: 'temperate', size: 1.13, days: 12.35, fact: 'In the habitable zone, the largest of the seven.' },
        { name: 'TRAPPIST-1h', kind: 'rocky', size: 0.76, days: 18.77, fact: 'The outermost and coldest.' },
      ],
      link: { label: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1' },
    },
    {
      id: '51-pegasi',
      name: '51 Pegasi',
      star: 'A Sun-like star',
      distance: 'About 50 light-years',
      starKind: 'sun-like',
      summary: 'Home of the first planet found around a Sun-like star, in 1995: a giant hotter than any planet here.',
      facts: ['Its discoverers, Michel Mayor and Didier Queloz, shared the 2019 Nobel Prize in Physics.', 'Its planet circles its star in just over four days.'],
      planets: [
        { name: '51 Pegasi b', kind: 'hot jupiter', size: 11, sizeKnown: false, days: 4.23, fact: 'A “hot Jupiter”: about half Jupiter’s mass, in a four-day orbit.' },
      ],
      link: { label: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/overview/51%20Pegasi' },
    },
    {
      id: 'kepler-186',
      name: 'Kepler-186',
      star: 'A red dwarf',
      distance: 'About 580 light-years',
      starKind: 'red dwarf',
      summary: 'Five planets, one of them the first Earth-sized planet found in a habitable zone.',
      facts: ['Kepler-186f was announced in 2014.', 'Kepler-186f gets only about a third of the light Earth gets from the Sun.'],
      planets: [
        { name: 'Kepler-186b', kind: 'rocky', size: 1.07, days: 3.89, fact: 'Earth-sized and scorching.' },
        { name: 'Kepler-186c', kind: 'rocky', size: 1.25, days: 7.27, fact: 'A little larger than Earth.' },
        { name: 'Kepler-186d', kind: 'rocky', size: 1.4, days: 13.3, fact: 'The largest of the five.' },
        { name: 'Kepler-186e', kind: 'rocky', size: 1.27, days: 22.4, fact: 'Still too hot for liquid water.' },
        { name: 'Kepler-186f', kind: 'temperate', size: 1.17, days: 130, fact: 'Earth-sized, in the habitable zone.' },
      ],
      link: { label: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186' },
    },
    {
      id: 'kepler-90',
      name: 'Kepler-90',
      star: 'A Sun-like star',
      distance: 'About 2,800 light-years',
      starKind: 'sun-like',
      summary: 'Eight planets — as many as the Solar System — all within about Earth’s distance from their star.',
      facts: ['Its eighth planet was found in 2017 by a machine-learning search of Kepler data.', 'Small planets inside, giants outside: like a squeezed Solar System.'],
      planets: [
        { name: 'Kepler-90b', kind: 'super-earth', size: 1.31, days: 7, fact: 'A super-Earth in a week-long orbit.' },
        { name: 'Kepler-90c', kind: 'super-earth', size: 1.18, days: 8.7, fact: 'A super-Earth.' },
        { name: 'Kepler-90i', kind: 'super-earth', size: 1.32, days: 14.4, fact: 'The planet found by machine learning.' },
        { name: 'Kepler-90d', kind: 'mini-neptune', size: 2.9, days: 59.7, fact: 'About three times Earth’s size.' },
        { name: 'Kepler-90e', kind: 'mini-neptune', size: 2.7, days: 91.9, fact: 'About three times Earth’s size.' },
        { name: 'Kepler-90f', kind: 'mini-neptune', size: 2.9, days: 125, fact: 'About three times Earth’s size.' },
        { name: 'Kepler-90g', kind: 'gas giant', size: 8.1, days: 211, fact: 'A gas giant, smaller than Saturn.' },
        { name: 'Kepler-90h', kind: 'gas giant', size: 11.3, days: 332, fact: 'Jupiter-sized, at about Earth’s distance from its star.' },
      ],
      link: { label: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-90' },
    },
  ],
}
