// Geometry of the plan: the two sheets (house plan, site map), the floors as
// rectangle pairs, the regions, and how a point is converted between the
// sheets and onto a sub-map. Pure data and functions; no imports on purpose,
// so tests/unit/run.js can load this file in plain node.
//
// The numbers belong to the images in src/assets/plan.png and
// src/assets/plan/ (see the README there): change them together.

export type Sheet = 'house' | 'site'

/** A rectangle: x, y, width, height in image pixels of one sheet. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Point = [number, number]

export const SHEETS: Record<Sheet, { w: number; h: number }> = {
  house: { w: 1276, h: 464 },
  site: { w: 1276, h: 1037 }
}

export type FloorId = 'basement' | 'ground' | 'first'

export interface Floor {
  id: FloorId;
  /** i18n key of the floor's name. */
  key: string;
  /** The house's outer edge on the house plan. */
  house: Rect;
  /** The same edge on the site map. */
  site: Rect;
}

/** In the order of the house plan, left to right. */
export const FLOORS: Floor[] = [
  {
    id: 'basement',
    key: 'plan.floor.basement',
    house: { x: 0, y: 41, w: 426, h: 375 },
    site: { x: 600.6, y: 647.7, w: 300.0, h: 263.6 }
  },
  {
    id: 'ground',
    key: 'plan.floor.ground',
    house: { x: 458, y: 1, w: 392, h: 345 },
    site: { x: 71.7, y: 401.4, w: 234.8, h: 201.4 }
  },
  {
    id: 'first',
    key: 'plan.floor.first',
    house: { x: 852, y: 45, w: 424, h: 375 },
    site: { x: 945.1, y: 647.7, w: 304.6, h: 268.4 }
  }
]

export type GardenId = 'gardenUpper' | 'gardenLower' | 'pool'
export type RegionId = 'house' | GardenId

export interface Region {
  id: RegionId;
  key: string;
  sheet: Sheet;
  rect: Rect;
}

/**
 * Haus first, then the gardens in the order a site map point is tested
 * against them (the first that contains it wins).
 */
export const REGIONS: Region[] = [
  { id: 'house', key: 'plan.region.house', sheet: 'house', rect: { x: 0, y: 0, w: 1276, h: 464 } },
  { id: 'gardenUpper', key: 'plan.region.gardenUpper', sheet: 'site', rect: { x: 0, y: 260, w: 551, h: 360 } },
  { id: 'gardenLower', key: 'plan.region.gardenLower', sheet: 'site', rect: { x: 0, y: 600, w: 551, h: 437 } },
  { id: 'pool', key: 'plan.region.pool', sheet: 'site', rect: { x: 551, y: 0, w: 725, h: 475 } }
]

export const GARDENS: Region[] = REGIONS.filter((r) => r.sheet === 'site')

export function regionById (id: unknown): Region | undefined {
  return REGIONS.find((r) => r.id === id)
}

export function floorById (id: unknown): Floor | undefined {
  return FLOORS.find((f) => f.id === id)
}

export function contains (rect: Rect, p: Point): boolean {
  return p[0] >= rect.x && p[0] <= rect.x + rect.w && p[1] >= rect.y && p[1] <= rect.y + rect.h
}

/**
 * The floor of a house plan point: the floor whose rectangle contains it,
 * otherwise the one nearest horizontally.
 */
export function floorOf (p: Point): Floor {
  const inside = FLOORS.find((f) => contains(f.house, p))
  if (inside) {
    return inside
  }
  let best = FLOORS[0]
  let bestDist = Infinity
  for (const f of FLOORS) {
    const left = f.house.x
    const right = f.house.x + f.house.w
    const dist = p[0] < left ? left - p[0] : p[0] > right ? p[0] - right : 0
    if (dist < bestDist) {
      best = f
      bestDist = dist
    }
  }
  return best
}

/** A house plan point on the site map, through its floor's rectangle pair. */
export function houseToSite (p: Point): Point {
  const f = floorOf(p)
  return [
    f.site.x + (p[0] - f.house.x) * f.site.w / f.house.w,
    f.site.y + (p[1] - f.house.y) * f.site.h / f.house.h
  ]
}

/**
 * A point of sheet `from` on sheet `to`. Only house → site exists; a site
 * point is never shown on the house plan, so that direction gives undefined.
 */
export function toSheet (p: Point, from: Sheet, to: Sheet): Point | undefined {
  if (from === to) {
    return p
  }
  if (from === 'house' && to === 'site') {
    return houseToSite(p)
  }
  return undefined
}

/**
 * The region of a point: Haus for every house plan point, the first garden
 * containing a site map point, undefined when none does.
 */
export function regionOf (p: Point, sheet: Sheet): RegionId | undefined {
  if (sheet === 'house') {
    return 'house'
  }
  const garden = GARDENS.find((g) => contains(g.rect, p))
  return garden ? garden.id : undefined
}

/** The middle of the bounding box of a flat coordinate list x1,y1,x2,y2,… */
export function boxMiddle (coords: number[]): Point | undefined {
  if (!coords || coords.length < 2) {
    return undefined
  }
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (let i = 0; i + 1 < coords.length; i += 2) {
    minX = Math.min(minX, coords[i])
    maxX = Math.max(maxX, coords[i])
    minY = Math.min(minY, coords[i + 1])
    maxY = Math.max(maxY, coords[i + 1])
  }
  return [(minX + maxX) / 2, (minY + maxY) / 2]
}

/** What a sub-map shows: a rectangle of one sheet. */
export interface ViewRect {
  sheet: Sheet;
  rect: Rect;
}

export interface ViewTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
}

/**
 * The transform of a sub-map shown `widthPx` wide: screen = (point − offset) ×
 * scale. For the whole house plan this is exactly `widthPx / 1276`, offset 0.
 */
export function viewTransform (view: ViewRect, widthPx: number): ViewTransform {
  return {
    scale: widthPx / view.rect.w,
    offsetX: view.rect.x,
    offsetY: view.rect.y
  }
}

/**
 * Screen place of a point of sheet `sheet` on the sub-map `view` shown
 * `widthPx` wide, relative to the sub-map's top left corner. Undefined when
 * the point cannot be converted to the view's sheet.
 */
export function toScreen (p: Point, sheet: Sheet, view: ViewRect, widthPx: number): Point | undefined {
  const q = toSheet(p, sheet, view.sheet)
  if (!q) {
    return undefined
  }
  const t = viewTransform(view, widthPx)
  return [(q[0] - t.offsetX) * t.scale, (q[1] - t.offsetY) * t.scale]
}

/** Size of a rectangle fitted into a box, proportions kept. */
export function fitInto (rect: Rect, boxW: number, boxH: number): { w: number; h: number } {
  const scale = Math.min(boxW / rect.w, boxH / rect.h)
  return { w: rect.w * scale, h: rect.h * scale }
}
