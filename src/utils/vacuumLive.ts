// The robot vacuums, live, shared by the vacuum page and the overview's tile
// (openspec change `kiosk-vacuum-page`): one list and one SSE transport however
// many consumers are mounted, like `wakeAlarmState.ts`.
//
// `LiveApplianceList` loads the appliances of type `ROBOT_VACUUM` every minute
// and follows `activity`, `paused`, `connected` and `lastTimeOnline` over SSE.
// It never ends a value, so a vacuum whose `activity` went missing is told by
// `connected` or by its silence (`vacuumState.shownState`). The commands that
// were sent and are waited for live here too, so they outlast a change of tab
// and a visit to another page.
import Vue from 'vue'
import { LiveApplianceList } from '@/utils/liveApplianceList'
import { sortVacuums } from '@/utils/vacuumState'
import type { VacuumPending } from '@/utils/vacuumState'

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface VacuumLiveStore {
  /** the enabled vacuums, the ground floor first; snapshots, replaced on every change */
  vacuums: any[];
  /** false until the first list arrived */
  loaded: boolean;
  /** the device's clock, renewed every 30 s and with every change: for the silence check */
  now: number;
  /** appliance id → the command waited for */
  pending: Record<number, VacuumPending>;
}

const TICK_MS = 30000
const PATHS = ['activity', 'paused', 'connected', 'lastTimeOnline']

export const vacuumStore: VacuumLiveStore = Vue.observable({
  vacuums: [],
  loaded: false,
  now: Date.now(),
  pending: {}
})

let consumers = 0
let live: LiveApplianceList | null = null
let appliances: any[] = []
let tickTimer: ReturnType<typeof setInterval> | null = null

function parseConfig (config: unknown): any {
  if (typeof config === 'string') {
    try {
      return JSON.parse(config) || {}
    } catch (e) {
      return {}
    }
  }
  return config && typeof config === 'object' ? config : {}
}

// The later of the list's time and the one SSE wrote into the state: the list
// is up to a minute old, which alone is half the offline threshold.
function lastTimeOnline (app: any): string | null {
  const fromList = typeof app.lastTimeOnline === 'string' ? app.lastTimeOnline : null
  const fromSse = app.state && typeof app.state.lastTimeOnline === 'string' ? app.state.lastTimeOnline : null
  if (fromList && fromSse) {
    return fromSse > fromList ? fromSse : fromList
  }
  return fromSse || fromList
}

function publish (): void {
  vacuumStore.vacuums = sortVacuums(appliances.map(app => ({
    id: app.id,
    name: app.name,
    type: app.type,
    classFqn: app.classFqn,
    tags: app.tags,
    batteryDriven: app.batteryDriven,
    offlineAfterSeconds: app.offlineAfterSeconds,
    config: parseConfig(app.config),
    lastTimeOnline: lastTimeOnline(app),
    state: Object.assign({}, app.state)
  })))
  vacuumStore.loaded = true
  vacuumStore.now = Date.now()
}

/** Remember a command that was sent; `null` ends the wait. */
export function setPending (id: number, pending: VacuumPending | null): void {
  if (pending) {
    Vue.set(vacuumStore.pending, id, pending)
  } else {
    Vue.delete(vacuumStore.pending, id)
  }
}

const onWake = (): void => {
  if (!document.hidden) {
    vacuumStore.now = Date.now()
    if (live) {
      live.reload()
    }
  }
}

/** Start sharing the vacuums. Pair every call with one `release()`. */
export function acquire (): VacuumLiveStore {
  consumers++
  if (consumers === 1) {
    live = new LiveApplianceList({
      types: ['ROBOT_VACUUM'],
      paths: PATHS,
      minInterval: 1000,
      onList: list => {
        appliances = list
        publish()
      },
      onChange: () => publish()
    })
    live.start()
    document.addEventListener('visibilitychange', onWake)
    tickTimer = setInterval(() => { vacuumStore.now = Date.now() }, TICK_MS)
    vacuumStore.now = Date.now()
  }
  return vacuumStore
}

export function release (): void {
  if (consumers === 0) {
    return
  }
  consumers--
  if (consumers === 0) {
    if (live) {
      live.stop()
      live = null
    }
    document.removeEventListener('visibilitychange', onWake)
    if (tickTimer !== null) {
      clearInterval(tickTimer)
      tickTimer = null
    }
  }
}
