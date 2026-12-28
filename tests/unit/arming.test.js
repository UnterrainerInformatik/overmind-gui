const assert = require('assert')
const { DEFAULT_ARM_DELAY_MS, armDelayOf, armingRemaining, countdownKey, formatCountdown } = require('../../src/utils/arming.ts')

const D = DEFAULT_ARM_DELAY_MS
const since = 1000000
const state = extra => Object.assign({ awaySince: since, armed: false, armDelayMs: null, away: true, vacation: false }, extra)

test('no state, nobody away or already armed: no countdown', () => {
  assert.strictEqual(armingRemaining(null, 2000), null)
  assert.strictEqual(armingRemaining(undefined, 2000), null)
  assert.strictEqual(armingRemaining(state({ awaySince: null }), 2000), null)
  assert.strictEqual(armingRemaining(state({ armed: true }), since + 1000), null)
})

test('counts down from awaySince and stays at 0 until the server says armed', () => {
  assert.strictEqual(armingRemaining(state(), since), D)
  assert.strictEqual(armingRemaining(state(), since + 60000), D - 60000)
  assert.strictEqual(armingRemaining(state(), since + D), 0)
  assert.strictEqual(armingRemaining(state(), since + D + 99999), 0)
})

test('counts with the delay of the state', () => {
  const s = state({ armDelayMs: 60000 })
  assert.strictEqual(armingRemaining(s, since), 60000)
  assert.strictEqual(formatCountdown(armingRemaining(s, since + 20000)), '0:40')
  assert.strictEqual(armingRemaining(s, since + 60000), 0)
})

test('a device clock behind the server never shows more than the delay', () => {
  assert.strictEqual(armingRemaining(state(), since - 10000), D)
  assert.strictEqual(armingRemaining(state({ armDelayMs: 60000 }), since - 10000), 60000)
})

test('the countdown names the mode, "Urlaub" with both on', () => {
  assert.strictEqual(countdownKey(state()), 'page.kiosk.arming.countdown')
  assert.strictEqual(countdownKey(state({ away: false, vacation: true })), 'page.kiosk.arming.countdownVacation')
  assert.strictEqual(countdownKey(state({ vacation: true })), 'page.kiosk.arming.countdownVacation')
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
