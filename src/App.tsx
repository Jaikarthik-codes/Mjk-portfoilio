import { content } from './data/content'
import { useFontReady } from './lib/fonts'
import { useReducedMotionSync } from './lib/motion'
import { useReferenceImages } from './look/useReferenceImage'
import { QUALITY, TEXT_SHAPE } from './scene/config'
import { Scene } from './scene/Scene'
import { useStore } from './store/useStore'
import { ConstellationTitles } from './ui/ConstellationTitles'
import { DebugHud } from './ui/DebugHud'
import { ExploreHud } from './ui/explore/ExploreHud'
import { ImageCaption } from './ui/ImageCaption'
import { Overlay } from './ui/Overlay'
import { SystemPanel } from './ui/SystemPanel'
import { SectionNav } from './ui/SectionNav'
import { Tooltip } from './ui/Tooltip'

const NAME_FONT = `${TEXT_SHAPE.fontWeight} 100px ${TEXT_SHAPE.fontFamily}`
/** Add ?debug to the address to show the developer panel. */
const DEBUG = new URLSearchParams(window.location.search).has('debug')

export default function App() {
  // The particle name is drawn with this font, so the scene waits for it.
  const fontReady = useFontReady(NAME_FONT, content.title.toUpperCase())
  // … and for the five reference images the gas and particles are made from.
  const quality = useStore((state) => state.quality)
  const references = useReferenceImages(QUALITY[quality].sampleSize)
  useReducedMotionSync()

  return (
    <>
      {/* The 3D scene: fixed behind everything, and pure decoration as far as
          assistive technology is concerned. lvh keeps it from resizing when a
          phone's address bar slides away. */}
      <div className="fixed inset-x-0 top-0 h-lvh" aria-hidden="true">
        {fontReady && references && <Scene references={references} />}
      </div>

      <ConstellationTitles />
      <ImageCaption />
      <SectionNav />
      {/* The real content. Scrolling through it drives the scene. */}
      <Overlay />

      {/* The label beside stars and planets, and the panel a warp opens. */}
      <Tooltip />
      <SystemPanel />
      {/* Explore mode's controls and cards (shown only while exploring). */}
      <ExploreHud />

      {DEBUG && <DebugHud />}
    </>
  )
}
