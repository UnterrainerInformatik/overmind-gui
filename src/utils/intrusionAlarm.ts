/**
 * The rules behind the intrusion alarm of the kiosk info bar (openspec change
 * `kiosk-intrusion-alarm`): which appliances count, when the alarm is armed,
 * which change raises it, and how its entries are kept. Pure functions, so
 * tests/unit/run.js can load this file in plain node;
 * `KioskIntrusionAlarm.vue` adds the data, the texts and the tone.
 */
import { contactState } from './contactState'
import { contactName, isWatchedContact } from './windowAlerts'

/** How long after the switch to away the alarm is armed: time to leave the house. */
export const ARM_DELAY_MS = 5 * 60 * 1000

export const MOTION_PATH = 'motions[0].motion'
export const LIGHT_PATH = 'relays[0].state'
export const OPEN_PATH = 'closures[0].open'
export const TILT_PATH = 'closures[0].tilt'

/** The appliance types to load; the `is*` rules below pick the ones that count. */
export const ALARM_TYPES = ['CONTACT_SENSOR', 'MOTION_SENSOR', 'RELAY', 'DIMMER']
export const ALARM_PATHS = [MOTION_PATH, LIGHT_PATH, OPEN_PATH, TILT_PATH]

export type TriggerKind = 'motion' | 'light' | 'open' | 'tilted'

export interface IntrusionEntry {
  id: number;
  kind: TriggerKind;
  name: string;
  /** When it first happened, milliseconds since the epoch. */
  time: number;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

/** `",Keller,Hauptraum,"` -> `['Keller', 'Hauptraum']`. */
export function tagsOf (app: any): string[] {
  const tags = app && app.tags
  return typeof tags === 'string' ? tags.split(',').map(t => t.trim()).filter(t => t) : []
}

/**
 * A motion sensor on a staircase or in a basement room. The rooms on the ground
 * and upper floor stay out, because the robot vacuum runs there. By tag, so a
 * replacement that takes over the tags keeps counting.
 */
export function isAlarmMotionSensor (app: any): boolean {
  if (!app || app.enabled !== true || app.type !== 'MOTION_SENSOR') {
    return false
  }
  return tagsOf(app).some(t => t === 'Keller' || t.startsWith('Stiege'))
}

export function isAlarmLight (app: any): boolean {
  return !!app && app.enabled === true && app.usageType === 'LIGHT' && tagsOf(app).includes('Keller')
}

/** Every door and window contact except the entrance door. */
export function isAlarmContact (app: any): boolean {
  return isWatchedContact(app)
}

export function isAlarmAppliance (app: any): boolean {
  return isAlarmMotionSensor(app) || isAlarmLight(app) || isAlarmContact(app)
}

/** `since` is when away was switched on, milliseconds since the epoch. */
export function isArmed (away: boolean, since: number | null, now: number): boolean {
  return away === true && typeof since === 'number' && now >= since + ARM_DELAY_MS
}

function closureWith (app: any, path: string, value: unknown): any {
  const closures = app && app.state && app.state.closures
  const closure = { ...((closures && closures[0]) || {}) }
  closure[path === OPEN_PATH ? 'open' : 'tilt'] = value
  return { state: { closures: [closure] } }
}

/**
 * What a change of one value means, or `null` if it raises nothing. Only a
 * change from a known value counts: a first value has an unknown age. Works
 * whether `app` still holds the old value or already the new one.
 */
export function triggerOf (app: any, path: string, value: unknown, previous: unknown): TriggerKind | null {
  if (path === MOTION_PATH) {
    return isAlarmMotionSensor(app) && previous === false && value === true ? 'motion' : null
  }
  if (path === LIGHT_PATH) {
    return isAlarmLight(app) && typeof previous === 'string' && previous !== 'ON' && value === 'ON' ? 'light' : null
  }
  if ((path === OPEN_PATH || path === TILT_PATH) && isAlarmContact(app)) {
    if (previous === undefined || previous === null) {
      return null
    }
    const before = contactState(closureWith(app, path, previous))
    const after = contactState(closureWith(app, path, value))
    if (before === 'closed' && (after === 'open' || after === 'tilted')) {
      return after
    }
    return before === 'tilted' && after === 'open' ? 'open' : null
  }
  return null
}

/** The name without the device class: "Bewegungsmelder Stiege UG-EG - UG" -> "Stiege UG-EG - UG". */
export function entryName (app: any, kind: TriggerKind): string {
  const name = String((app && app.name) || '').trim()
  if (kind === 'motion') {
    // Some names are misspelt ("Bewegunsmelder", "Bewegnungsmelder").
    return name.replace(/^Beweg\S*melder\s+/i, '')
  }
  if (kind === 'light') {
    return name.replace(/^(Licht|Dimmer)\s+/i, '')
  }
  return contactName(name)
}

/** One entry per appliance, in the order they happened; a later trigger of the same one changes nothing. */
export function addEntry (list: IntrusionEntry[], entry: IntrusionEntry): IntrusionEntry[] {
  return list.some(e => e.id === entry.id) ? list : [...list, entry]
}

/** Entries read back from storage; anything that does not look like one is dropped. */
export function validEntries (stored: unknown): IntrusionEntry[] {
  if (!Array.isArray(stored)) {
    return []
  }
  return stored.filter(e => e && typeof e.id === 'number' && typeof e.time === 'number' &&
    typeof e.name === 'string' && ['motion', 'light', 'open', 'tilted'].includes(e.kind))
}
