const assert = require('assert')
const hp = require('../../src/utils/heatPump.ts')

const NOW = Date.parse('2026-12-19T20:00:00Z')
// Backend times are UTC without a suffix.
const FRESH = '2026-12-19T19:59:30'
const OLD = '2026-12-19T19:50:00'

function pump (state, extra) {
  return Object.assign({ id: 178, classFqn: hp.HEAT_PUMP_CLASS_FQN, enabled: true, lastTimeOnline: FRESH, state }, extra)
}

test('recognises the heat pump by its class only', () => {
  assert.strictEqual(hp.isHeatPump(pump({})), true)
  for (const app of [undefined, null, {}, { classFqn: 'x.FaikoutClimateAppliance' }]) {
    assert.strictEqual(hp.isHeatPump(app), false)
  }
})

test('normal operation raises no alarm', () => {
  assert.strictEqual(hp.heatPumpAlarm(pump({ bridgeOk: true, writeBrake: { engaged: false } }), NOW), null)
  assert.strictEqual(hp.heatPumpAlarm(pump({}), NOW), null)
})

test('engaged brake is the first alarm, before a failed bridge and staleness', () => {
  assert.strictEqual(hp.heatPumpAlarm(pump({ bridgeOk: false, writeBrake: { engaged: true } }, { lastTimeOnline: OLD }), NOW), 'brake')
  assert.strictEqual(hp.brakeEngaged({ writeBrake: { engaged: true } }), true)
  for (const s of [undefined, null, {}, { writeBrake: null }, { writeBrake: {} }, { writeBrake: { engaged: 'true' } }]) {
    assert.strictEqual(hp.brakeEngaged(s), false)
  }
})

test('failed bridge and stale appliance are alarms', () => {
  assert.strictEqual(hp.heatPumpAlarm(pump({ bridgeOk: false }), NOW), 'bridge')
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: OLD }), NOW), 'stale')
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: null }), NOW), 'stale')
  assert.strictEqual(hp.heatPumpAlarm(undefined, NOW), 'stale')
  // two minutes is still fresh, as for every mains-powered device
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: '2026-12-19T19:58:01' }), NOW), null)
})

test('heartbeat missed: 3 minutes without offlineAfterSeconds is stale', () => {
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: '2026-12-19T19:57:00' }), NOW), 'stale')
  // the mains threshold holds even if the row ever says batteryDriven
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: '2026-12-19T19:57:00', batteryDriven: 1 }), NOW), 'stale')
})

test('own offline threshold: 900 seconds keeps a 3-minute-old heartbeat fresh', () => {
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: '2026-12-19T19:57:00', offlineAfterSeconds: 900 }), NOW), null)
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: '2026-12-19T19:40:00', offlineAfterSeconds: 900 }), NOW), 'stale')
  assert.strictEqual(hp.heatPumpAlarm(pump({}, { lastTimeOnline: null, offlineAfterSeconds: 0 }), NOW), null)
  // brake and bridge still come first
  assert.strictEqual(hp.heatPumpAlarm(pump({ bridgeOk: false }, { offlineAfterSeconds: 0 }), NOW), 'bridge')
})

test('ventilation program: Boost and Quiet replace the base program on the buttons', () => {
  assert.strictEqual(hp.shownVentilationProgram({ ventilationProgram: 'automatic' }), 'automatic')
  assert.strictEqual(hp.shownVentilationProgram({ ventilationProgram: 'automatic', ventilationBoost: true }), 'boost')
  assert.strictEqual(hp.shownVentilationProgram({ ventilationProgram: 'basic', ventilationQuiet: true }), 'quiet')
  assert.strictEqual(hp.shownVentilationProgram({}), null)
  assert.strictEqual(hp.shownVentilationProgram(undefined), null)
})

