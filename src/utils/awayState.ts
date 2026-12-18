/**
 * Whether the house is set to "Alle WEG", for the kiosk producers that need it
 * (the open-window message, the intrusion alarm). One poll of the away plan
 * every 2 s for all of them: the first `acquireAwayState()` starts it, the last
 * release stops it. Away is read from the plan, so the switch at the entrance
 * counts as well as the kiosk tile.
 */
import Vue from 'vue'
import { singleton as plansService } from '@/utils/webservices/plansService'

/** Enabled while the house is set to "Alle WEG" (see `allStateMulti` in KioskOverview.vue). */
export const AWAY_PLAN_ID = 65

const POLL_MS = 2000

export interface AwayState {
  away: boolean;
  /**
   * When away was last switched, from the plan's `editedOn` (milliseconds
   * since the epoch), so it is the same on every device and after a reload.
   * `null` before the first answer.
   */
  since: number | null;
  /** False until the first answer arrived. */
  known: boolean;
}

export const awayState: AwayState = Vue.observable({
  away: false,
  since: null,
  known: false
})

let users = 0
let timer: ReturnType<typeof setTimeout> | undefined
// Bumped on every stop, so a request still running when it happened is dropped.
let generation = 0

/** The backend sends UTC without a suffix. */
function parseTime (value: unknown): number | null {
  if (typeof value !== 'string' || !value) {
    return null
  }
  const ms = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : value + 'Z').getTime()
  return Number.isNaN(ms) ? null : ms
}

async function poll (gen: number): Promise<void> {
  try {
    const plan = await plansService.getById(AWAY_PLAN_ID)
    if (gen === generation && plan) {
      awayState.away = plan.enabled === true
      awayState.since = parseTime(plan.editedOn)
      awayState.known = true
    }
  } catch (e) {
    // Keep the last known state: a failed request does not end being away.
  }
  if (gen === generation) {
    timer = setTimeout(() => poll(gen), POLL_MS)
  }
}

/** Starts the poll if nobody uses it yet. Returns the function that releases it again. */
export function acquireAwayState (): () => void {
  users += 1
  if (users === 1) {
    poll(generation)
  }
  let released = false
  return () => {
    if (released) {
      return
    }
    released = true
    users -= 1
    if (users === 0) {
      generation += 1
      clearTimeout(timer as ReturnType<typeof setTimeout>)
    }
  }
}
