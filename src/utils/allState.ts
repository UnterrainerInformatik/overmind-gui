/**
 * The overview's tile "Alle" (openspec change
 * `kiosk-intrusion-alarm-vacation-and-pin`, D2): which events a tap sends. A
 * pure function, so tests/unit/run.js can load this file in plain node.
 *
 * The events toggle. So the list is made once, before the first one is sent,
 * and names only modes that are on now: the answer to the first event may
 * arrive before the second one goes out.
 */
import type { EventTriggerAction } from '../types/multiStateButton'
import type { IntrusionAlarmState } from './intrusionAlarm'

export const ASLEEP_EVENT: EventTriggerAction = { kind: 'event-trigger', applianceId: 72, sensorPath: 'switch1', eventPath: 'off.click' }
export const AWAY_EVENT: EventTriggerAction = { kind: 'event-trigger', applianceId: 22, sensorPath: 'switch1', eventPath: 'off.click' }
export const VACATION_EVENT: EventTriggerAction = { kind: 'event-trigger', applianceId: 183, sensorPath: 'switch2', eventPath: 'on.click' }

/**
 * @param to id of the tapped state: `home`, `asleep` or `away`
 * @param asleep whether "schlafen" is on
 */
export function allStateActions (to: string, asleep: boolean, state: IntrusionAlarmState | null): EventTriggerAction[] {
  const away = state !== null && state.away
  const actions: EventTriggerAction[] = []
  if (asleep && to !== 'asleep') {
    actions.push(ASLEEP_EVENT)
  }
  if (away && to !== 'away') {
    actions.push(AWAY_EVENT)
  }
  if (to === 'home' && state !== null && state.vacation) {
    actions.push(VACATION_EVENT)
  }
  if (to === 'asleep' && !asleep) {
    actions.push(ASLEEP_EVENT)
  }
  if (to === 'away' && !away) {
    actions.push(AWAY_EVENT)
  }
  return actions
}
