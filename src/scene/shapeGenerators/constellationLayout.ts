import { hash01 } from '../../lib/hash'
import { CONSTELLATION_SHAPE } from '../config'
import { ATLAS } from '../sky/atlas'
import { pickConstellations, projectStars, type CatalogueConstellation } from '../sky/catalogue'

export type Vec3 = [number, number, number]

export interface ConstellationStar {
  /** The star's name, e.g. "Rigel". */
  name: string
  /** Apparent magnitude (smaller = brighter). */
  magnitude: number
  /** What kind of star it is, its rough distance (light-years) and a note, if known. */
  type?: string
  ly?: number
  note?: string
  position: Vec3
}

export interface Constellation {
  /** The constellation's name, e.g. "Orion". */
  name: string
  /** What the name means, e.g. "The hunter". */
  meaning: string
  /** Catalogue id, e.g. "orion". */
  id: string
  center: Vec3
  /** Every star of the figure. */
  stars: ConstellationStar[]
  /** Pairs of indices into `stars` that are joined by a line. */
  edges: [number, number][]
  /** The faint star-atlas figure behind the stars: its image and where its edges fall in the world. */
  atlas: { url: string; left: number; right: number; top: number; bottom: number } | null
  /** Where the constellation's small title goes, just under the figure. */
  titleAnchor: Vec3
}

export interface ConstellationField {
  constellations: Constellation[]
  /** Overall size of the field in world units, for framing the camera. */
  width: number
  height: number
}

/** Share of a cell the figure may fill (the rest is breathing room, and space for the title). */
const FILL = { width: 0.8, height: 0.66 }

/**
 * Lays out the chosen constellations (catalogue ids, e.g. ["orion", …]) on a
 * grid, each with its true shape.
 *
 * Each figure is turned to match its star-atlas picture, so the figure drawn
 * behind it stands upright, and scaled to fit its place on the grid.
 *
 * This is the single source of truth for where the stars are: the drawn
 * stars and lines, the atlas figures, the titles, the hover tests and the
 * camera all read the very same positions. Deterministic.
 */
export function layoutConstellations(ids: string[], portrait: boolean): ConstellationField {
  const [cellWidth, cellHeight] = portrait ? CONSTELLATION_SHAPE.portraitCell : CONSTELLATION_SHAPE.cell
  const figures = pickConstellations(ids)

  // Arrange the constellations on a grid: one row on wide screens, two columns on tall ones.
  const count = figures.length
  const columns = Math.max(1, portrait ? (count <= 2 ? 1 : 2) : Math.min(count, 4))
  const rows = Math.max(1, Math.ceil(count / columns))

  const constellations = figures.map((figure, index): Constellation => {
    const row = Math.floor(index / columns)
    const column = index % columns
    const inThisRow = Math.min(columns, count - row * columns) // the last row may be shorter
    const cellCenter: [number, number] = [
      (column - (inThisRow - 1) / 2) * cellWidth,
      ((rows - 1) / 2 - row) * cellHeight + (rows === 1 ? (column % 2 === 0 ? 0.3 : -0.3) : 0),
    ]
    return placeFigure(figure, cellCenter, cellWidth, cellHeight)
  })

  return { constellations, width: columns * cellWidth, height: rows * cellHeight }
}

function placeFigure(
  figure: CatalogueConstellation,
  [cx, cy]: [number, number],
  cellWidth: number,
  cellHeight: number,
): Constellation {
  const atlas = ATLAS[figure.id]
  const turn = atlas?.rotation ?? 0
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)

  // Sky chart (radians), turned to match the atlas picture.
  const chart = projectStars(figure.stars).map(([x, y]): [number, number] => [x * cos - y * sin, x * sin + y * cos])
  const xs = chart.map((p) => p[0])
  const ys = chart.map((p) => p[1])
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const scale = Math.min((cellWidth * FILL.width) / (maxX - minX), (cellHeight * FILL.height) / (maxY - minY))
  // The figure sits a little above the cell's middle, leaving room for its title below.
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2
  const lift = cellHeight * 0.06
  const toWorld = (x: number, y: number): [number, number] => [cx + (x - midX) * scale, cy + lift + (y - midY) * scale]

  const stars: ConstellationStar[] = figure.stars.map((star, i) => {
    const [x, y] = toWorld(chart[i][0], chart[i][1])
    return {
      name: star.name,
      magnitude: star.mag,
      type: star.type,
      ly: star.ly,
      note: star.note,
      // A little depth, so the stars shift against each other as the camera moves.
      position: [x, y, (hash01(`${figure.id}:${star.name}`) - 0.5) * 0.7],
    }
  })

  const index = new Map(figure.stars.map((star, i) => [star.name, i]))
  const edges = figure.lines.map(([a, b]): [number, number] => [index.get(a)!, index.get(b)!])

  let picture: Constellation['atlas'] = null
  if (atlas) {
    const [left, top] = toWorld(atlas.box[0], atlas.box[1])
    const [right, bottom] = toWorld(atlas.box[2], atlas.box[3])
    picture = { url: atlas.url, left, right, top, bottom }
  }

  return {
    name: figure.name,
    meaning: figure.meaning,
    id: figure.id,
    center: [cx, cy + lift, 0],
    stars,
    edges,
    atlas: picture,
    titleAnchor: [cx, cy + lift - ((maxY - minY) / 2) * scale - 0.5, 0],
  }
}
