// The Viessmann heat pump on the "Fenster / Klima" plan: what its card shows
// and what its dialog may send. Only relative imports of other plain modules,
// so tests/unit/run.js can load this file in plain node.
//
// State fields and commands: java-overmind-server
// ai/draft-viessmann-heat-pump-for-frontend.md. The appliance has no `type`,
// so it is recognised by its class.

import { DEFAULT_OFFLINE_SECONDS_MAINS, isApplianceOffline } from './applianceOffline'

export const HEAT_PUMP_CLASS_FQN = 'info.unterrainer.server.overmindserver.vendors.viessmann.ViessmannAppliance'

export const HEAT_PUMP_ACTOR = 'heatPump'

// The ranges of the server's actor; anything else is refused there.
export const ROOM_TEMPERATURE_MIN = 18
export const ROOM_TEMPERATURE_MAX = 26
export const VENTILATION_TEMPERATURE_MIN = 10
export const VENTILATION_TEMPERATURE_MAX = 30

// The only values the dialog offers: no "off", no manual operation.
export const OPERATING_PROGRAMS = ['heating', 'hotWater']
export const VENTILATION_PROGRAMS = ['basic', 'automatic', 'boost', 'quiet']

export type HeatPumpAlarm = 'brake' | 'bridge' | 'stale' | null

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isHeatPump (app: any): boolean {
  return !!app && app.classFqn === HEAT_PUMP_CLASS_FQN
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function brakeEngaged (state: any): boolean {
  return !!state && !!state.writeBrake && state.writeBrake.engaged === true
}

/**
 * Why the card is drawn in the error style, the most urgent reason first, or
 * null. `lastTimeOnline` is a backend time: UTC without a suffix.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function heatPumpAlarm (app: any, now: number = Date.now()): HeatPumpAlarm {
  if (!app) {
    return 'stale'
  }
  const state = app.state
  if (brakeEngaged(state)) {
    return 'brake'
  }
  if (state && state.bridgeOk === false) {
    return 'bridge'
  }
  // Mains powered: its own offlineAfterSeconds, else 2 min even if the row
  // ever says batteryDriven.
  if (isApplianceOffline(app, now, DEFAULT_OFFLINE_SECONDS_MAINS)) {
    return 'stale'
  }
  return null
}

/**
 * Since when an offline heat pump is silent, for its card: the time of day of
 * the last heartbeat, the date when that was not today, null when there never
 * was one.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function offlineSince (app: any, locale: string, now: number = Date.now()): string | null {
  const last = app && app.lastTimeOnline ? new Date(app.lastTimeOnline + 'Z') : null
  if (!last || !Number.isFinite(last.getTime())) {
    return null
  }
  return last.toDateString() === new Date(now).toDateString()
    ? last.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    : last.toLocaleDateString(locale, { day: 'numeric', month: 'numeric' })
}

/** A finite number from the state, or null. */
export function numberOrNull (value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null
  }
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/**
 * The ventilation program as the dialog's buttons know it: Boost and Quiet are
 * flags beside the base program, and each replaces it on the buttons.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function shownVentilationProgram (state: any): string | null {
  if (!state) {
    return null
  }
  if (state.ventilationBoost === true) {
    return 'boost'
  }
  if (state.ventilationQuiet === true) {
    return 'quiet'
  }
  const p = state.ventilationProgram
  return p === undefined || p === null ? null : String(p)
}

/** The state's value of a control, in the form the control sends it. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function reportedValue (control: string, state: any): string | number | boolean | null {
  if (!state) {
    return null
  }
  switch (control) {
    case 'operatingProgram':
      return state.operatingProgram === undefined || state.operatingProgram === null ? null : String(state.operatingProgram)
    case 'ventilationProgram':
      return shownVentilationProgram(state)
    case 'roomTemperature':
      return numberOrNull(state.tempInsideTargetNormal)
    case 'ventilationTemperature':
      return numberOrNull(state.ventilationTemperature)
    case 'hotWaterOnce':
      return typeof state.hotWaterOnce === 'boolean' ? state.hotWaterOnce : null
  }
  return null
}

/** True once the state shows the value a control sent. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function stateShows (control: string, state: any, value: unknown): boolean {
  const reported = reportedValue(control, state)
  return reported !== null && reported === value
}

/** One whole degree up or down, kept within the range; null without a start value. */
export function stepTemperature (current: number | null, direction: number, min: number, max: number): number | null {
  if (current === null || !Number.isFinite(current)) {
    return null
  }
  return Math.min(max, Math.max(min, Math.round(current) + (direction > 0 ? 1 : -1)))
}

/** The control a gateway setting name of `lastCommandResult.set` belongs to. */
export function controlOfSetting (set: unknown): string | null {
  switch (set) {
    case 'operatingProgram':
    case 'ventilationProgram':
    case 'hotWaterOnce':
    case 'roomTemperature':
      return set
    case 'ventilationSetTemperature':
    case 'ventilationTemperature':
      return 'ventilationTemperature'
  }
  return null
}

// What the plan's card shows and needs, for its transport.
export const HEAT_PUMP_CARD_PATHS = [
  'operatingProgram',
  'tempInsideCurrent',
  'tempInsideTargetNormal',
  'ventilationLevel',
  'writeBrake.engaged',
  'bridgeOk',
  'lastTimeOnline'
]
