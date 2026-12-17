/**
 * The messages of the kiosk info bar (openspec change `kiosk-info-bar`).
 *
 * The bar (`KioskInfoBar.vue`) shows one message at a time, or its idle
 * content (date and time) when there is none. Whatever has something to say
 * is a *producer*: it owns one id and puts at most one message under it.
 *
 * Producer pattern:
 *   - call `setMessage(id, message)` whenever what it wants to show changes,
 *     also with the same id again to replace its message;
 *   - call `clearMessage(id)` when it has nothing to show any more;
 *   - call `clearMessage(id)` in its `beforeDestroy` as well, so a message
 *     never outlives the component that keeps it up to date.
 *
 * A producer can be a renderless component mounted in App.vue (like
 * `KioskFloodAlarm.vue`), so it has its own data source and lives as long as
 * kiosk mode does.
 */
import Vue from 'vue'

export type KioskInfoSeverity = 'info' | 'success' | 'warning' | 'error'

export interface KioskInfoMessage {
  severity: KioskInfoSeverity;
  /** Alternate the background between a bright and a dark shade of the severity's colour. */
  pulse: boolean;
  /** A Material icon name, e.g. `water_drop`. */
  icon: string;
  text: string;
  /** The kiosk page to open on tap; none means a tap does nothing. */
  route?: string;
  /** Higher wins; see the PRIORITY_* constants. */
  priority: number;
}

export interface KioskInfoEntry extends KioskInfoMessage {
  id: string;
  /** Increases with every `setMessage`, so equal messages are ordered by recency. */
  seq: number;
}

/** Hints and other everyday messages. */
export const PRIORITY_NORMAL = 0
/** Something that should be noticed before any hint. */
export const PRIORITY_HIGH = 50
/** The water alarm: no other message may hide it, whatever its severity. */
export const PRIORITY_ALARM = 100

const SEVERITY_RANK: Record<KioskInfoSeverity, number> = {
  info: 0,
  success: 1,
  warning: 2,
  error: 3
}

let seq = 0

/** Active messages by producer id. Reactive, so the bar re-renders on every change. */
export const kioskInfoState = Vue.observable({
  messages: {} as Record<string, KioskInfoEntry>
})

export function setMessage (id: string, message: KioskInfoMessage): void {
  seq += 1
  Vue.set(kioskInfoState.messages, id, { ...message, id, seq })
}

export function clearMessage (id: string): void {
  if (Object.prototype.hasOwnProperty.call(kioskInfoState.messages, id)) {
    Vue.delete(kioskInfoState.messages, id)
  }
}

function compare (a: KioskInfoEntry, b: KioskInfoEntry): number {
  if (a.priority !== b.priority) {
    return a.priority - b.priority
  }
  const severity = (SEVERITY_RANK[a.severity] || 0) - (SEVERITY_RANK[b.severity] || 0)
  if (severity !== 0) {
    return severity
  }
  return a.seq - b.seq
}

/**
 * The message the bar shows: highest priority, then the more severe one
 * (error > warning > success > info), then the one set last. `null` when
 * there is none.
 */
export function selectMessage (messages: KioskInfoEntry[]): KioskInfoEntry | null {
  let best: KioskInfoEntry | null = null
  for (const m of messages) {
    if (!best || compare(m, best) > 0) {
      best = m
    }
  }
  return best
}

/** The message currently shown, from the registry. */
export function currentMessage (): KioskInfoEntry | null {
  return selectMessage(Object.values(kioskInfoState.messages))
}
