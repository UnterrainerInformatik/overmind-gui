const assert = require('assert')
const { ARM_DELAY_MS, armingRemaining, formatCountdown } = require('../../src/utils/arming.ts')

test('not away or unknown switch time: no countdown', () => {
  assert.strictEqual(armingRemaining(false, 1000, 2000), null)
  assert.strictEqual(armingRemaining(true, null, 2000), null)
})

test('counts down from the switch time and stays at 0 once armed', () => {
  const since = 1000000
  assert.strictEqual(armingRemaining(true, since, since), ARM_DELAY_MS)
  assert.strictEqual(armingRemaining(true, since, since + 60000), ARM_DELAY_MS - 60000)
  assert.strictEqual(armingRemaining(true, since, since + ARM_DELAY_MS), 0)
  assert.strictEqual(armingRemaining(true, since, since + ARM_DELAY_MS + 99999), 0)
})

test('a device clock behind the server never shows more than the delay', () => {
  assert.strictEqual(armingRemaining(true, 1000000, 990000), ARM_DELAY_MS)
})

test('formats as m:ss, rounded up', () => {
  assert.strictEqual(formatCountdown(ARM_DELAY_MS), '5:00')
  assert.strictEqual(formatCountdown(299001), '5:00')
  assert.strictEqual(formatCountdown(299000), '4:59')
  assert.strictEqual(formatCountdown(9500), '0:10')
  assert.strictEqual(formatCountdown(1), '0:01')
  assert.strictEqual(formatCountdown(0), '0:00')
})
