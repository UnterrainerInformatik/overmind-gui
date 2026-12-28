const assert = require('assert')
const { hasAnswer, kindOfRequestError, toLoadError, isCancelled, nextError, reasonKey, reasonText } = require('../../src/utils/loadError.ts')
const de = require('../../src/locales/de-AT.json')

// A `$t` over de-AT.json with `{name}` parameters.
function t (key, params = {}) {
  const text = key.split('.').reduce((o, k) => o && o[k], de)
  return String(text).replace(/\{(\w+)\}/g, (_, name) => params[name])
}

test('time limit is timeout', () => {
  assert.strictEqual(kindOfRequestError({ isAxiosError: true, code: 'ECONNABORTED', message: 'timeout of 10000ms exceeded' }), 'timeout')
})

test('no answer at all is offline', () => {
  assert.strictEqual(kindOfRequestError({ isAxiosError: true, code: 'ERR_NETWORK', message: 'Network Error' }), 'offline')
})

test('axios 0.27 puts the request into response on a network error', () => {
  const err = { isAxiosError: true, code: 'ERR_NETWORK', message: 'Network Error', response: { status: 0 } }
  assert.strictEqual(hasAnswer(err), false)
  assert.strictEqual(kindOfRequestError(err), 'offline')
  assert.strictEqual(hasAnswer({ response: { status: 502 } }), true)
})

test('an answer with error status is server', () => {
  assert.strictEqual(kindOfRequestError({ isAxiosError: true, response: { status: 500 } }), 'server')
})

test('cancelled call', () => {
  assert.strictEqual(kindOfRequestError({ code: 'ERR_CANCELED' }), 'cancelled')
  assert.strictEqual(kindOfRequestError({}, true), 'cancelled')
})

test('anything else is unknown', () => {
  assert.strictEqual(kindOfRequestError(new Error('boom')), 'unknown')
  assert.strictEqual(kindOfRequestError(null), 'unknown')
})

test('toLoadError reads what axiosUtils throws', () => {
  assert.deepStrictEqual(toLoadError({ kind: 'server', status: 500, serverReason: ' Datenbank weg ' }),
    { kind: 'server', status: 500, serverMessage: 'Datenbank weg' })
  assert.deepStrictEqual(toLoadError({ kind: 'server', status: 404, serverReason: null }), { kind: 'server', status: 404 })
  assert.deepStrictEqual(toLoadError({ kind: 'timeout', status: {}, serverReason: null }), { kind: 'timeout' })
})

test('toLoadError of an old cancelled error and of a plain error', () => {
  assert.deepStrictEqual(toLoadError({ cancelled: true }), { kind: 'cancelled' })
  assert.deepStrictEqual(toLoadError(new Error('x')), { kind: 'unknown' })
  assert.deepStrictEqual(toLoadError(undefined), { kind: 'unknown' })
})

test('isCancelled', () => {
  assert.strictEqual(isCancelled({ kind: 'cancelled', cancelled: true }), true)
  assert.strictEqual(isCancelled({ kind: 'timeout' }), false)
})

test('reason keys', () => {
  assert.strictEqual(reasonKey({ kind: 'timeout' }), 'listState.reason.timeout')
  assert.strictEqual(reasonKey({ kind: 'offline' }), 'listState.reason.offline')
  assert.strictEqual(reasonKey({ kind: 'server', status: 500 }), 'listState.reason.server')
  assert.strictEqual(reasonKey({ kind: 'server' }), 'listState.reason.serverNoStatus')
  assert.strictEqual(reasonKey({ kind: 'unknown' }), 'listState.reason.unknown')
})

test('reason text with status and server message', () => {
  assert.strictEqual(reasonText({ kind: 'server', status: 500 }, t), 'Der Server meldet einen Fehler (500)')
  assert.strictEqual(reasonText({ kind: 'server', status: 409, serverMessage: 'Schlüssel vergeben' }, t),
    'Der Server meldet einen Fehler (409): Schlüssel vergeben')
  assert.strictEqual(reasonText({ kind: 'timeout' }, t), 'Der Server antwortet nicht')
})

test('toLoadError of a raw axios error', () => {
  assert.deepStrictEqual(toLoadError({ isAxiosError: true, response: { status: 502, data: { message: 'bad gateway' } } }),
    { kind: 'server', status: 502, serverMessage: 'bad gateway' })
  assert.deepStrictEqual(toLoadError({ isAxiosError: true, code: 'ECONNABORTED', message: 'timeout of 5000ms exceeded' }), { kind: 'timeout' })
  assert.deepStrictEqual(toLoadError({ isAxiosError: true, code: 'ERR_NETWORK', message: 'Network Error' }), { kind: 'offline' })
})

test('a cancelled call keeps the error shown', () => {
  const timeout = { kind: 'timeout' }
  const cancelled = { kind: 'cancelled', cancelled: true }
  assert.strictEqual(nextError(timeout, cancelled), timeout)
  assert.strictEqual(nextError(null, cancelled), cancelled)
  assert.strictEqual(nextError(timeout, { kind: 'server', status: 500 }).status, 500)
})
