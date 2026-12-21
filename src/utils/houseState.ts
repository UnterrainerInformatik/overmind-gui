// The state of the house for the overview's navigation tiles (openspec change
// `refine-kiosk-audio-and-chrome`, D9): "7 an", "2 offen", ... counted over the
// whole site as the plan's status row counts it in the site overview.
//
// One appliance list, loaded when the first consumer comes and kept for
// LIST_MAX_AGE_MS, then live through our SSE lib: one transport with only the
// paths a count depends on (relay state, window open/tilt, motion, water), and
// one throttled transport for `lastTimeOnline`, so that an appliance that went
// silent counts as not reachable as on the plan. The server sends a transport
// only when a selected value changes, and its current values once on register.
import Vue from 'vue'
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { SseClient } from '@/utils/sseClient'
import type { Handle, TransportUpdate } from '@/utils/sseClient'
import { PLAN_TOOLS } from '@/utils/planTools'
import type { PlanToolId } from '@/utils/planTools'
import { parsePlanPosition } from '@/utils/planPosition'
import { boxMiddle } from '@/utils/planGeometry'
import { countElements, stateLine } from '@/utils/toolCounts'
import type { CountedElement, ElementState, PlanKind, StateLine } from '@/utils/toolCounts'

/** The tools with a state line on their tile. */
export const COUNTED_TOOLS: PlanToolId[] = ['lights', 'plugs', 'climate', 'detectors']

const LIST_MAX_AGE_MS = 30 * 60 * 1000
// how often silence is checked against the offline thresholds (local only)
const STALE_CHECK_MS = 30 * 1000
const ONLINE_MIN_INTERVAL_MS = 30 * 1000

// Per device type the paths its on/off state is computed from
// (overmindUtils.addOnOffStateTo); no power, battery or temperature.
const STATE_PATHS: Record<string, string[]> = {
  PLUG: ['relays[0].state'],
  RELAY: ['relays[0].state'],
  DIMMER: ['relays[0].state'],
  BULB_RGB: ['relays[0].state'],
  RELAY_DUAL: ['relays[*].state'],
  CONTACT_SENSOR: ['closures[0].open', 'closures[0].tilt'],
  MOTION_SENSOR: ['motions[0].motion'],
  FLOOD_SENSOR: ['floods[0].flood']
}

export interface HouseStateStore {
  /** per tool its line, null while unknown */
  lines: Record<string, StateLine | null>;
}

