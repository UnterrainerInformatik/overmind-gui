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
//
// The cleaning programs (openspec change `kiosk-vacuum-program`) live here too.
// Whether a program is on is the state field `programEnabled`, followed like
// the others and missing while the program has no times. The times, the next
// start and `suspended` (vacation) are in no state and no event: they are read
// from `GET /vacuumprograms` with every load of the list (once a minute and
// when the display wakes up), when `programEnabled` changes, when a next start
// has passed and when the editor opens (`loadPrograms`). So a change of
// "Urlaub" is seen after at most a minute. The answer of a write replaces the
// entry of its vacuum.
import Vue from 'vue'
import { LiveApplianceList } from '@/utils/liveApplianceList'
import { sortVacuums } from '@/utils/vacuumState'
import type { VacuumPending } from '@/utils/vacuumState'
import { singleton as vacuumProgramService } from '@/utils/webservices/vacuumProgramService'
import { normalizeEntry, normalizePrograms, stateValueOf, startPassed } from '@/utils/vacuumProgram'
import type { VacuumProgram, VacuumProgramBody } from '@/utils/vacuumProgram'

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
  /** appliance id → its program as the server holds it; empty until the first read */
  programs: Record<number, VacuumProgram>;
  /** a read of the programs has answered or failed */
  programsTried: boolean;
  /** appliance id → the change of the program that is on its way */
  programBusy: Record<number, VacuumProgramBody>;
}

const TICK_MS = 30000
const PATHS = ['activity', 'paused', 'connected', 'programEnabled', 'lastTimeOnline']

export const vacuumStore: VacuumLiveStore = Vue.observable({
  vacuums: [],
  loaded: false,
  now: Date.now(),
  pending: {},
  programs: {},
  programsTried: false,
  programBusy: {}
})

let consumers = 0
let live: LiveApplianceList | null = null
let appliances: any[] = []
let tickTimer: ReturnType<typeof setInterval> | null = null
// counts the writes of programs, so a read that a write overtook is not taken
let programSequence = 0
let programRead: Promise<void> | null = null
let programReadAgain = false
let programReadWanted = false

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

// ---- the programs

/**
 * `programEnabled` in the list's own objects follows what the route says, so
 * the switch and the times never disagree: the list keeps a value the server
 * no longer sends, and that is how the field ends with the last time.
 */
function syncState (entry: VacuumProgram): void {
  const app = appliances.find(a => a.id === entry.applianceId)
  if (!app || !app.state) {
    return
  }
  const value = stateValueOf(entry)
  if (value === undefined) {
    delete app.state.programEnabled
  } else {
    app.state.programEnabled = value
  }
}

// another read was asked for meanwhile, and somebody still wants it
function readOnceMore (): boolean {
  return programReadAgain && consumers > 0
}

async function readPrograms (): Promise<void> {
  do {
    programReadAgain = false
    const mine = programSequence
    try {
      const next = normalizePrograms(await vacuumProgramService.getAll())
      if (next === null) {
        throw new Error('no list of programs')
      }
      if (mine !== programSequence) {
        // a write began or ended meanwhile: this answer may be the older one
        programReadAgain = true
        continue
      }
      vacuumStore.programs = next
      vacuumStore.programsTried = true
      Object.keys(next).forEach(id => syncState(next[Number(id)]))
      publish()
    } catch (err) {
      // keep what is known; the next load of the list reads again
      vacuumStore.programsTried = true
    }
  } while (readOnceMore())
}

/** Read the programs now; a read that is already on its way is followed by one more. */
export function loadPrograms (): Promise<void> {
  if (programRead) {
    programReadAgain = true
    return programRead
  }
  const read = readPrograms().then(() => {
    programRead = null
  })
  programRead = read
  return read
}

// Several reasons in one turn (a load of the list reports the changed field
// and then the list) are one read.
function wantPrograms (): void {
  if (programReadWanted) {
    return
  }
  programReadWanted = true
  Promise.resolve().then(() => {
    programReadWanted = false
    if (consumers > 0) {
      loadPrograms()
    }
  })
}

/**
 * Write the switch, the times or both of one vacuum's program. The answer is
 * the stored entry and replaces the one here. A refusal is thrown as the
 * service's error (`serverReason`, `status`); when its outcome is not known
 * (`outcomeUnknown`) the programs have been read again before it is thrown.
 */
export async function writeProgram (id: number, body: VacuumProgramBody): Promise<VacuumProgram> {
  programSequence++
  Vue.set(vacuumStore.programBusy, id, body)
  try {
    const entry = normalizeEntry(await vacuumProgramService.put(id, body))
    if (!entry) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error: any = new Error('no program in the answer')
      error.outcomeUnknown = true
      throw error
    }
    programSequence++
    Vue.set(vacuumStore.programs, entry.applianceId, entry)
    syncState(entry)
    publish()
    return entry
  } catch (err) {
    programSequence++
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (err && (err as any).outcomeUnknown) {
      await loadPrograms()
    }
    throw err
  } finally {
    Vue.delete(vacuumStore.programBusy, id)
  }
}

function tick (): void {
  vacuumStore.now = Date.now()
  const programs = vacuumStore.programs
  if (Object.keys(programs).some(id => startPassed(programs[Number(id)], vacuumStore.now))) {
    wantPrograms()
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
        wantPrograms()
      },
      onChange: (appliance, path) => {
        publish()
        // switched on another kiosk; this one's own write brings its entry itself
        if (path === 'programEnabled' && !vacuumStore.programBusy[appliance.id]) {
          wantPrograms()
        }
      }
    })
    live.start()
    document.addEventListener('visibilitychange', onWake)
    tickTimer = setInterval(tick, TICK_MS)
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
