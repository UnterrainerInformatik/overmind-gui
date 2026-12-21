// How a plan tool counts its elements (openspec change
// `refine-kiosk-audio-and-chrome`, D9): one function for the plan's status row
// and the state line of the overview's navigation tiles, so the two cannot
// disagree. No imports on purpose, so tests/unit/run.js can load it in plain node.

/** The state of one element as `Floorplan.elementState` tells it. */
export type ElementState = 'on' | 'off' | 'middle' | 'error' | 'none'

/** The plan kinds of the device tools (`planKind` in src/utils/planTools.ts). */
export type PlanKind = 'lights' | 'plugs' | 'contact' | 'movement' | 'presence'

export interface CountedElement {
  state: ElementState;
  /** the appliance's `type`; the window count takes contact sensors only */
  type?: string;
}

export interface ToolCounts {
  on: number;
  off: number;
  /** contact sensors open / tilted / closed */
  open: number;
  tilted: number;
  closed: number;
  error: number;
}

export function countElements (elements: CountedElement[]): ToolCounts {
  const counts: ToolCounts = { on: 0, off: 0, open: 0, tilted: 0, closed: 0, error: 0 }
  for (const e of elements) {
    if (e.state === 'on') {
      counts.on++
    } else if (e.state === 'off') {
      counts.off++
    } else if (e.state === 'error') {
      counts.error++
    }
    if (e.type === 'CONTACT_SENSOR') {
      if (e.state === 'on') {
        counts.open++
      } else if (e.state === 'middle') {
        counts.tilted++
      } else if (e.state === 'off') {
        counts.closed++
      }
    }
  }
  return counts
}

/** The state line of a navigation tile: an i18n key under `page.kiosk.tileState`, its number and whether it warns. */
export interface StateLine {
  key: string;
  n: number;
  warning: boolean;
}

/**
 * Licht and Steckdosen: "7 an" / "alle aus"; Fenster / Klima: open or tilted
 * windows, "2 offen" (a warning) / "alle zu"; Melder: "1 aktiv" / "ruhig".
 * Null for a kind without a line.
 */
export function stateLine (kind: PlanKind, counts: ToolCounts): StateLine | null {
  switch (kind) {
    case 'lights':
    case 'plugs':
      return counts.on > 0 ? { key: 'on', n: counts.on, warning: false } : { key: 'allOff', n: 0, warning: false }
    case 'contact': {
      const n = counts.open + counts.tilted
      return n > 0 ? { key: 'open', n, warning: true } : { key: 'allClosed', n: 0, warning: false }
    }
    case 'movement':
      return counts.on > 0 ? { key: 'active', n: counts.on, warning: false } : { key: 'quiet', n: 0, warning: false }
  }
  return null
}
