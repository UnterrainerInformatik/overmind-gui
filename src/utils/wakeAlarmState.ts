import Vue from 'vue'
import { SseClient } from '@/utils/sseClient'
import { singleton as wakeAlarmService } from '@/utils/webservices/wakeAlarmService'
import { WakeState, WakeTheme, normalizeState } from '@/utils/wakeAlarm'

/**
 * The server's wake alarms, shared by the alarm page and the overview's tile
 * (openspec change `kiosk-wake-alarm`), like `intrusionAlarmState.ts`: one SSE
 * listener however many consumers are mounted.
 *
 * The `wake-alarm` SSE event always carries the whole state. It is not sent
 * on connect, so `GET /wakealarm/state` fills in on first use, on every SSE
 * (re)connect and when the display wakes up. A failed read keeps the last
 * state and shows no error. `now` ticks every 30 s for the time left.
 */
export interface WakeAlarmStore {
  /** null until the first valid state arrived. */
  state: WakeState | null;
  /** no state yet and the last read failed */
  failed: boolean;
  /** the themes the server lists; empty until read */
  themes: WakeTheme[];
  /** the device's clock, renewed every 30 s and with every state */
  now: number;
}

const TICK_MS = 30000

export const wakeAlarmStore: WakeAlarmStore = Vue.observable({
  state: null,
  failed: false,
  themes: [],
  now: Date.now()
})

let consumers = 0
let tickTimer: ReturnType<typeof setInterval> | null = null
// counts the reads, so an answer that an event or a later read overtook is dropped
let sequence = 0

function accept (raw: unknown): void {
  const next = normalizeState(raw)
  if (next !== null) {
    sequence++
    wakeAlarmStore.state = next
    wakeAlarmStore.failed = false
    wakeAlarmStore.now = Date.now()
  }
}

/** Read the state again: after a write, whose answer has no next ring. */
export async function reload (): Promise<void> {
  const mine = ++sequence
  try {
    const raw = await wakeAlarmService.getState()
    if (mine === sequence) {
      accept(raw)
    }
  } catch (err) {
    // Keep the last state; the next event or connect brings the current one.
    if (mine === sequence) {
      wakeAlarmStore.failed = wakeAlarmStore.state === null
    }
  }
}

/** The themes change with a server release only: read once per page session. */
export async function loadThemes (): Promise<void> {
  if (wakeAlarmStore.themes.length > 0) {
    return
  }
  try {
    const raw = await wakeAlarmService.getThemes()
    if (Array.isArray(raw)) {
      wakeAlarmStore.themes = raw
        .filter(t => t && typeof t.id === 'string')
        .map(t => ({ id: t.id, name: typeof t.name === 'string' ? t.name : t.id }))
    }
  } catch (err) {
    // The editor then offers the alarm's own theme only.
  }
}

const onEvent = (payload: unknown): void => {
  accept(payload)
}

const onConnected = (): void => {
  reload()
}

const onWake = (): void => {
  if (!document.hidden) {
    wakeAlarmStore.now = Date.now()
    reload()
  }
}

/** Start sharing the state. Pair every call with one `release()`. */
export function acquire (): WakeAlarmStore {
  consumers++
  if (consumers === 1) {
    const sse = SseClient.getInstance()
    sse.addEventListener('wake-alarm', onEvent)
    sse.addEventListener('connected', onConnected)
    document.addEventListener('visibilitychange', onWake)
    tickTimer = setInterval(() => { wakeAlarmStore.now = Date.now() }, TICK_MS)
    wakeAlarmStore.now = Date.now()
    reload()
  }
  return wakeAlarmStore
}

export function release (): void {
  if (consumers === 0) {
    return
  }
  consumers--
  if (consumers === 0) {
    const sse = SseClient.getInstance()
    sse.removeEventListener('wake-alarm', onEvent)
    sse.removeEventListener('connected', onConnected)
    document.removeEventListener('visibilitychange', onWake)
    if (tickTimer !== null) {
      clearInterval(tickTimer)
      tickTimer = null
    }
  }
}
