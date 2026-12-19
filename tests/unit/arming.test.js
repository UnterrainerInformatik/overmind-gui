const assert = require('assert')
const { DEFAULT_ARM_DELAY_MS, armDelayOf, armingRemaining, formatCountdown } = require('../../src/utils/arming.ts')

const D = DEFAULT_ARM_DELAY_MS

test('not away or unknown switch time: no countdown', () => {
  assert.strictEqual(armingRemaining(false, 1000, 2000, D), null)
  assert.strictEqual(armingRemaining(true, null, 2000, D), null)
})

test('counts down from the switch time and stays at 0 once armed', () => {
  const since = 1000000
  assert.strictEqual(armingRemaining(true, since, since, D), D)
  assert.strictEqual(armingRemaining(true, since, since + 60000, D), D - 60000)
  assert.strictEqual(armingRemaining(true, since, since + D, D), 0)
  assert.strictEqual(armingRemaining(true, since, since + D + 99999, D), 0)
})

test('counts with the delay passed in', () => {
  const since = 1000000
  assert.strictEqual(armingRemaining(true, since, since, 60000), 60000)
  assert.strictEqual(armingRemaining(true, since, since + 20000, 60000), 40000)
  assert.strictEqual(formatCountdown(armingRemaining(true, since, since + 20000, 60000)), '0:40')
  assert.strictEqual(armingRemaining(true, since, since + 60000, 60000), 0)
})

test('a device clock behind the server never shows more than the delay', () => {
  assert.strictEqual(armingRemaining(true, 1000000, 990000, D), D)
  assert.strictEqual(armingRemaining(true, 1000000, 990000, 60000), 60000)
})

test('armDelayOf takes the server delay, otherwise 5 minutes', () => {
  assert.strictEqual(D, 300000)
  assert.strictEqual(armDelayOf({ armDelayMs: 60000 }), 60000)
  assert.strictEqual(armDelayOf({ armDelayMs: null }), D)
  assert.strictEqual(armDelayOf(null), D)
  assert.strictEqual(armDelayOf(undefined), D)
})

test('formats as m:ss, rounded up', () => {
  assert.strictEqual(formatCountdown(D), '5:00')
  assert.strictEqual(formatCountdown(299001), '5:00')
  assert.strictEqual(formatCountdown(299000), '4:59')
  assert.strictEqual(formatCountdown(9500), '0:10')
  assert.strictEqual(formatCountdown(1), '0:01')
  assert.strictEqual(formatCountdown(0), '0:00')
})
