// The one definition of open and tilted for a door/window contact. No imports
// on purpose, so tests/unit/run.js can load this file in plain node.
//
// The tilt's sign only says to which side the contact leans (BLE contacts may
// report either), so its absolute value decides. An uncalibrated contact
// reports -1 and can only be open or closed.

export type ContactState = 'open' | 'tilted' | 'closed'

const TILTED_FROM_DEGREES = 2

/** `null` when the contact has not reported whether it is open. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function contactState (app: any): ContactState | null {
  const closures = app && app.state && app.state.closures
  const closure = closures && closures[0]
  if (!closure || typeof closure.open !== 'boolean') {
    return null
  }
  if (!closure.open) {
    return 'closed'
  }
  return Math.abs(closure.tilt) >= TILTED_FROM_DEGREES ? 'tilted' : 'open'
}