export const houseStateStore: HouseStateStore = Vue.observable({
  lines: { lights: null, plugs: null, climate: null, detectors: null }
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Appliance = any

let consumers = 0
let appMap: Map<number, Appliance> = new Map()
let listLoadedAt = 0
let pending: Array<Promise<Handle>> = []
let staleTimer: ReturnType<typeof setInterval> | null = null
// bumped on every start and stop, so a start that finishes late does not register for a consumer that is gone
let generation = 0

function isGroup (app: Appliance): boolean {
  return (app.type === 'GROUP_PARALLEL' || app.type === 'GROUP_SERIAL') &&
    !!app.config && Array.isArray(app.config.applianceIds) && app.config.applianceIds.length > 0
}

/**
 * What the plan draws for an appliance (Floorplan.getAppliances): a group as
 * its first child (state, type, class), online when any child is.
 */
function viewOf (app: Appliance): Appliance | null {
  if (!isGroup(app)) {
    return app
  }
  const first = appMap.get(app.config.applianceIds[0])
  if (!first) {
    return null
  }
  const children = app.config.applianceIds.map((id: number) => appMap.get(id)).filter(Boolean)
  let lastTimeOnline = null
  for (const child of children) {
    if (child.lastTimeOnline && (!lastTimeOnline || child.lastTimeOnline > lastTimeOnline)) {
      lastTimeOnline = child.lastTimeOnline
    }
  }
  return Object.assign({}, app, {
    state: first.state,
    type: first.type,
    classFqn: first.classFqn,
    lastTimeSetup: first.lastTimeSetup,
    lastTimeOnline,
    onOffState: undefined
  })
}

function hasPoint (posText: unknown, coordsText: unknown): boolean {
  const { pos } = parsePlanPosition(posText)
  if (Array.isArray(pos) && pos.length >= 2) {
    return true
  }
  if (typeof coordsText !== 'string' || !coordsText) {
    return false
  }
  const coords = coordsText.split(',').filter((x) => x.trim().length && !isNaN(Number(x))).map(Number)
  return !!boxMiddle(coords)
}

function matches (view: Appliance, props: Record<string, unknown>): boolean {
  const types = props.applianceTypeFilter as string[] | undefined
  const classes = props.classFqnFilter as string[] | undefined
  return (!!types && types.some((t) => t === view.usageType || t === view.type)) ||
    (!!classes && classes.some((c) => c === view.classFqn))
}

function stateOf (view: Appliance, index: number | undefined): ElementState {
  overmindUtils.addOnOffStateTo(view, index)
  let st = view.onOffState
  if (Array.isArray(st)) {
    st = st[index || 0]
  }
  return st === 'on' || st === 'off' || st === 'middle' || st === 'error' ? st : 'none'
}

/**
 * The elements of a tool as the site overview's dots show them: one per
 * placed area of an enabled appliance the tool's filter takes, two for a dual
 * relay; the page's own areas (appId 0) and second areas do not count.
 */
function elementsOf (toolId: PlanToolId): CountedElement[] {
  const tool = PLAN_TOOLS.find((t) => t.id === toolId)
  if (!tool) {
    return []
  }
  const elements: CountedElement[] = []
  for (const app of appMap.values()) {
    if (!app.enabled) {
      continue
    }
    const view = viewOf(app)
    if (!view || !matches(view, tool.props)) {
      continue
    }
    if (view.type === 'RELAY_DUAL') {
      if (hasPoint(app.iconPos, app.imgMapCoords)) {
        elements.push({ state: stateOf(view, 0), type: view.type })
      }
      if (hasPoint(app.iconPos1, app.imgMapCoords1)) {
        elements.push({ state: stateOf(view, 1), type: view.type })
      }
    } else if (hasPoint(app.iconPos, app.imgMapCoords)) {
      elements.push({ state: stateOf(view, undefined), type: view.type })
    }
  }
  return elements
}

function recount (): void {
  for (const id of COUNTED_TOOLS) {
    const tool = PLAN_TOOLS.find((t) => t.id === id)
    const kind = tool ? tool.props.planKind as PlanKind : undefined
    const line = kind ? stateLine(kind, countElements(elementsOf(id))) : null
    const old = houseStateStore.lines[id]
    if (!line || !old || line.key !== old.key || line.n !== old.n) {
      Vue.set(houseStateStore.lines, id, line)
    }
  }
}

/** The appliances whose values feed a count, with the paths of each: groups through their children. */
function selection (): { state: Array<{ applianceId: number; paths: string[] }>; online: number[] } {
  const ids = new Set<number>()
  for (const id of COUNTED_TOOLS) {
    const tool = PLAN_TOOLS.find((t) => t.id === id)
    if (!tool) {
      continue
    }
    for (const app of appMap.values()) {
      const view = app.enabled ? viewOf(app) : null
      if (!view || !matches(view, tool.props) || !STATE_PATHS[view.type]) {
        continue
      }
      if (isGroup(app)) {
        app.config.applianceIds.forEach((c: number) => ids.add(c))
      } else {
        ids.add(app.id)
      }
    }
  }
  const state: Array<{ applianceId: number; paths: string[] }> = []
  for (const id of ids) {
    const app = appMap.get(id)
    const paths = app ? STATE_PATHS[app.type] : undefined
    if (paths) {
      state.push({ applianceId: id, paths: paths.slice() })
    }
  }
  return { state, online: Array.from(ids) }
}

function onUpdate (payload: TransportUpdate): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const values = (payload as any) && (payload as any).values
  if (!Array.isArray(values)) {
    return
  }
  for (const triple of values) {
    const app = appMap.get(triple.applianceId)
    if (!app) {
      continue
    }
    if (triple.path === 'lastTimeOnline') {
      // never back to nothing (Floorplan's writePath)
      if (triple.value) {
        app.lastTimeOnline = triple.value
      }
      continue
    }
    if (!app.state) {
      app.state = {}
    }
    setPathValue(app.state, triple.path, triple.value)
  }
  recount()
}

async function loadList (): Promise<void> {
  const response = await appliancesService.getList()
  const map = new Map<number, Appliance>()
  for (const element of response.entries || []) {
    overmindUtils.parseState(element)
    overmindUtils.parseConfig(element)
    map.set(element.id, element)
  }
  appMap = map
  listLoadedAt = Date.now()
}

async function start (): Promise<void> {
  const gen = ++generation
  try {
    if (appMap.size === 0 || Date.now() - listLoadedAt > LIST_MAX_AGE_MS) {
      await loadList()
    }
  } catch (e) {
    // the lines stay empty; the next consumer tries again
    return
  }
  if (gen !== generation) {
    return
  }
  recount()
  const { state, online } = selection()
  const sse = SseClient.getInstance()
  // both at once: the lib resolves a register with the server's first values
  if (state.length > 0) {
    pending.push(sse.registerTransport({ minInterval: 1000, selection: { perAppliance: state } }, onUpdate))
  }
  if (online.length > 0) {
    pending.push(sse.registerTransport({
      minInterval: ONLINE_MIN_INTERVAL_MS,
      selection: { perAppliance: online.map((applianceId) => ({ applianceId, paths: ['lastTimeOnline'] })) }
    }, onUpdate))
  }
}

function stop (): void {
  generation++
  const sse = SseClient.getInstance()
  // a register still waiting for its first values is dropped when it gets them
  for (const registered of pending) {
    registered.then((handle) => sse.unregisterTransport(handle), () => undefined)
  }
  pending = []
}

export function acquire (): HouseStateStore {
  consumers++
  if (consumers === 1) {
    staleTimer = setInterval(recount, STALE_CHECK_MS)
    start()
  }
  return houseStateStore
}

export function release (): void {
  if (consumers === 0) {
    return
  }
  consumers--
  if (consumers === 0) {
    if (staleTimer !== null) {
      clearInterval(staleTimer)
      staleTimer = null
    }
    stop()
  }
}
