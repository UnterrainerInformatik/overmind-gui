import { IntrusionAlarmState } from './intrusionAlarm'

/**
 * The arming countdown of "Weg" and "Urlaub" (see `KioskArmingCountdown.vue`). Pure
 * functions, so tests/unit/run.js can load this file in plain node.
 *
 * The server arms the intrusion alarm a while after the house became empty
 * (`awaySince`) and sends that delay as `armDelaySeconds` in every intrusion alarm state
 * (openspec change `kiosk-arm-delay-from-server`). Until such a state has
 * arrived, the countdown uses the server's default of 5 minutes.
 */
export const DEFAULT_ARM_DELAY_MS = 5 * 60 * 1000

/** The server's arm delay from its intrusion alarm state, or the default while unknown. */
export function armDelayOf (state: IntrusionAlarmState | null | undefined): number {
  return state && state.armDelayMs !== null ? state.armDelayMs : DEFAULT_ARM_DELAY_MS
}

/**
 * Milliseconds until armed: `null` while the house is not empty or already
 * armed, otherwise the time left (at most `delayMs`, so a device clock that
 * runs behind the server's never shows more than the whole delay). 0 when this
 * device's time is up; armed is only what the server says.
 */
export function armingRemaining (state: IntrusionAlarmState | null | undefined, now: number): number | null {
  if (!state || state.awaySince === null || state.armed) {
    return null
  }
  const since = state.awaySince
  const delayMs = armDelayOf(state)
  return Math.min(delayMs, Math.max(0, since + delayMs - now))
}

/** The text of the countdown: "Urlaub" is the stronger reason when both modes are on. */
export function countdownKey (state: IntrusionAlarmState): string {
  return state.vacation ? 'page.kiosk.arming.countdownVacation' : 'page.kiosk.arming.countdown'
}

/** `m:ss`, rounded up to whole seconds, so the count reaches 0:00 only when armed. */
export function formatCountdown (ms: number): string {
  const seconds = Math.ceil(Math.max(0, ms) / 1000)
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s < 10 ? '0' : ''}${s}`
}
