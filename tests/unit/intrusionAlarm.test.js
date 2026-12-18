const assert = require('assert')
const a = require('../../src/utils/intrusionAlarm.ts')
const { ENTRANCE_DOOR_ID } = require('../../src/utils/windowAlerts.ts')

function motion (id, tags, extra) {
  return Object.assign({ id, name: `Bewegungsmelder ${id}`, type: 'MOTION_SENSOR', enabled: true, tags, state: { motions: [{ motion: false }] } }, extra)
}
function light (id, tags, extra) {
  return Object.assign({ id, name: `Licht ${id}`, type: 'RELAY', usageType: 'LIGHT', enabled: true, tags, state: { relays: [{ state: 'OFF' }] } }, extra)
}
function contact (id, open, tilt, extra) {
  return Object.assign({ id, name: `Kontakt Fenster ${id}`, type: 'CONTACT_SENSOR', enabled: true, state: { closures: [{ open, tilt }] } }, extra)
}

test('motion sensors on the staircases and in the basement count, the other floors do not', () => {
  assert.strictEqual(a.isAlarmMotionSensor(motion(118, ',Keller,Stiege UG-EG,')), true)
  assert.strictEqual(a.isAlarmMotionSensor(motion(115, ',Erdgeschoss,Stiege UG-EG,')), true)
  assert.strictEqual(a.isAlarmMotionSensor(motion(112, ',1. Stock,Stiege EG-OG,')), true)
  assert.strictEqual(a.isAlarmMotionSensor(motion(104, ',Keller,Workshop,')), true)
  assert.strictEqual(a.isAlarmMotionSensor(motion(91, ',Erdgeschoss,Garderobe,')), false)
  assert.strictEqual(a.isAlarmMotionSensor(motion(105, ',1. Stock,Atrium,')), false)
  assert.strictEqual(a.isAlarmMotionSensor(motion(194, ',roaming,motion-ble,')), false)
  assert.strictEqual(a.isAlarmMotionSensor(motion(68, ',Keller,Hauptraum,', { enabled: false })), false)
  assert.strictEqual(a.isAlarmMotionSensor(motion(68, ',Keller,', { type: 'OCCUPANCY_SENSOR' })), false)
  assert.strictEqual(a.isAlarmMotionSensor(motion(68, null)), false)
})

test('basement lights count, others and plugs do not', () => {
  assert.strictEqual(a.isAlarmLight(light(116, ',Keller,Hauptraum,Schaltung Ein,')), true)
  assert.strictEqual(a.isAlarmLight(light(96, ',Keller,Technikraum,', { type: 'DIMMER' })), true)
  assert.strictEqual(a.isAlarmLight(light(1, ',Erdgeschoss,Atrium,')), false)
  assert.strictEqual(a.isAlarmLight(light(2, ',Keller,', { usageType: 'PLUG' })), false)
  assert.strictEqual(a.isAlarmLight(light(3, ',Keller,', { enabled: false })), false)
  assert.strictEqual(a.isAlarmLight(light(4, ',Kellerabteil,')), false)
})

test('contacts count except the entrance door', () => {
  assert.strictEqual(a.isAlarmContact(contact(1, false, 0)), true)
  assert.strictEqual(a.isAlarmContact(contact(ENTRANCE_DOOR_ID, false, 0)), false)
  assert.strictEqual(a.isAlarmAppliance(contact(ENTRANCE_DOOR_ID, false, 0)), false)
  assert.strictEqual(a.isAlarmAppliance(motion(118, ',Keller,')), true)
})

test('armed from 5 minutes after the switch to away', () => {
  const since = Date.UTC(2026, 11, 18, 14, 0)
  assert.strictEqual(a.isArmed(true, since, since + 2 * 60000), false)
  assert.strictEqual(a.isArmed(true, since, since + a.ARM_DELAY_MS - 1), false)
  assert.strictEqual(a.isArmed(true, since, since + a.ARM_DELAY_MS), true)
  assert.strictEqual(a.isArmed(true, since, since + 6 * 60000), true)
  assert.strictEqual(a.isArmed(false, since, since + 60 * 60000), false)
  assert.strictEqual(a.isArmed(true, null, since + 60 * 60000), false)
})

