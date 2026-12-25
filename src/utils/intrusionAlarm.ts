/**
 * The handling of the server's intrusion alarm state for the kiosk info bar
 * (openspec change `kiosk-intrusion-alarm-from-server`). Arming, triggers and
 * entries are the server's (java-overmind-server change
 * `server-intrusion-alarm`); this file only checks and converts what it sends
 * and decides which of two states is the newer one. Pure functions, so
 * tests/unit/run.js can load this file in plain node; the store is
 * `intrusionAlarmState.ts`, the message and the tone `KioskIntrusionAlarm.vue`.
 */

/** The kinds the server sends today; others are kept and shown without a kind text. */
export const KNOWN_KINDS = ['motion', 'light', 'open', 'tilted']

export interface IntrusionEntry {
  applianceId: number;
  kind: string;
  name: string;
  /** When it happened, milliseconds since the epoch. */
  time: number;
}

export interface IntrusionAlarmState {
  armed: boolean;
  revision: number;
  /** true while there is at least one entry. */
  active: boolean;
  entries: IntrusionEntry[];
  /**
   * How long after "Alle WEG" the server arms, in milliseconds (its
   * `armDelaySeconds`); `null` when the server sent no positive number.
   */
  armDelayMs: number | null;
  /**
   * Set while the server's entry delay runs (java-overmind-server change
   * `intrusion-silent-entry-delay`): when it ends, milliseconds since the
   * epoch. The delay is over when the server sends none, not when a device's
   * clock has passed this time.
   */
  entryDelayUntil: number | null;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Backend times are UTC without a suffix; a string that already carries an offset is read as is. */
export function parseServerTime (value: unknown): number | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null
  }
  const text = value.trim()
  const hasOffset = /(Z|[+-]\d{2}:?\d{2})$/i.test(text)
  const ms = new Date(hasOffset ? text : text + 'Z').getTime()
  return isNaN(ms) ? null : ms
}

function normalizeEntry (raw: any): IntrusionEntry | null {
  if (!raw || typeof raw !== 'object' || typeof raw.applianceId !== 'number') {
    return null
  }
  const time = parseServerTime(raw.time)
  if (time === null) {
    return null
  }
  return {
    applianceId: raw.applianceId,
    kind: typeof raw.kind === 'string' ? raw.kind : '',
    name: typeof raw.name === 'string' ? raw.name : '',
    time
  }
}

/** The server JSON as a state, or `null` when it does not look like one. */
export function normalizeAlarmState (raw: any): IntrusionAlarmState | null {
  if (!raw || typeof raw !== 'object' || typeof raw.revision !== 'number' || !Array.isArray(raw.entries)) {
    return null
  }
  const entries = raw.entries.map(normalizeEntry).filter((e: IntrusionEntry | null) => e !== null) as IntrusionEntry[]
  return {
    armed: raw.armed === true,
    revision: raw.revision,
    active: entries.length > 0,
    entries,
    armDelayMs: typeof raw.armDelaySeconds === 'number' && isFinite(raw.armDelaySeconds) && raw.armDelaySeconds > 0
      ? raw.armDelaySeconds * 1000
      : null,
    entryDelayUntil: parseServerTime(raw.entryDelayUntil)
  }
}

/** Whether the server's entry delay runs; whatever the device's clock says. */
export function entryDelayRuns (state: IntrusionAlarmState | null): boolean {
  return state !== null && state.entryDelayUntil !== null
}

/**
 * Whether `next` replaces `current`: never back in revision, so a slow poll
 * answer cannot overwrite a newer SSE event. A server restart starts the
 * revision from 0 again, so a fresh read after a reconnect is always taken.
 */
export function acceptState (current: IntrusionAlarmState | null, next: IntrusionAlarmState | null, afterReconnect: boolean): boolean {
  if (next === null) {
    return false
  }
  if (current === null || afterReconnect) {
    return true
  }
  return next.revision >= current.revision
}
