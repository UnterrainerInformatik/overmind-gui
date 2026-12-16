const assert = require('assert')
const { isFlooded, floodedAppliances } = require('../../src/utils/floodState.ts')

function sensor (flood, extra) {
  return Object.assign({ id: 202, type: 'FLOOD_SENSOR', enabled: true, state: { floods: [{ flood }] } }, extra)
}

test('wet sensor is flooded', () => {
  assert.strictEqual(isFlooded(sensor(true)), true)
  assert.deepStrictEqual(floodedAppliances([sensor(true)]).map(a => a.id), [202])
})

test('dry sensor is not flooded', () => {
  assert.strictEqual(isFlooded(sensor(false)), false)
  assert.deepStrictEqual(floodedAppliances([sensor(false)]), [])
})

test('missing or unreadable values are not flooded and do not throw', () => {
  for (const app of [undefined, null, {}, { state: null }, { state: {} }, { state: { floods: null } }, { state: { floods: [] } }, { state: { floods: [null] } }, { state: { floods: [{}] } }, sensor(null), sensor('true'), sensor(1)]) {
    assert.strictEqual(isFlooded(app), false)
  }
  assert.deepStrictEqual(floodedAppliances([undefined, null, {}]), [])
  assert.deepStrictEqual(floodedAppliances(undefined), [])
})

test('disabled sensor and other types raise no alarm', () => {
  assert.deepStrictEqual(floodedAppliances([sensor(true, { enabled: false }), sensor(true, { type: 'MOTION_SENSOR' }), sensor(true, { type: undefined })]), [])
})

test('an old last report does not end the alarm', () => {
  const app = sensor(true, { lastTimeOnline: '2020-01-01T00:00:00' })
  assert.strictEqual(isFlooded(app), true)
  assert.strictEqual(floodedAppliances([app]).length, 1)
})
