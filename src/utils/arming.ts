import { IntrusionAlarmState } from './intrusionAlarm'

/**
 * The arming countdown after "Alle WEG" (see `KioskArmingCountdown.vue`). Pure
 * functions, so tests/unit/run.js can load this file in plain node.
 *
 * The server arms the intrusion alarm a while after the away plan was switched
 * on and sends that delay as `armDelaySeconds` in every intrusion alarm state
 * (openspec change `kiosk-arm-delay-from-server`). Until such a state has
 * arrived, the countdown uses the server's default of 5 minutes.
 */
export const DEFAULT_ARM_DELAY_MS = 5 * 60 * 1000

/** The server's arm delay from its intrusion alarm state, or the default while unknown. */
export function armDelayOf (state: IntrusionAlarmState | null | undefined): number {
  return state && state.armDelayMs !== null ? state.armDelayMs : DEFAULT_ARM_DELAY_MS
}

/**
 * Milliseconds until armed: `null` while not away or the switch time is not
 * known, 0 once armed, otherwise the time left (at most `delayMs`, so a device
 * clock that runs behind the server's never shows more than the whole delay).
 */
export function armingRemaining (away: boolean, since: number | null, now: number, delayMs: number): number | null {
  if (!away || since === null) {
    return null
  }
  return Math.min(delayMs, Math.max(0, since + delayMs - now))
}

/** `m:ss`, rounded up to whole seconds, so the count reaches 0:00 only when armed. */
export function formatCountdown (ms: number): string {
  const seconds = Math.ceil(Math.max(0, ms) / 1000)
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s < 10 ? '0' : ''}${s}`
}
