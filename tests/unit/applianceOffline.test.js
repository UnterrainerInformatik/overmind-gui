const assert = require('assert')
const ao = require('../../src/utils/applianceOffline.ts')

const NOW = Date.parse('2026-12-19T20:00:00Z')

// A backend time (UTC without a suffix) the given seconds before NOW.
function ago (seconds) {
  return new Date(NOW - seconds * 1000).toISOString().replace('Z', '')
}

const MIN = 60
const HOUR = 60 * MIN
const DAY = 24 * HOUR

function app (lastTimeOnline, extra) {
  return Object.assign({ id: 195, lastTimeOnline }, extra)
}

test('field absent, mains appliance: 2 minutes', () => {
  assert.strictEqual(ao.isApplianceOffline(app(ago(30), { batteryDriven: 0 }), NOW), false)
  assert.strictEqual(ao.isApplianceOffline(app(ago(3 * MIN), { batteryDriven: 0 }), NOW), true)
  assert.strictEqual(ao.isApplianceOffline(app(ago(3 * MIN)), NOW), true)
  assert.strictEqual(ao.offlineThresholdSeconds({}), ao.DEFAULT_OFFLINE_SECONDS_MAINS)
})

test('field absent, battery appliance: 24 hours', () => {
  assert.strictEqual(ao.isApplianceOffline(app(ago(23 * HOUR), { batteryDriven: 1 }), NOW), false)
  assert.strictEqual(ao.isApplianceOffline(app(ago(25 * HOUR), { batteryDriven: 1 }), NOW), true)
  assert.strictEqual(ao.offlineThresholdSeconds({ batteryDriven: 1 }), ao.DEFAULT_OFFLINE_SECONDS_BATTERY)
})

test('field absent: missing or unreadable lastTimeOnline is offline', () => {
  for (const t of [undefined, null, '', 'not a date']) {
    assert.strictEqual(ao.isApplianceOffline(app(t), NOW), true)
    assert.strictEqual(ao.isApplianceOffline(app(t, { batteryDriven: 1 }), NOW), true)
  }
  assert.strictEqual(ao.isApplianceOffline(undefined, NOW), true)
  assert.strictEqual(ao.isApplianceOffline(null, NOW), true)
})

test('0: never offline, whatever lastTimeOnline says', () => {
  for (const t of [ago(40 * DAY), undefined, null, '', 'not a date', ago(-10 * DAY)]) {
    assert.strictEqual(ao.isApplianceOffline(app(t, { offlineAfterSeconds: 0, batteryDriven: 1 }), NOW), false)
    assert.strictEqual(ao.isApplianceOffline(app(t, { offlineAfterSeconds: 0 }), NOW), false)
  }
})

test('own threshold of 90 days', () => {
  assert.strictEqual(ao.isApplianceOffline(app(ago(40 * DAY), { offlineAfterSeconds: 7776000, batteryDriven: 1 }), NOW), false)
  assert.strictEqual(ao.isApplianceOffline(app(ago(91 * DAY), { offlineAfterSeconds: 7776000, batteryDriven: 1 }), NOW), true)
  assert.strictEqual(ao.isApplianceOffline(app(undefined, { offlineAfterSeconds: 7776000 }), NOW), true)
})

test('own threshold shorter than the battery default', () => {
  assert.strictEqual(ao.isApplianceOffline(app(ago(2 * HOUR), { offlineAfterSeconds: 3600, batteryDriven: 1 }), NOW), true)
  assert.strictEqual(ao.isApplianceOffline(app(ago(30 * MIN), { offlineAfterSeconds: 3600, batteryDriven: 1 }), NOW), false)
})

test('clock skew into the future counts by distance, as before', () => {
  assert.strictEqual(ao.isApplianceOffline(app(ago(-30)), NOW), false)
  assert.strictEqual(ao.isApplianceOffline(app(ago(-3 * MIN)), NOW), true)
})

test('invalid values fall back to the default without an error', () => {
  for (const v of [-5, 'abc', 1.5, null, '600', NaN, Infinity, true, {}]) {
    assert.strictEqual(ao.offlineThresholdSeconds({ offlineAfterSeconds: v }), ao.DEFAULT_OFFLINE_SECONDS_MAINS)
    assert.strictEqual(ao.offlineThresholdSeconds({ offlineAfterSeconds: v, batteryDriven: 1 }), ao.DEFAULT_OFFLINE_SECONDS_BATTERY)
    assert.strictEqual(ao.isApplianceOffline(app(ago(3 * MIN), { offlineAfterSeconds: v }), NOW), true)
    assert.strictEqual(ao.isApplianceOffline(app(ago(30), { offlineAfterSeconds: v }), NOW), false)
    assert.strictEqual(ao.isApplianceOffline(app(ago(23 * HOUR), { offlineAfterSeconds: v, batteryDriven: 1 }), NOW), false)
  }
})

test('fallbackSeconds replaces the default but not a valid own value', () => {
  assert.strictEqual(ao.offlineThresholdSeconds({ batteryDriven: 1 }, 120), 120)
  assert.strictEqual(ao.offlineThresholdSeconds({ offlineAfterSeconds: 'abc', batteryDriven: 1 }, 120), 120)
  assert.strictEqual(ao.offlineThresholdSeconds({ offlineAfterSeconds: 900 }, 120), 900)
  assert.strictEqual(ao.offlineThresholdSeconds({ offlineAfterSeconds: 0 }, 120), 0)
  assert.strictEqual(ao.isApplianceOffline(app(ago(3 * MIN), { batteryDriven: 1 }), NOW, 120), true)
})

test('a live lastTimeOnline update is judged against the loaded threshold', () => {
  const a = app(ago(15 * MIN), { offlineAfterSeconds: 600 })
  assert.strictEqual(ao.isApplianceOffline(a, NOW), true)
  a.lastTimeOnline = ago(5)
  assert.strictEqual(ao.isApplianceOffline(a, NOW), false)
})
