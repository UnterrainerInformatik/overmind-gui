// What the kiosk shows of a robot vacuum and what it offers (openspec change
// `kiosk-vacuum-page`). Pure functions over an appliance of type
// `ROBOT_VACUUM`; the only import has none itself, so tests/unit/run.js can
// load this file in plain node.
//
// The server's contract (java-overmind-server, `ai/draft-robot-vacuum-for-frontend.md`):
// `state.activity` is `docked`, `stopped` or `active`, missing while unknown;
// `state.paused` tells a pause that is in effect and is not derived from
// `activity` (a paused Deebot reads `active`); `state.connected`. The commands
// `clean`, `cleanEntrance`, `pause`, `resume` and `dock` go to the actor
// `vacuum`. The answer to a command is 204 also when it was lost, so only the
// state tells whether the vacuum obeyed.
import { isApplianceOffline } from './applianceOffline'

/* eslint-disable @typescript-eslint/no-explicit-any */

export type VacuumShown = 'docked' | 'active' | 'paused' | 'stopped' | 'gone'
export type VacuumSwitch = 'on' | 'off' | 'unknown'
export type VacuumCommand = 'clean' | 'cleanEntrance' | 'pause' | 'resume' | 'dock'
export type VacuumFloor = 'ground' | 'first'

/** How long the state may take to follow a command. */
export const WAIT_MS = 30 * 1000
/**
 * A start of the Deebot: it fills its mop for about 2 minutes and reads
 * `docked` until it leaves (server trial 2026-12-27: 108 s and 112 s).
 */
export const SLOW_START_WAIT_MS = 4 * 60 * 1000
/**
 * The way back to the station: nothing in the state tells that a vacuum
 * turned home (the Deebot reads `active` until it is docked), so `dock` is
 * waited for until the vacuum is in its station.
 */
export const DOCK_WAIT_MS = 4 * 60 * 1000

const ACTIVITIES = ['docked', 'active', 'stopped']
const FLOOR_TAGS: Record<string, VacuumFloor> = { erdgeschoss: 'ground', erdgeschoß: 'ground', '1. stock': 'first' }
const FLOOR_ORDER: Array<VacuumFloor | null> = ['ground', 'first', null]

function configOf (app: any): any {
  const config = app ? app.config : null
  if (typeof config === 'string') {
    try {
      return JSON.parse(config) || {}
    } catch (e) {
      return {}
    }
  }
  return config && typeof config === 'object' ? config : {}
}

/**
 * The state shown for a vacuum. `gone` ("Nicht erreichbar") while the server
 * does not know it: not connected, no valid `activity`, or silent for longer
 * than its offline threshold. In its station it is never paused.
 */
export function shownState (app: any, now: number = Date.now()): VacuumShown {
  const state = app && app.state && typeof app.state === 'object' ? app.state : null
  if (!state || state.connected !== true || !ACTIVITIES.includes(state.activity) || isApplianceOffline(app, now)) {
    return 'gone'
  }
  if (state.activity === 'docked') {
    return 'docked'
  }
  if (state.paused === true) {
    return 'paused'
  }
  return state.activity
}

/** On means out of the station; a vacuum that is not known is neither. */
export function switchState (shown: VacuumShown): VacuumSwitch {
  if (shown === 'gone') {
    return 'unknown'
  }
  return shown === 'docked' ? 'off' : 'on'
}

/** The command a tap on the switch sends; none while the state is not known. */
export function switchCommand (shown: VacuumShown): VacuumCommand | null {
  const sw = switchState(shown)
  if (sw === 'unknown') {
    return null
  }
  return sw === 'off' ? 'clean' : 'dock'
}

/** A vacuum without a command topic is read-only. */
export function takesCommands (app: any): boolean {
  const topic = configOf(app).commandTopic
  return typeof topic === 'string' && topic.trim().length > 0
}