test('a sent value is confirmed only when the state shows it', () => {
  const s = { operatingProgram: 'hotWater', tempInsideTargetNormal: 24.0, ventilationTemperature: 26.0, hotWaterOnce: false, ventilationProgram: 'automatic', ventilationBoost: true }
  assert.strictEqual(hp.stateShows('operatingProgram', s, 'hotWater'), true)
  assert.strictEqual(hp.stateShows('operatingProgram', s, 'heating'), false)
  assert.strictEqual(hp.stateShows('roomTemperature', s, 24), true)
  assert.strictEqual(hp.stateShows('roomTemperature', s, 25), false)
  assert.strictEqual(hp.stateShows('ventilationTemperature', s, 26), true)
  assert.strictEqual(hp.stateShows('hotWaterOnce', s, false), true)
  assert.strictEqual(hp.stateShows('hotWaterOnce', s, true), false)
  assert.strictEqual(hp.stateShows('ventilationProgram', s, 'boost'), true)
  assert.strictEqual(hp.stateShows('ventilationProgram', s, 'automatic'), false)
  assert.strictEqual(hp.stateShows('roomTemperature', {}, 24), false)
  assert.strictEqual(hp.stateShows('unknown', s, 'x'), false)
})

test('steps are whole degrees within the range', () => {
  assert.strictEqual(hp.stepTemperature(24, 1, hp.ROOM_TEMPERATURE_MIN, hp.ROOM_TEMPERATURE_MAX), 25)
  assert.strictEqual(hp.stepTemperature(26, 1, hp.ROOM_TEMPERATURE_MIN, hp.ROOM_TEMPERATURE_MAX), 26)
  assert.strictEqual(hp.stepTemperature(18, -1, hp.ROOM_TEMPERATURE_MIN, hp.ROOM_TEMPERATURE_MAX), 18)
  assert.strictEqual(hp.stepTemperature(24.4, -1, hp.ROOM_TEMPERATURE_MIN, hp.ROOM_TEMPERATURE_MAX), 23)
  assert.strictEqual(hp.stepTemperature(30, 1, hp.VENTILATION_TEMPERATURE_MIN, hp.VENTILATION_TEMPERATURE_MAX), 30)
  assert.strictEqual(hp.stepTemperature(null, 1, 10, 30), null)
})

test('only the allowed values are offered', () => {
  assert.deepStrictEqual(hp.OPERATING_PROGRAMS, ['heating', 'hotWater'])
  assert.deepStrictEqual(hp.VENTILATION_PROGRAMS, ['basic', 'automatic', 'boost', 'quiet'])
  assert.deepStrictEqual([hp.ROOM_TEMPERATURE_MIN, hp.ROOM_TEMPERATURE_MAX, hp.VENTILATION_TEMPERATURE_MIN, hp.VENTILATION_TEMPERATURE_MAX], [18, 26, 10, 30])
})

test('gateway setting names map to the controls', () => {
  assert.strictEqual(hp.controlOfSetting('ventilationSetTemperature'), 'ventilationTemperature')
  assert.strictEqual(hp.controlOfSetting('roomTemperature'), 'roomTemperature')
  assert.strictEqual(hp.controlOfSetting('operatingProgram'), 'operatingProgram')
  assert.strictEqual(hp.controlOfSetting(undefined), null)
})

test('numbers from the state: missing or unreadable is null', () => {
  assert.strictEqual(hp.numberOrNull(24.5), 24.5)
  assert.strictEqual(hp.numberOrNull('2'), 2)
  for (const v of [undefined, null, '', 'x', NaN]) {
    assert.strictEqual(hp.numberOrNull(v), null)
  }
})

test('offline since: time of day today, the date before, null without a heartbeat', () => {
  // local times, so the test holds in every time zone
  const now = new Date(2026, 11, 19, 21, 30).getTime()
  const utc = d => d.toISOString().slice(0, 19)
  assert.strictEqual(hp.offlineSince(pump({}, { lastTimeOnline: utc(new Date(2026, 11, 19, 21, 14)) }), 'de-AT', now), '21:14')
  assert.strictEqual(hp.offlineSince(pump({}, { lastTimeOnline: utc(new Date(2026, 11, 18, 21, 14)) }), 'de-AT', now), '18.12.')
  for (const app of [undefined, pump({}, { lastTimeOnline: null }), pump({}, { lastTimeOnline: 'x' })]) {
    assert.strictEqual(hp.offlineSince(app, 'de-AT', now), null)
  }
})
