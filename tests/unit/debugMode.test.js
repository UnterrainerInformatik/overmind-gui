const assert = require('assert')
const debug = require('../../src/utils/debugMode.ts')

function fakeStorage (initial) {
  const data = Object.assign({}, initial)
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value) }
  }
}

function start (storage) {
  debug.debugState.on = debug.readDebug(storage)
}

test('off without a stored choice', () => {
  const storage = fakeStorage()
  start(storage)
  assert.strictEqual(debug.debugState.on, false)
  assert.strictEqual(debug.applyDebugQuery({}, storage), false)
})

test('turned on by debug=1 and stored', () => {
  const storage = fakeStorage()
  start(storage)
  assert.strictEqual(debug.applyDebugQuery({ debug: '1' }, storage), true)
  assert.strictEqual(storage.data[debug.DEBUG_STORAGE_KEY], '1')
})

test('remembered after a reload without the parameter', () => {
  const storage = fakeStorage()
  start(storage)
  debug.applyDebugQuery({ debug: '1' }, storage)
  start(storage)
  assert.strictEqual(debug.debugState.on, true)
  assert.strictEqual(debug.applyDebugQuery({}, storage), true)
})

test('turned off by debug=0 and stored', () => {
  const storage = fakeStorage({ [debug.DEBUG_STORAGE_KEY]: '1' })
  start(storage)
  assert.strictEqual(debug.applyDebugQuery({ debug: '0' }, storage), false)
  assert.strictEqual(storage.data[debug.DEBUG_STORAGE_KEY], '0')
  start(storage)
  assert.strictEqual(debug.debugState.on, false)
})

test('other values are ignored', () => {
  const storage = fakeStorage({ [debug.DEBUG_STORAGE_KEY]: '1' })
  start(storage)
  for (const value of ['true', 'yes', '', '2', null]) {
    assert.strictEqual(debug.applyDebugQuery({ debug: value }, storage), true)
  }
  assert.strictEqual(storage.data[debug.DEBUG_STORAGE_KEY], '1')
})

test('no storage still switches for the session', () => {
  debug.debugState.on = false
  assert.strictEqual(debug.applyDebugQuery({ debug: '1' }, null), true)
  assert.strictEqual(debug.readDebug(null), false)
})
