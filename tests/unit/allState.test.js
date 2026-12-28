const assert = require('assert')
const { ASLEEP_EVENT, AWAY_EVENT, VACATION_EVENT, allStateActions } = require('../../src/utils/allState.ts')

const s = (away, vacation) => ({ away, vacation })

test('"daheim" ends every mode that is on, each once', () => {
  assert.deepStrictEqual(allStateActions('home', false, s(false, false)), [])
  assert.deepStrictEqual(allStateActions('home', false, s(true, false)), [AWAY_EVENT])
  assert.deepStrictEqual(allStateActions('home', false, s(false, true)), [VACATION_EVENT])
  assert.deepStrictEqual(allStateActions('home', false, s(true, true)), [AWAY_EVENT, VACATION_EVENT])
  assert.deepStrictEqual(allStateActions('home', true, s(true, false)), [ASLEEP_EVENT, AWAY_EVENT])
})

test('"schlafen" and "Weg" leave the other one and keep the vacation', () => {
  assert.deepStrictEqual(allStateActions('asleep', false, s(true, true)), [AWAY_EVENT, ASLEEP_EVENT])
  assert.deepStrictEqual(allStateActions('away', true, s(false, true)), [ASLEEP_EVENT, AWAY_EVENT])
})

test('a mode that is already on is never toggled off by its own state', () => {
  assert.deepStrictEqual(allStateActions('away', true, s(true, false)), [ASLEEP_EVENT])
  assert.deepStrictEqual(allStateActions('asleep', true, s(true, false)), [AWAY_EVENT])
})

test('before the first alarm state only known modes are switched', () => {
  assert.deepStrictEqual(allStateActions('home', true, null), [ASLEEP_EVENT])
})