/** The entrance area is a room of the vacuum's map, named in its config. */
export function hasEntrance (app: any): boolean {
  const room = configOf(app).entranceRoom
  return typeof room === 'number' && Number.isInteger(room) && room >= 0
}

/** "Eingangsbereich" can be used in the station only. */
export function entranceEnabled (shown: VacuumShown): boolean {
  return shown === 'docked'
}

export interface PauseButton {
  /** "Pause", or "Weiter" in its place while the vacuum is paused or stands */
  command: 'pause' | 'resume';
  enabled: boolean;
}

export function pauseButton (shown: VacuumShown): PauseButton {
  if (shown === 'paused' || shown === 'stopped') {
    return { command: 'resume', enabled: true }
  }
  return { command: 'pause', enabled: shown === 'active' }
}

/** The floor from the appliance's tags (`,Erdgeschoss,`); null when no tag names one. */
export function floorOf (app: any): VacuumFloor | null {
  const tags = app && typeof app.tags === 'string' ? app.tags.split(',') : []
  for (const tag of tags) {
    const floor = FLOOR_TAGS[tag.trim().toLowerCase()]
    if (floor) {
      return floor
    }
  }
  return null
}

/** The ground floor first, then the upper floor, then what has no floor, each by name. */
export function sortVacuums<T> (apps: T[]): T[] {
  const rank = (app: any): number => FLOOR_ORDER.indexOf(floorOf(app))
  return apps.slice().sort((a: any, b: any) =>
    rank(a) - rank(b) || String(a.name || '').localeCompare(String(b.name || '')) || (a.id || 0) - (b.id || 0))
}

/** A vacuum that prepares in its station before it leaves: the Deebot. */
export function startsSlowly (app: any): boolean {
  return !!app && typeof app.classFqn === 'string' && /\.ecovacs\./.test(app.classFqn)
}

export function isStart (command: VacuumCommand): boolean {
  return command === 'clean' || command === 'cleanEntrance'
}

export function waitMs (app: any, command: VacuumCommand): number {
  if (command === 'dock') {
    return DOCK_WAIT_MS
  }
  return isStart(command) && startsSlowly(app) ? SLOW_START_WAIT_MS : WAIT_MS
}

/** A command that was sent and whose effect is waited for. */
export interface VacuumPending {
  command: VacuumCommand;
  sentAt: number;
  /** a start that may take minutes: the switch cancels it */
  cancellable: boolean;
  waitMs: number;
}

export function pendingFor (app: any, command: VacuumCommand, now: number = Date.now()): VacuumPending {
  return { command, sentAt: now, cancellable: isStart(command) && startsSlowly(app), waitMs: waitMs(app, command) }
}

/** The state has followed the command. */
export function followed (command: VacuumCommand, shown: VacuumShown): boolean {
  switch (command) {
    case 'dock':
      return shown === 'docked'
    case 'pause':
      return shown === 'paused'
    default:
      return shown === 'active'
  }
}

export type PendingResult = 'waiting' | 'followed' | 'timeout'

export function pendingResult (pending: VacuumPending, shown: VacuumShown, now: number = Date.now()): PendingResult {
  if (followed(pending.command, shown)) {
    return 'followed'
  }
  return now - pending.sentAt >= pending.waitMs ? 'timeout' : 'waiting'
}

export type VacuumTileLine = 'driving' | 'standing' | 'docked' | ''

/**
 * The line on the overview's tile: "fährt" while one is on its way, else
 * empty while the state of one is missing, else "steht" while one stands
 * outside its station (paused too), else "in Station". Empty without vacuums.
 */
export function tileLine (shown: VacuumShown[]): VacuumTileLine {
  if (shown.includes('active')) {
    return 'driving'
  }
  if (shown.length === 0 || shown.includes('gone')) {
    return ''
  }
  return shown.includes('stopped') || shown.includes('paused') ? 'standing' : 'docked'
}
