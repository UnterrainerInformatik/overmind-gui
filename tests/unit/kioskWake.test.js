const assert = require('assert')
const { wakeState, WAKE_LIMIT_MS } = require('../../src/utils/kioskWake.ts')
const { PRIORITY_NORMAL, PRIORITY_HIGH, PRIORITY_INTRUSION, PRIORITY_ALARM } = require('../../src/utils/kioskInfoBar.ts')

const T0 = 1000000
const msg = (seq, severity, priority = PRIORITY_NORMAL, text = '') => ({ id: 'm' + seq, seq, severity, priority, text })

test('green and grey messages hold nothing', () => {
  const s = wakeState([msg(1, 'info', PRIORITY_ALARM), msg(2, 'success', PRIORITY_HIGH)], {}, T0)
  assert.deepStrictEqual(s, { since: {}, holding: [], nextExpiry: null })
})

test('a warning and an error hold for 10 minutes', () => {
  for (const severity of ['warning', 'error']) {
    const m = [msg(1, severity, PRIORITY_HIGH)]
    const s = wakeState(m, {}, T0)
    assert.deepStrictEqual(s.holding, [1])
    assert.strictEqual(s.nextExpiry, T0 + WAKE_LIMIT_MS)
    assert.deepStrictEqual(wakeState(m, s.since, T0 + WAKE_LIMIT_MS - 1).holding, [1])
    const after = wakeState(m, s.since, T0 + WAKE_LIMIT_MS)
    assert.deepStrictEqual(after.holding, [])
    assert.strictEqual(after.nextExpiry, null)
  }
})

test('a new text does not start the time anew, also after the limit', () => {
  let since = wakeState([msg(1, 'warning', PRIORITY_HIGH, '60')], {}, T0).since
  since = wakeState([msg(1, 'warning', PRIORITY_HIGH, '59')], since, T0 + 1000).since
  assert.strictEqual(since[1], T0)
  const late = wakeState([msg(1, 'warning', PRIORITY_HIGH, 'x')], since, T0 + 2 * WAKE_LIMIT_MS)
  assert.deepStrictEqual(late.holding, [])
})

test('water and intrusion alarm hold without a limit', () => {
  const m = [msg(1, 'error', PRIORITY_INTRUSION), msg(2, 'error', PRIORITY_ALARM)]
  const s = wakeState(m, wakeState(m, {}, T0).since, T0 + 100 * WAKE_LIMIT_MS)
  assert.deepStrictEqual(s.holding, [1, 2])
  assert.strictEqual(s.nextExpiry, null)
})

test('a second warning holds when the first has reached its limit', () => {
  const first = wakeState([msg(1, 'error')], {}, T0)
  const later = T0 + WAKE_LIMIT_MS + 5
  const s = wakeState([msg(1, 'error'), msg(2, 'warning')], first.since, later)
  assert.deepStrictEqual(s.holding, [2])
  assert.strictEqual(s.nextExpiry, later + WAKE_LIMIT_MS)
})

test('the earliest limit comes next', () => {
  const s = wakeState([msg(2, 'warning'), msg(1, 'error')], { 1: T0 - 5000 }, T0)
  assert.strictEqual(s.nextExpiry, T0 - 5000 + WAKE_LIMIT_MS)
})

test('a severity that rises from info or success counts as new', () => {
  let since = wakeState([msg(1, 'success')], {}, T0).since
  let s = wakeState([msg(1, 'warning')], since, T0 + 7)
  assert.strictEqual(s.since[1], T0 + 7)
  since = wakeState([msg(1, 'info')], s.since, T0 + 8).since
  s = wakeState([msg(1, 'error')], since, T0 + 2 * WAKE_LIMIT_MS)
  assert.deepStrictEqual(s.holding, [1])
})

test('a withdrawn message is forgotten', () => {
  assert.deepStrictEqual(wakeState([], { 1: T0 }, T0).since, {})
})