test('motion triggers only on a change from false to true', () => {
  const s = motion(118, ',Keller,')
  assert.strictEqual(a.triggerOf(s, a.MOTION_PATH, true, false), 'motion')
  assert.strictEqual(a.triggerOf(s, a.MOTION_PATH, true, undefined), null)
  assert.strictEqual(a.triggerOf(s, a.MOTION_PATH, true, true), null)
  assert.strictEqual(a.triggerOf(s, a.MOTION_PATH, false, true), null)
  assert.strictEqual(a.triggerOf(motion(91, ',Erdgeschoss,Garderobe,'), a.MOTION_PATH, true, false), null)
})

test('a light triggers only when it switches on', () => {
  const l = light(102, ',Keller,Workshop,')
  assert.strictEqual(a.triggerOf(l, a.LIGHT_PATH, 'ON', 'OFF'), 'light')
  assert.strictEqual(a.triggerOf(l, a.LIGHT_PATH, 'ON', undefined), null)
  assert.strictEqual(a.triggerOf(l, a.LIGHT_PATH, 'ON', 'ON'), null)
  assert.strictEqual(a.triggerOf(l, a.LIGHT_PATH, 'OFF', 'ON'), null)
  assert.strictEqual(a.triggerOf(light(1, ',Erdgeschoss,'), a.LIGHT_PATH, 'ON', 'OFF'), null)
})

test('a contact triggers from closed to open or tilted and from tilted to open', () => {
  // The app still holds the old value (SSE) ...
  assert.strictEqual(a.triggerOf(contact(1, false, 0), a.OPEN_PATH, true, false), 'open')
  assert.strictEqual(a.triggerOf(contact(1, false, 30), a.OPEN_PATH, true, false), 'tilted')
  assert.strictEqual(a.triggerOf(contact(1, true, 30), a.TILT_PATH, 0, 30), 'open')
  // ... or already the new one (REST load).
  assert.strictEqual(a.triggerOf(contact(1, true, -34), a.OPEN_PATH, true, false), 'tilted')
  assert.strictEqual(a.triggerOf(contact(1, true, 0), a.TILT_PATH, 0, 30), 'open')
  // Nothing else.
  assert.strictEqual(a.triggerOf(contact(1, true, 0), a.TILT_PATH, 30, 0), null)
  assert.strictEqual(a.triggerOf(contact(1, true, 0), a.OPEN_PATH, false, true), null)
  assert.strictEqual(a.triggerOf(contact(1, false, 0), a.OPEN_PATH, true, undefined), null)
  assert.strictEqual(a.triggerOf(contact(ENTRANCE_DOOR_ID, false, 0), a.OPEN_PATH, true, false), null)
})

test('no readable value raises nothing and throws nothing', () => {
  for (const app of [undefined, null, {}, { state: null }]) {
    for (const path of a.ALARM_PATHS) {
      assert.strictEqual(a.triggerOf(app, path, true, false), null)
    }
  }
  assert.strictEqual(a.triggerOf(contact(1, false, 0, { state: null }), a.OPEN_PATH, null, false), null)
  assert.strictEqual(a.triggerOf(contact(1, false, 0), 'something[0].else', true, false), null)
})

test('entry names without the device class', () => {
  assert.strictEqual(a.entryName({ name: 'Bewegungsmelder Stiege UG-EG - UG' }, 'motion'), 'Stiege UG-EG - UG')
  assert.strictEqual(a.entryName({ name: 'Bewegunsmelder Garderobe' }, 'motion'), 'Garderobe')
  assert.strictEqual(a.entryName({ name: 'Dimmer Workshop' }, 'light'), 'Workshop')
  assert.strictEqual(a.entryName({ name: 'Licht UG Hauptraum' }, 'light'), 'UG Hauptraum')
  assert.strictEqual(a.entryName({ name: 'Kontakt Fenster Bad' }, 'tilted'), 'Fenster Bad')
  assert.strictEqual(a.entryName(null, 'open'), '')
})

test('one entry per appliance, first time and place kept', () => {
  let list = a.addEntry([], { id: 1, kind: 'motion', name: 'a', time: 1 })
  list = a.addEntry(list, { id: 2, kind: 'open', name: 'b', time: 2 })
  list = a.addEntry(list, { id: 1, kind: 'motion', name: 'a', time: 3 })
  assert.deepStrictEqual(list.map(e => [e.id, e.time]), [[1, 1], [2, 2]])
})

test('stored entries are checked', () => {
  const good = { id: 1, kind: 'light', name: 'x', time: 5 }
  assert.deepStrictEqual(a.validEntries([good, null, { id: 2 }, { ...good, kind: 'vibration' }]), [good])
  assert.deepStrictEqual(a.validEntries('nope'), [])
  assert.deepStrictEqual(a.validEntries(null), [])
})
