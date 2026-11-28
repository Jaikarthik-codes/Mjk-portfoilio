import { create } from 'zustand'
import { detectQualityTier, prefersReducedMotion, type QualityTier } from '../lib/device'

/** What the floating label next to a star or planet says. */
export interface TooltipContent {
  /** Small line above the title, e.g. the constellation name. */
  eyebrow?: string
  title: string
  /** Small line below, e.g. "Click to warp in". */
  hint?: string
  /** Accent colour (CSS), matching the star or planet. */
  tone?: string
}

/**
 * Global app state — only things React components need to re-render for.
 * Values that change every frame (scroll position, morph progress, the warp)
 * live in src/journey/rig.ts instead.
 */
interface StardustState {
  /** Index into SECTION_IDS of the section currently on screen. */
  currentSection: number
  setCurrentSection: (index: number) => void

  /** True once the opening Big Bang has (nearly) finished and the intro text may appear. */
  introDone: boolean
  setIntroDone: (done: boolean) => void

  /** True once the particles' shapes have been built (the Big Bang waits for them). */
  particlesReady: boolean
  setParticlesReady: (ready: boolean) => void

  /** Decides the particle count and which effects run. */
  quality: QualityTier
  setQuality: (quality: QualityTier) => void

  /** The visitor has asked for reduced motion: still pictures that dissolve into each other. */
  calm: boolean
  setCalm: (calm: boolean) => void

  // ── The sky ─────────────────────────────────────────────────────────────────
  // Stars are identified by a key "constellation:star", e.g. "0:2" is the third star of the first constellation.
  /** The star the visitor is pointing at (or has focused) in the HTML list (the 3D star lights up). */
  listStar: string | null
  setListStar: (key: string | null) => void
  /** The star lit up right now, from the list or from hovering it in the sky. */
  litStar: string | null
  setLitStar: (key: string | null) => void

  // ── Worlds ──────────────────────────────────────────────────────────────────
  /** The planetary system the visitor is pointing at in the HTML list. */
  listSystem: number | null
  setListSystem: (index: number | null) => void
  /** The system lit up right now in the galaxy. */
  litSystem: number | null
  setLitSystem: (index: number | null) => void

  /**
   * The planetary system the camera is visiting, flying to or flying back from
   * (null = the normal scroll camera). Set by journey/warp.ts.
   */
  activeSystem: number | null
  /** The system whose panel is open (the dialog), or null. */
  panelSystem: number | null
  /** False while the camera is still in flight: the panel is open but its contents are hidden. */
  panelVisible: boolean
  /** The planet the visitor is pointing at (or has focused) in the panel's list. */
  listPlanet: number | null
  setListPlanet: (index: number | null) => void
  /** The planet lit up right now in the open system, from the panel or by hovering it. */
  litPlanet: number | null
  setLitPlanet: (index: number | null) => void

  /** The floating label, shared by stars and planets. */
  tooltip: TooltipContent | null
  setTooltip: (tooltip: TooltipContent | null) => void

  // ── Explore mode (see features/explore.ts) ─────────────────────────────────
  /**
   * 'off' = the scroll journey; 'on' = flying the comet through the galaxy
   * (including the camera's glide in); 'leaving' = gliding back to the page.
   */
  explore: 'off' | 'on' | 'leaving'
  /** What the comet is near: a planetary system (its index), the hidden 'rogue' planet, or nothing. */
  exploreNear: number | 'rogue' | null
  /** True once the hidden rogue planet has been reached (this visit). */
  rogueFound: boolean
}

export const useStore = create<StardustState>((set) => ({
  currentSection: 0,
  setCurrentSection: (currentSection) => set({ currentSection }),

  introDone: false,
  setIntroDone: (introDone) => set({ introDone }),

  particlesReady: false,
  setParticlesReady: (particlesReady) => set({ particlesReady }),

  quality: detectQualityTier(),
  setQuality: (quality) => set({ quality }),

  calm: prefersReducedMotion(),
  setCalm: (calm) => set({ calm }),

  listStar: null,
  setListStar: (listStar) => set({ listStar }),
  litStar: null,
  setLitStar: (litStar) => set({ litStar }),

  listSystem: null,
  setListSystem: (listSystem) => set({ listSystem }),
  litSystem: null,
  setLitSystem: (litSystem) => set({ litSystem }),

  activeSystem: null,
  panelSystem: null,
  panelVisible: false,
  listPlanet: null,
  setListPlanet: (listPlanet) => set({ listPlanet }),
  litPlanet: null,
  setLitPlanet: (litPlanet) => set({ litPlanet }),

  tooltip: null,
  setTooltip: (tooltip) => set({ tooltip }),

  explore: 'off',
  exploreNear: null,
  rogueFound: false,
}))
