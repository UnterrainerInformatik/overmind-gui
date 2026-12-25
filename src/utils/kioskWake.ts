/**
 * Which messages of the info bar keep the wall panel's display lit (openspec
 * change `kiosk-wake-on-warning`). Pure; `KioskWakeOnWarning.vue` applies it.
 */
import { KioskInfoEntry, PRIORITY_INTRUSION } from './kioskInfoBar'

/** How long a warning keeps the display lit, unless it is a water or intrusion alarm. */
export const WAKE_LIMIT_MS = 10 * 60 * 1000

export interface WakeState {
  /** When each active warning or error appeared, by the message's `seq`. */
  since: Record<number, number>;
  /** The `seq` of every message that holds the display now. */
  holding: number[];
  /** When the next hold reaches its limit; `null` if none does. */
  nextExpiry: number | null;
}

/**
 * `since` is that of the previous result. A message keeps its time while it is
 * a warning or error, whatever its text; one that is withdrawn, or falls to
 * info or success, loses it and counts as new when it comes back.
 */
export function wakeState (
  messages: KioskInfoEntry[], previous: Record<number, number>, now: number
): WakeState {
  const state: WakeState = { since: {}, holding: [], nextExpiry: null }
  for (const { seq, severity, priority } of messages) {
    if (severity !== 'warning' && severity !== 'error') {
      continue
    }
    const since = previous[seq] === undefined ? now : previous[seq]
    state.since[seq] = since
    if (priority >= PRIORITY_INTRUSION) {
      state.holding.push(seq)
      continue
    }
    const expiry = since + WAKE_LIMIT_MS
    if (now < expiry) {
      state.holding.push(seq)
      state.nextExpiry = state.nextExpiry === null ? expiry : Math.min(state.nextExpiry, expiry)
    }
  }
  return state
}
