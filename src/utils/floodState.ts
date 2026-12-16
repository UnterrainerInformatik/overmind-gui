// The one definition of "wet" for a water sensor. No imports on purpose, so
// tests/unit/run.js can load this file in plain node.
//
// Neither function looks at `lastTimeOnline`: the sensor sleeps for hours, and
// its last report stays valid until it sends another one.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isFlooded (app: any): boolean {
  const floods = app && app.state && app.state.floods
  return !!floods && !!floods[0] && floods[0].flood === true
}

/** The enabled water sensors that report water. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function floodedAppliances (apps: any[]): any[] {
  return (apps || []).filter(a => !!a && a.enabled === true && a.type === 'FLOOD_SENSOR' && isFlooded(a))
}
