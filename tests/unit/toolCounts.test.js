const assert = require('assert')
const { countElements, stateLine } = require('../../src/utils/toolCounts.ts')

const e = (state, type) => ({ state, type })

test('toolCounts: lights on, off and not reachable', () => {
  const c = countElements([e('on', 'RELAY'), e('on', 'DIMMER'), e('off', 'RELAY'), e('error', 'RELAY'), e('none', 'RELAY')])
  assert.strictEqual(c.on, 2)
  assert.strictEqual(c.off, 1)
  assert.strictEqual(c.error, 1)
  assert.deepStrictEqual(stateLine('lights', c), { key: 'on', n: 2, warning: false })
})

test('toolCounts: plugs all off', () => {
  const c = countElements([e('off', 'PLUG'), e('off', 'PLUG'), e('error', 'PLUG')])
  assert.deepStrictEqual(stateLine('plugs', c), { key: 'allOff', n: 0, warning: false })
})

test('toolCounts: windows open and tilted count as open, H&T and climate do not', () => {
  const c = countElements([
    e('on', 'CONTACT_SENSOR'), e('middle', 'CONTACT_SENSOR'), e('off', 'CONTACT_SENSOR'),
    e('on', 'CLIMATE'), e('off', 'HT'), e('error', 'CONTACT_SENSOR')
  ])
  assert.strictEqual(c.open, 1)
  assert.strictEqual(c.tilted, 1)
  assert.strictEqual(c.closed, 1)
  assert.deepStrictEqual(stateLine('contact', c), { key: 'open', n: 2, warning: true })
})

test('toolCounts: every window closed', () => {
  const c = countElements([e('off', 'CONTACT_SENSOR'), e('off', 'CONTACT_SENSOR'), e('on', 'CLIMATE')])
  assert.deepStrictEqual(stateLine('contact', c), { key: 'allClosed', n: 0, warning: false })
})

test('toolCounts: detectors - motion and a wet flood sensor are active', () => {
  const c = countElements([e('on', 'MOTION_SENSOR'), e('off', 'MOTION_SENSOR'), e('on', 'FLOOD_SENSOR'), e('error', 'MOTION_SENSOR')])
  assert.deepStrictEqual(stateLine('movement', c), { key: 'active', n: 2, warning: false })
  assert.deepStrictEqual(stateLine('movement', countElements([e('off', 'MOTION_SENSOR')])), { key: 'quiet', n: 0, warning: false })
})

test('toolCounts: presence has no line', () => {
  assert.strictEqual(stateLine('presence', countElements([e('on', 'OCCUPANCY_SENSOR')])), null)
})
