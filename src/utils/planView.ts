import Vue from 'vue'
import { REGIONS, FLOORS } from '@/utils/planGeometry'

/**
 * Which view the plan pages show, shared by `Floorplan` (which draws it) and
 * `KioskPageHeader` (minimap, region name, region action), openspec change
 * `site-plan-regions-minimap`, design D5. The header is rendered by the frame,
 * outside the page, so a small observable store is the bridge between them.
 *
 * View ids: `overview` (site overview), the region ids of `REGIONS`
 * (`house`, `gardenUpper`, `gardenLower`, `pool`) and, on narrow screens only,
 * the floor ids of `FLOORS` (`basement`, `ground`, `first`) in place of
 * `house`. The view is remembered per device in localStorage for all plan
 * pages together; an unknown or unusable value gives `house`.
 */
export interface PlanRegionAction {
  /** i18n key of the shown region's or floor's name. */
  key: string;
  /** Number of lights that are on. */
  count: number;
}

export interface PlanViewStore {
  view: string;
  /** The last view other than the overview: marked in the overview's list. */
  last: string;
  /** Content width below 600 px: floors instead of the whole house. */
  narrow: boolean;
  /** Floor and garden ids holding an appliance in alarm. */
  alarmTargets: string[];
  /** The lights page's "<region> aus (n)", null when not offered. */
  regionAction: PlanRegionAction | null;
  /** The "Details" toggle of the tool bar (openspec change `kiosk-plan-tools`). */
  details: boolean;
  /** The active audio tool while the plan shows the tool Audio. */
  audioTool: string;
  /** Where the Audio tool's back arrow leads; in memory only (design D7). */
  audioReturn: PlanAudioReturn | null;
}

/** A device tool when Audio was chosen in the tool bar, a page's address when from the audio bar. */
export interface PlanAudioReturn {
  tool?: string;
  route?: string;
  /** Route name of that page, for the back arrow's accessible name. */
  name?: string;
}

export const STORAGE_KEY = 'overmind.plan.view'
export const TOOL_STORAGE_KEY = 'overmind.plan.tool'
export const DEFAULT_TOOL = 'lights'
export const NARROW_WIDTH = 600

// The device tools that may be remembered; Audio never is.
const REMEMBERED_TOOLS = ['lights', 'plugs', 'climate', 'detectors', 'presence']

const GARDEN_IDS = REGIONS.filter((r) => r.sheet === 'site').map((r) => r.id as string)
const FLOOR_IDS = FLOORS.map((f) => f.id as string)

export function isFloorView (id: string): boolean {
  return FLOOR_IDS.includes(id)
}

export function isGardenView (id: string): boolean {
  return GARDEN_IDS.includes(id)
}

/** The house as a whole or one of its floors: views showing the house plan. */
export function isHouseView (id: string): boolean {
  return id === 'house' || isFloorView(id)
}

/** The view to show for a wanted id at the given width class. */
export function usableView (id: unknown, narrow: boolean): string {
  if (typeof id !== 'string') {
    return narrow ? 'ground' : 'house'
  }
  if (id === 'overview' || isGardenView(id)) {
    return id
  }
  if (id === 'house') {
    return narrow ? 'ground' : 'house'
  }
  if (isFloorView(id)) {
    return narrow ? id : 'house'
  }
  return narrow ? 'ground' : 'house'
}

export function isKnownView (id: unknown): boolean {
  return typeof id === 'string' && (id === 'overview' || id === 'house' || isGardenView(id) || isFloorView(id))
}

// Kept as stored (a floor stays a floor) until the first measurement tells
// whether the screen is narrow; `setNarrow` maps it then.
function readStored (): string {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return isKnownView(stored) ? (stored as string) : 'house'
  } catch (e) {
    return 'house'
  }
}

const initial = readStored()

export const planView: PlanViewStore = Vue.observable({
  view: initial,
  last: initial === 'overview' ? 'house' : initial,
  narrow: false,
  alarmTargets: [],
  regionAction: null,
  details: false,
  audioTool: 'overview',
  audioReturn: null
})

function store (id: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, id)
  } catch (e) {
    // private mode or full storage: the view is just not remembered
  }
}

export function setView (id: string): void {
  const next = usableView(id, planView.narrow)
  planView.view = next
  if (next !== 'overview') {
    planView.last = next
  }
  store(next)
}

let measured = false

/** Called by `Floorplan` on every measurement; maps Haus ↔ floor on a change. */
export function setNarrow (narrow: boolean): void {
  if (measured && planView.narrow === narrow) {
    return
  }
  measured = true
  planView.narrow = narrow
  planView.view = usableView(planView.view, narrow)
  planView.last = usableView(planView.last, narrow)
}

let regionActionHandler: (() => void) | null = null

/** Offer (or with null withdraw) the region action of the page shown. */
export function setRegionAction (action: PlanRegionAction | null, handler: (() => void) | null): void {
  planView.regionAction = action
  regionActionHandler = action ? handler : null
}

export function runRegionAction (): void {
  if (regionActionHandler) {
    regionActionHandler()
  }
}

/** The last device tool of this device, Licht without one (openspec change `kiosk-plan-tools`). */
export function rememberedTool (): string {
  try {
    const stored = window.localStorage.getItem(TOOL_STORAGE_KEY)
    return stored && REMEMBERED_TOOLS.includes(stored) ? stored : DEFAULT_TOOL
  } catch (e) {
    return DEFAULT_TOOL
  }
}

/** Remember a device tool; Audio and unknown ids are ignored. */
export function rememberTool (id: string): void {
  if (!REMEMBERED_TOOLS.includes(id)) {
    return
  }
  try {
    window.localStorage.setItem(TOOL_STORAGE_KEY, id)
  } catch (e) {
    // private mode or full storage: the tool is just not remembered
  }
}

/**
 * Prepare the way into the Audio tool (design D7) and give the location to
 * push: from the tool bar the view stays and the arrow leads back to the tool;
 * from another page the house is shown and the arrow leads back to that page.
 */
export function openAudioTool (from: PlanAudioReturn): { name: string; params: { tool: string } } {
  planView.audioReturn = from
  planView.audioTool = 'overview'
  if (!from.tool) {
    setView('house')
  }
  return { name: 'kioskPlan', params: { tool: 'audio' } }
}

/** The location the Audio tool's back arrow leads to: where it came from, else the remembered tool. */
export function audioReturnLocation (): { path: string } | { name: string; params: { tool: string } } {
  const from = planView.audioReturn
  if (from && from.route) {
    return { path: from.route }
  }
  return { name: 'kioskPlan', params: { tool: from && from.tool ? from.tool : rememberedTool() } }
}

/** Leave the Audio tool: the location to push; the way back is forgotten. */
export function leaveAudioTool (): { path: string } | { name: string; params: { tool: string } } {
  const location = audioReturnLocation()
  planView.audioReturn = null
  return location
}
