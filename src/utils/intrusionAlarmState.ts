import Vue from 'vue'
import { SseClient } from '@/utils/sseClient'
import { singleton as intrusionAlarmService } from '@/utils/webservices/intrusionAlarmService'
import { StatusAnswer } from '@/utils/axiosUtils'
import { IntrusionAlarmState, acceptState, normalizeAlarmState } from '@/utils/intrusionAlarm'

/**
 * The server's intrusion alarm, shared by everything that shows it (openspec
 * change `kiosk-intrusion-alarm-from-server`, design D1), like `audioState.ts`:
 * one SSE listener and one poll loop however many consumers are mounted.
 *
 * The `intrusion-alarm` SSE event is the primary source and always carries the
 * full state. `GET /intrusionalarm` fills in on first use, on every SSE
 * (re)connect, when the display wakes up and every 10 s as a safety net
 * (design D2). A state is only taken when it is not older than the one known
 * (design D3, `acceptState`). A failed read keeps the last state and shows no
 * error.
 */
export interface IntrusionAlarmStore {
  /** null until the first valid state arrived. */
  state: IntrusionAlarmState | null;
}

const POLL_INTERVAL_MS = 10000

export const intrusionAlarmStore: IntrusionAlarmStore = Vue.observable({
  state: null
})

let consumers = 0
let pollTimer: ReturnType<typeof setInterval> | null = null

function accept (raw: unknown, afterReconnect = false): void {
  const next = normalizeAlarmState(raw)
  if (acceptState(intrusionAlarmStore.state, next, afterReconnect)) {
    intrusionAlarmStore.state = next
  }
}

async function reload (afterReconnect = false): Promise<void> {
  try {
    accept(await intrusionAlarmService.getState(), afterReconnect)
  } catch (err) {
    // Keep the last state; the next event or poll brings the current one.
  }
}

const onAlarm = (payload: unknown): void => {
  accept(payload)
}

// The server may be a new process whose revision starts from 0 again.
const onConnected = (): void => {
  reload(true)
}

const onWake = (): void => {
  if (!document.hidden) {
    reload()
  }
}

/**
 * Confirm the alarm for every device, with the revision of the state on screen
 * (design D5). Resolves to true when the alarm stays: the server refused the
 * revision (409, an entry not seen yet) or the post failed. Then the state is
 * read again, so the caller shows the current entries.
 */
export async function confirm (): Promise<boolean> {
  const shown = intrusionAlarmStore.state
  if (shown === null) {
    return false
  }
  try {
    accept(await intrusionAlarmService.confirm(shown.revision))
  } catch (err) {
    await reload()
  }
  const now = intrusionAlarmStore.state
  return now !== null && now.active
}

/**
 * Takes the state of an answer like an event and hands on the status; `null`
 * when nothing was decided (400, 500, no answer). Then the state is read again
 * without waiting for it: the server may have acted all the same.
 */
async function answered (call: Promise<StatusAnswer>): Promise<number | null> {
  try {
    const { status, data } = await call
    accept(data)
    return status
  } catch (err) {
    reload()
    return null
  }
}

/** One attempt with the PIN; never repeated (openspec change `kiosk-intrusion-alarm-vacation-and-pin`, D5). */
export function disarm (pin: string): Promise<number | null> {
  return answered(intrusionAlarmService.disarm(pin))
}

/** One attempt with the unlock PIN (D6). */
export function unlock (pin: string): Promise<number | null> {
  return answered(intrusionAlarmService.unlock(pin))
}

/** Switches the paused vacation on again. False when it failed; another device being faster is no failure (D7). */
export async function resumeVacation (): Promise<boolean> {
  return await answered(intrusionAlarmService.resumeVacation()) !== null
}

/** Ends the pause. False when it failed. */
export async function endVacation (): Promise<boolean> {
  return await answered(intrusionAlarmService.endVacation()) !== null
}

/** Start sharing the state. Pair every call with one `release()`. */
export function acquire (): IntrusionAlarmStore {
  consumers++
  if (consumers === 1) {
    const sse = SseClient.getInstance()
    sse.addEventListener('intrusion-alarm', onAlarm)
    sse.addEventListener('connected', onConnected)
    document.addEventListener('visibilitychange', onWake)
    pollTimer = setInterval(() => { reload() }, POLL_INTERVAL_MS)
    reload()
  }
  return intrusionAlarmStore
}

export function release (): void {
  if (consumers === 0) {
    return
  }
  consumers--
  if (consumers === 0) {
    const sse = SseClient.getInstance()
    sse.removeEventListener('intrusion-alarm', onAlarm)
    sse.removeEventListener('connected', onConnected)
    document.removeEventListener('visibilitychange', onWake)
    if (pollTimer !== null) {
      clearInterval(pollTimer)
      pollTimer = null
    }
  }
}
