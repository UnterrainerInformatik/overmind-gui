// Pure helpers for a plan position text (`iconPos`, `iconPos1`): "x,y" or
// "x,y,ANCHOR". No imports on purpose, so tests/unit/run.js can load this file
// in plain node.

export type PlanAnchor = 'TL' | 'T' | 'TR' | 'L' | 'C' | 'R' | 'BL' | 'B' | 'BR'

export interface PlanPosition {
  /** The numbers of the text; undefined for an empty text. */
  pos: number[] | undefined;
  /** Which point of the drawn element lies on the plan point. */
  anchor: PlanAnchor;
}

export const DEFAULT_ANCHOR: PlanAnchor = 'TL'

// How far the element is moved back by its own size, in percent (x, y).
const ANCHOR_SHIFT: Record<PlanAnchor, [number, number]> = {
  TL: [0, 0],
  T: [50, 0],
  TR: [100, 0],
  L: [0, 50],
  C: [50, 50],
  R: [100, 50],
  BL: [0, 100],
  B: [50, 100],
  BR: [100, 100]
}

function isNumberPart (part: string): boolean {
  return part.trim().length > 0 && !isNaN(Number(part))
}

/**
 * Reads a position text. Parts that are numbers form `pos`; the third part, if
 * it names one of the nine anchors (any case, spaces allowed), is the anchor.
 * A missing or unknown anchor is `TL`. Never throws.
 */
export function parsePlanPosition (text: unknown): PlanPosition {
  if (typeof text !== 'string' || !text) {
    return { pos: undefined, anchor: DEFAULT_ANCHOR }
  }
  const parts = text.split(',')
  const code = (parts[2] || '').trim().toUpperCase()
  const known = Object.prototype.hasOwnProperty.call(ANCHOR_SHIFT, code)
  return {
    pos: parts.filter(isNumberPart).map(Number),
    anchor: known ? (code as PlanAnchor) : DEFAULT_ANCHOR
  }
}

/**
 * The CSS transform that puts the anchor point of an element on its top/left
 * point. Empty for `TL` (and for anything unknown), so such an element is
 * drawn as without an anchor.
 */
export function anchorTransform (anchor: unknown): string {
  const shift = typeof anchor === 'string' && Object.prototype.hasOwnProperty.call(ANCHOR_SHIFT, anchor)
    ? ANCHOR_SHIFT[anchor as PlanAnchor]
    : ANCHOR_SHIFT[DEFAULT_ANCHOR]
  if (shift[0] === 0 && shift[1] === 0) {
    return ''
  }
  const part = (v: number) => (v === 0 ? '0' : `-${v}%`)
  return `translate(${part(shift[0])}, ${part(shift[1])})`
}
