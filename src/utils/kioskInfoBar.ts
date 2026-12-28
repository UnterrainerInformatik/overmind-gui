/**
 * The messages of the kiosk info bar (openspec change `kiosk-info-bar`).
 *
 * All active messages are kept in a list, like toasts. The bar
 * (`KioskInfoBar.vue`) shows the first one and how many wait behind it, or
 * stays empty when there is none. Whatever has something to say is a
 * *producer*: it owns its ids and puts at most one message under each.
 *
 * Producer pattern:
 *   - call `setMessage(id, message)` whenever what it wants to show changes,
 *     also with the same id again to update its message, which keeps its place;
 *   - call `clearMessage(id)` when it has nothing to show any more;
 *   - call `clearMessage(id)` in its `beforeDestroy` as well, so a message
 *     never outlives the component that keeps it up to date;
 *   - give the message an `onAcknowledge` if the user may confirm it away. The
 *     message is already gone when it is called; the producer remembers not to
 *     set it again for the same cause.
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
  /** Decides between messages of the same severity, higher wins; see the PRIORITY_* constants. */
  priority: number;
  /** Set if the user may confirm the message; the bar then has a button for it. */
  onAcknowledge?: () => void;
}

export interface KioskInfoEntry extends KioskInfoMessage {
  id: string;
  /** Increases with every new message, so equal messages are ordered by age; an update keeps it. */
  seq: number;
}

/** Hints and other everyday messages. */
export const PRIORITY_NORMAL = 0
/** Something that should be noticed before any hint. */
export const PRIORITY_HIGH = 50
/** The intrusion alarm: before every other red message except the water alarm. */
export const PRIORITY_INTRUSION = 75
/** The result of an unlock PIN: told also while the intrusion alarm is shown. */
export const PRIORITY_PIN = 85
/** The water alarm: as an error with this priority, no other message may hide it. */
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
  const known = kioskInfoState.messages[id]
  if (!known) {
    seq += 1
  }
  Vue.set(kioskInfoState.messages, id, { ...message, id, seq: known ? known.seq : seq })
}

export function clearMessage (id: string): void {
  if (Object.prototype.hasOwnProperty.call(kioskInfoState.messages, id)) {
    Vue.delete(kioskInfoState.messages, id)
  }
}

/** The user confirmed the message. Does nothing for one that cannot be confirmed. */
export function acknowledge (id: string): void {
  const message = kioskInfoState.messages[id]
  if (message && message.onAcknowledge) {
    clearMessage(id)
    message.onAcknowledge()
  }
}

/** Above 0 if `a` goes before `b`. */
function compare (a: KioskInfoEntry, b: KioskInfoEntry): number {
  const severity = (SEVERITY_RANK[a.severity] || 0) - (SEVERITY_RANK[b.severity] || 0)
  if (severity !== 0) {
    return severity
  }
  if (a.priority !== b.priority) {
    return a.priority - b.priority
  }
  return b.seq - a.seq
}

/**
 * The message the bar shows: the most severe one (error > warning > success >
 * info), then the one with the highest priority, then the oldest, so an equal
 * message never displaces the one being read. `null` when there is none.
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

/** How many messages wait behind the one shown. */
export function waitingCount (): number {
  return Math.max(0, Object.keys(kioskInfoState.messages).length - 1)
}
