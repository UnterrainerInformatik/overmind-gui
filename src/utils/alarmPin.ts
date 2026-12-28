/**
 * The number pad of the intrusion alarm (openspec change
 * `kiosk-intrusion-alarm-vacation-and-pin`, D3 to D6): when it opens and
 * closes, what it shows, and its open state, shared by everything that opens
 * it. `KioskAlarmPin.vue` draws it and keeps the typed digits; they never come
 * here except as the argument of `submitPin()`. The requests are handed in, so
 * tests/unit/run.js can load this file in plain node.
 */
import Vue from 'vue'
import { IntrusionAlarmState, PIN_ATTEMPTS, entryDelayRuns } from './intrusionAlarm'

/** `disarm`: the house PIN. `unlock`: the second PIN, after three wrong ones. */
export type PinMode = 'disarm' | 'unlock'
/** How the last attempt ended, while the pad still says so. */
export type PinNotice = 'wrong' | 'failed'
export type PinView = 'input' | 'busy' | 'wrong' | 'failed' | 'locked'
export type UnlockResult = 'ok' | 'wrong' | 'notLocked' | 'failed'

export interface AlarmPinStore {
  /** null while the pad is closed. */
  mode: PinMode | null;
  notice: PinNotice | null;
  /** A request runs. It outlives closing the pad, so no second one can start. */
  busy: boolean;
}

export const alarmPinStore: AlarmPinStore = Vue.observable({
  mode: null,
  notice: null,
  busy: false
} as AlarmPinStore)

/** What the pad shows. The lock comes from the server's state, on every device. */
export function pinView (store: AlarmPinStore, state: IntrusionAlarmState | null): PinView {
  if (store.mode === 'disarm' && state !== null && state.pinLocked) {
    return 'locked'
  }
  return store.busy ? 'busy' : store.notice || 'input'
}

/** The attempts to name on the pad; null while none was used or the pad unlocks. */
export function attemptsShown (mode: PinMode | null, state: IntrusionAlarmState | null): number | null {
  return mode === 'disarm' && state !== null && state.pinAttemptsLeft < PIN_ATTEMPTS ? state.pinAttemptsLeft : null
}

/** Whether a new state makes the open pad pointless. */
export function pinDone (mode: PinMode | null, state: IntrusionAlarmState | null): boolean {
  if (mode === null || state === null) {
    return false
  }
  return mode === 'unlock' ? !state.pinLocked : !state.pinRequired
}

/**
 * Whether the pad opens by itself on this change of the state (`before` is null
 * at page start): on a wall panel when a PIN becomes necessary, on every device
 * when an entry delay starts.
 */
export function opensItself (before: IntrusionAlarmState | null, after: IntrusionAlarmState | null, wallPanel: boolean): boolean {
  if (after === null || !after.pinRequired) {
    return false
  }
  const wasRequired = before !== null && before.pinRequired
  if (entryDelayRuns(after) && !(wasRequired && entryDelayRuns(before))) {
    return true
  }
  return wallPanel && !wasRequired
}

/** Opens the pad; one that is already open in this mode stays as it is. */
export function openPad (mode: PinMode): void {
  if (alarmPinStore.mode !== mode) {
    alarmPinStore.mode = mode
    alarmPinStore.notice = null
  }
}

export function closePad (): void {
  alarmPinStore.mode = null
  alarmPinStore.notice = null
}

/** The first key after an attempt takes its result away. */
export function clearNotice (): void {
  alarmPinStore.notice = null
}

/** For the tiles: opens the pad and returns true while a PIN is required; the tile then sends nothing. */
export function askForPin (state: IntrusionAlarmState | null): boolean {
  if (state === null || !state.pinRequired) {
    return false
  }
  openPad('disarm')
  return true
}

export type SendPin = (pin: string) => Promise<number | null>

/**
 * Sends one attempt in the open pad's mode. Does nothing without a digit or
 * while another one runs. `unlock` closes the pad after every attempt and
 * resolves with its result, `disarm` keeps the result on the pad.
 * `send` resolves with the status, or null when nothing was decided.
 */
export async function submitPin (pin: string, send: Record<PinMode, SendPin>): Promise<UnlockResult | null> {
  const mode = alarmPinStore.mode
  if (mode === null || pin === '' || alarmPinStore.busy) {
    return null
  }
  alarmPinStore.busy = true
  alarmPinStore.notice = null
  let status: number | null = null
  try {
    status = await send[mode](pin)
  } catch (err) {
    status = null
  } finally {
    alarmPinStore.busy = false
  }
  if (mode === 'unlock') {
    if (alarmPinStore.mode === 'unlock') {
      closePad()
    }
    return status === 200 ? 'ok' : status === 403 ? 'wrong' : status === 409 ? 'notLocked' : 'failed'
  }
  // Closed or changed meanwhile: nobody is there to read the result.
  if (alarmPinStore.mode === 'disarm') {
    if (status === 200) {
      closePad()
    } else if (status === 403) {
      alarmPinStore.notice = 'wrong'
    } else if (status !== 423) {
      // 423: the state that came with it says locked.
      alarmPinStore.notice = 'failed'
    }
  }
  return null
}
