const assert = require('assert')
const p = require('../../src/utils/alarmPin.ts')

const state = extra => Object.assign({ armed: true, pinRequired: true, pinLocked: false, pinAttemptsLeft: 3, entryDelayUntil: null }, extra)
const store = extra => Object.assign({ mode: 'disarm', notice: null, busy: false }, extra)
const never = () => { throw new Error('must not be sent') }

test('pinView: the lock wins on the disarm pad only, then a running request, then the notice', () => {
  assert.strictEqual(p.pinView(store(), state()), 'input')
  assert.strictEqual(p.pinView(store(), null), 'input')
  assert.strictEqual(p.pinView(store({ busy: true, notice: 'wrong' }), state()), 'busy')
  assert.strictEqual(p.pinView(store({ notice: 'wrong' }), state()), 'wrong')
  assert.strictEqual(p.pinView(store({ notice: 'failed' }), state()), 'failed')
  assert.strictEqual(p.pinView(store({ notice: 'wrong', busy: true }), state({ pinLocked: true })), 'locked')
  assert.strictEqual(p.pinView(store({ mode: 'unlock' }), state({ pinLocked: true })), 'input')
})

test('attemptsShown: only once an attempt was used, never while unlocking', () => {
  assert.strictEqual(p.attemptsShown('disarm', state()), null)
  assert.strictEqual(p.attemptsShown('disarm', state({ pinAttemptsLeft: 1 })), 1)
  assert.strictEqual(p.attemptsShown('unlock', state({ pinAttemptsLeft: 0 })), null)
  assert.strictEqual(p.attemptsShown('disarm', null), null)
})

test('pinDone: disarm ends with the PIN, unlock with the lock', () => {
  assert.strictEqual(p.pinDone('disarm', state()), false)
  assert.strictEqual(p.pinDone('disarm', state({ pinRequired: false })), true)
  assert.strictEqual(p.pinDone('unlock', state({ pinLocked: true })), false)
  assert.strictEqual(p.pinDone('unlock', state()), true)
  assert.strictEqual(p.pinDone(null, state({ pinRequired: false })), false)
  assert.strictEqual(p.pinDone('disarm', null), false)
})

test('opensItself: wall panel when a PIN becomes necessary, every device on an entry delay', () => {
  const free = state({ pinRequired: false })
  const delay = state({ entryDelayUntil: 5 })
  assert.strictEqual(p.opensItself(null, state(), true), true, 'page start on a panel')
  assert.strictEqual(p.opensItself(free, state(), true), true, 'armed on a panel')
  assert.strictEqual(p.opensItself(state(), state(), true), false, 'closed by hand, next poll')
  assert.strictEqual(p.opensItself(null, state(), false), false, 'phone while away')
  assert.strictEqual(p.opensItself(free, state(), false), false, 'phone, armed')
  assert.strictEqual(p.opensItself(state(), delay, false), true, 'entry delay on a phone')
  assert.strictEqual(p.opensItself(null, delay, false), true, 'phone opened during the delay')
  assert.strictEqual(p.opensItself(delay, delay, false), false, 'closed by hand during the delay')
  assert.strictEqual(p.opensItself(state(), state({ entryDelayUntil: 5, pinRequired: false }), true), false, 'no PIN set')
  assert.strictEqual(p.opensItself(state(), null, true), false)
})

test('askForPin opens only while a PIN is required', () => {
  p.closePad()
  assert.strictEqual(p.askForPin(null), false)
  assert.strictEqual(p.askForPin(state({ pinRequired: false })), false)
  assert.strictEqual(p.alarmPinStore.mode, null)
  assert.strictEqual(p.askForPin(state()), true)
  assert.strictEqual(p.alarmPinStore.mode, 'disarm')
})

test('opening the open pad again keeps its notice, another mode drops it', () => {
  p.openPad('disarm')
  p.alarmPinStore.notice = 'wrong'
  p.openPad('disarm')
  assert.strictEqual(p.alarmPinStore.notice, 'wrong')
  p.openPad('unlock')
  assert.strictEqual(p.alarmPinStore.notice, null)
  p.closePad()
})

test('a double OK sends once, as text', async () => {
  p.openPad('disarm')
  const sent = []
  let answer
  const send = { disarm: pin => { sent.push(pin); return new Promise(resolve => { answer = resolve }) }, unlock: never }
  const first = p.submitPin('0420', send)
  await p.submitPin('0420', send)
  assert.strictEqual(p.alarmPinStore.busy, true)
  // Closing and opening again does not free the keys.
  p.closePad()
  p.openPad('disarm')
  await p.submitPin('0420', send)
  answer(403)
  await first
  assert.deepStrictEqual(sent, ['0420'])
  assert.strictEqual(p.alarmPinStore.busy, false)
  assert.strictEqual(p.alarmPinStore.notice, 'wrong')
  p.closePad()
})

test('nothing is sent without a digit or without an open pad', async () => {
  p.openPad('disarm')
  await p.submitPin('', { disarm: never, unlock: never })
  p.closePad()
  await p.submitPin('1', { disarm: never, unlock: never })
  assert.strictEqual(p.alarmPinStore.busy, false)
})

test('disarm: every status', async () => {
  const after = async status => {
    p.closePad()
    p.openPad('disarm')
    await p.submitPin('1', { disarm: async () => status, unlock: never })
    return [p.alarmPinStore.mode, p.alarmPinStore.notice]
  }
  assert.deepStrictEqual(await after(200), [null, null])
  assert.deepStrictEqual(await after(403), ['disarm', 'wrong'])
  assert.deepStrictEqual(await after(423), ['disarm', null])
  assert.deepStrictEqual(await after(null), ['disarm', 'failed'])
  p.openPad('disarm')
  await p.submitPin('1', { disarm: () => Promise.reject(new Error('x')), unlock: never })
  assert.strictEqual(p.alarmPinStore.notice, 'failed')
  assert.strictEqual(p.alarmPinStore.busy, false)
  p.closePad()
})

test('unlock closes after every attempt and tells the result', async () => {
  for (const [status, result] of [[200, 'ok'], [403, 'wrong'], [409, 'notLocked'], [null, 'failed']]) {
    p.openPad('unlock')
    assert.strictEqual(await p.submitPin('1', { disarm: never, unlock: async () => status }), result)
    assert.strictEqual(p.alarmPinStore.mode, null)
    assert.strictEqual(p.alarmPinStore.notice, null)
  }
})
