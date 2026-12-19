// When the GUI shows an appliance as offline because of its `lastTimeOnline`.
// No imports on purpose, so tests/unit/run.js can load this file in plain node.
//
// The server may set `offlineAfterSeconds` per appliance (java-overmind-server
// change appliance-offline-after-seconds): a whole number of seconds, `0`
// meaning never offline (event-only devices without a heartbeat). Without a
// valid value the built-in thresholds apply.

export const DEFAULT_OFFLINE_SECONDS_MAINS = 120
export const DEFAULT_OFFLINE_SECONDS_BATTERY = 24 * 60 * 60

/**
 * The appliance's threshold in seconds: its `offlineAfterSeconds` when that is
 * a whole number >= 0, otherwise `fallbackSeconds` if given, otherwise the
 * battery or mains default.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function offlineThresholdSeconds (app: any, fallbackSeconds?: number): number {
  const own = app ? app.offlineAfterSeconds : undefined
  if (typeof own === 'number' && Number.isInteger(own) && own >= 0) {
    return own
  }
  if (fallbackSeconds !== undefined) {
    return fallbackSeconds
  }
  return app && app.batteryDriven ? DEFAULT_OFFLINE_SECONDS_BATTERY : DEFAULT_OFFLINE_SECONDS_MAINS
}

/**
 * True when the appliance is to be shown offline: its threshold is not 0 and
 * `lastTimeOnline` (a backend time: UTC without a suffix) is missing,
 * unreadable or further away from now than the threshold.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isApplianceOffline (app: any, now: number = Date.now(), fallbackSeconds?: number): boolean {
  const threshold = offlineThresholdSeconds(app, fallbackSeconds)
  if (threshold === 0) {
    return false
  }
  const online = app && app.lastTimeOnline ? new Date(app.lastTimeOnline + 'Z').getTime() : NaN
  return !Number.isFinite(online) || Math.abs(now - online) > threshold * 1000
}
