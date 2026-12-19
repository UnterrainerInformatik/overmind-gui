/**
 * The arming countdown after "Alle WEG" (see `KioskArmingCountdown.vue`). Pure
 * functions, so tests/unit/run.js can load this file in plain node.
 *
 * The server arms the intrusion alarm this long after the away plan was
 * switched on (java-overmind-server `OVERMIND_INTRUSION_ARM_DELAY_SECONDS`,
 * default 300). Keep both in step.
 */
export const ARM_DELAY_MS = 5 * 60 * 1000

/**
 * Milliseconds until armed: `null` while not away or the switch time is not
 * known, 0 once armed, otherwise the time left (at most `ARM_DELAY_MS`, so a
 * device clock that runs behind the server's never shows more than 5 minutes).
 */
export function armingRemaining (away: boolean, since: number | null, now: number): number | null {
  if (!away || since === null) {
    return null
  }
  return Math.min(ARM_DELAY_MS, Math.max(0, since + ARM_DELAY_MS - now))
}

/** `m:ss`, rounded up to whole seconds, so the count reaches 0:00 only when armed. */
export function formatCountdown (ms: number): string {
  const seconds = Math.ceil(Math.max(0, ms) / 1000)
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s < 10 ? '0' : ''}${s}`
}
