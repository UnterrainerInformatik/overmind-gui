const assert = require('assert')

// --- fake EventSource -------------------------------------------------------
class FakeEventSource {
  constructor (url) {
    this.url = url
    this.readyState = FakeEventSource.CONNECTING
    this.listeners = {}
    this.onerror = null
    this.onmessage = null
    FakeEventSource.instances.push(this)
  }

  addEventListener (name, fn) {
    (this.listeners[name] = this.listeners[name] || []).push(fn)
  }

  removeEventListener (name, fn) {
    this.listeners[name] = (this.listeners[name] || []).filter(f => f !== fn)
  }

  close () {
    this.readyState = FakeEventSource.CLOSED
  }

  emit (name, data) {
    if (name === 'connected') {
      this.readyState = FakeEventSource.OPEN
    }
    (this.listeners[name] || []).forEach(fn => fn({ data: JSON.stringify(data) }))
  }
}
FakeEventSource.CONNECTING = 0
FakeEventSource.OPEN = 1
FakeEventSource.CLOSED = 2
FakeEventSource.instances = []
global.EventSource = FakeEventSource

const { SseClient } = require('../../src/lib/sse-client/sseClient.ts')

// --- helpers ----------------------------------------------------------------
function noop () { /* no-op callback */ }

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// Same decision as the wrapper in src/utils/sseClient.ts.
function isRetryable (err) {
  return !!err && (err.cancelled === true || typeof err.status !== 'number' || [502, 503, 504].includes(err.status))
}

const cancelledError = () => Object.assign(new Error('Internal Error.'), { cancelled: true, status: { code: 'ERR_CANCELED' } })
const noAnswerError = () => Object.assign(new Error('Internal Error.'), { status: { isAxiosError: true, message: 'timeout' } })
const httpError = status => Object.assign(new Error('Internal Error.'), { status })

/**
 * Every POST becomes a pending call the test settles by hand
 * (`call.resolve(transportId)` / `call.reject(err)`), or settles itself
 * through `script`: a function (call) => undefined | { ok: id } | { err }.
 */
function setup (opts = {}) {
  FakeEventSource.instances = []
  const calls = []
  const deregisters = []
  const httpPost = (url, body) => new Promise((resolve, reject) => {
    if (url === 'deregister') {
      deregisters.push(body)
      resolve({ data: {} })
      return
    }
    const call = {
      at: Date.now(),
      body,
      resolve: transportId => resolve({ data: { transportId } }),
      reject
    }
    calls.push(call)
    const outcome = opts.script ? opts.script(call, calls.length) : undefined
    if (outcome && outcome.ok) {
      call.resolve(outcome.ok)
    } else if (outcome && outcome.err) {
      reject(outcome.err)
    }
  })
  const config = {
    buildSseUrl: () => 'sse',
    buildRegisterUrl: () => 'register',
    buildDeregisterUrl: () => 'deregister',
    httpPost,
    registerRetryBaseDelayMs: opts.base != null ? opts.base : 10,
    registerRetryMaxDelayMs: opts.max != null ? opts.max : 1000
  }
  if (opts.hook !== false) {
    config.isRetryableRegisterError = isRetryable
  }
  const client = new SseClient(config)
  const es = () => FakeEventSource.instances[FakeEventSource.instances.length - 1]
  const connect = id => es().emit('connected', { connectionId: id })
  const update = (transportId, value = 1) => es().emit('transport-update', {
    transportId,
    ts: '2026-12-17T10:00:00',
    values: [{ applianceId: 1, path: 'p', value }]
  })
  return { client, calls, deregisters, connect, update, es }
}

const spec = { minInterval: 1000, selection: { applianceIds: [1], paths: ['p'] } }

function settled (promise) {
  const state = { done: false, value: undefined, error: undefined }
  promise.then(v => { state.done = true; state.value = v }, e => { state.done = true; state.error = e })
  return state
}

async function quietly (fn) {
  const warn = console.warn
  console.warn = noop
  try {
    await fn()
  } finally {
    console.warn = warn
  }
}

// --- tests --------------------------------------------------------------------
test('register cancelled by the client restart: retried, then resolves', () => quietly(async () => {
  const { client, calls, connect, update } = setup({
    script: (call, n) => (n === 1 ? { err: cancelledError() } : { ok: 't1' })
  })
  const received = []
  const state = settled(client.registerTransport(spec, p => received.push(p)))
  connect('c1')
  await sleep(40)
  assert.strictEqual(calls.length, 2)
  assert.strictEqual(calls[1].body.connectionId, 'c1')
  assert.deepStrictEqual(calls[1].body.selection, spec.selection)
  assert.strictEqual(state.done, false)
  update('t1')
  await sleep(0)
  assert.strictEqual(received.length, 1)
  assert.ok(state.value && state.value.id)
  assert.strictEqual(state.error, undefined)
}))

test('503 three times: pauses double (1/2/4 x base), stop after success', () => quietly(async () => {
  const base = 25
  const { client, calls, connect } = setup({
    base,
    script: (call, n) => (n <= 3 ? { err: httpError(503) } : { ok: 't1' })
  })
  client.registerTransport(spec, noop)
  connect('c1')
  await sleep(base * 7 + 100)
  assert.strictEqual(calls.length, 4)
  const gaps = [1, 2, 3].map(i => calls[i].at - calls[i - 1].at)
  const expected = [base, 2 * base, 4 * base]
  gaps.forEach((gap, i) => {
    assert.ok(gap >= expected[i] - 3 && gap < expected[i] + 40, `gap ${i}: ${gap} vs ${expected[i]}`)
  })
  await sleep(base * 8)
  assert.strictEqual(calls.length, 4)
}))

test('pause is capped at registerRetryMaxDelayMs', () => quietly(async () => {
  const { client, calls, connect } = setup({
    base: 10,
    max: 25,
    script: () => ({ err: noAnswerError() })
  })
  client.registerTransport(spec, noop)
  connect('c1')
  await sleep(10 + 20 + 25 + 25 + 25 + 30)
  assert.ok(calls.length >= 5, `calls: ${calls.length}`)
  const gaps = calls.slice(1).map((c, i) => c.at - calls[i].at)
  gaps.slice(2).forEach(gap => assert.ok(gap >= 22 && gap < 60, `gap ${gap}`))
  // stop the endless retries
  client.unregisterTransport({ id: [...client.handles.keys()][0] })
}))

test('400 is final: rejects, no retry', () => quietly(async () => {
  const { client, calls, connect } = setup({ script: () => ({ err: httpError(400) }) })
  const state = settled(client.registerTransport(spec, noop))
  connect('c1')
  await sleep(50)
  assert.strictEqual(calls.length, 1)
  assert.ok(state.error instanceof Error)
  assert.strictEqual(state.error.status, 400)
}))

test('500 is final: rejects, no retry', () => quietly(async () => {
  const { client, calls, connect } = setup({ script: () => ({ err: httpError(500) }) })
  const state = settled(client.registerTransport(spec, noop))
  connect('c1')
  await sleep(50)
  assert.strictEqual(calls.length, 1)
  assert.ok(state.error)
}))

test('unregister during the wait: no further register call', () => quietly(async () => {
  const { client, calls, connect } = setup({ base: 30, script: () => ({ err: noAnswerError() }) })
  client.registerTransport(spec, noop)
  connect('c1')
  await sleep(5)
  assert.strictEqual(calls.length, 1)
  const id = [...client.handles.keys()][0]
  client.unregisterTransport({ id })
  await sleep(80)
  assert.strictEqual(calls.length, 1)
}))

test('subscribe().close() during the wait: no further register call', () => quietly(async () => {
  const { client, calls, connect, deregisters } = setup({ base: 30, script: () => ({ err: noAnswerError() }) })
  const sub = client.subscribe(spec)
  connect('c1')
  await sleep(5)
  assert.strictEqual(calls.length, 1)
  sub.close()
  await sleep(80)
  assert.strictEqual(calls.length, 1)
  assert.strictEqual(client.handles.size, 0)
  assert.strictEqual(sub.error, null)
  assert.strictEqual(deregisters.length, 0)
}))

test('subscribe().close() while the register call is in flight: late transport is released', () => quietly(async () => {
  const { client, calls, connect, deregisters } = setup()
  const sub = client.subscribe(spec)
  connect('c1')
  assert.strictEqual(calls.length, 1)
  sub.close()
  calls[0].resolve('t1')
  await sleep(0)
  assert.deepStrictEqual(deregisters, [{ connectionId: 'c1', transportId: 't1' }])
  assert.strictEqual(client.byTransportId.size, 0)
}))

test('new connected during the wait: one registration with the new id, old retry dropped', () => quietly(async () => {
  const { client, calls, connect, es } = setup({
    base: 30,
    script: (call) => (call.body.connectionId === 'c1' ? { err: noAnswerError() } : { ok: 't2' })
  })
  client.registerTransport(spec, noop)
  connect('c1')
  await sleep(5)
  assert.strictEqual(calls.length, 1)
  // connection drops and comes back with a new id
  es().readyState = FakeEventSource.CONNECTING
  es().onerror()
  connect('c2')
  await sleep(100)
  assert.deepStrictEqual(calls.map(c => c.body.connectionId), ['c1', 'c2'])
  const record = [...client.handles.values()][0]
  assert.strictEqual(record.transportId, 't2')
}))

test('new connected without a drop in between also drops the waiting retry', () => quietly(async () => {
  const { client, calls, connect } = setup({
    base: 30,
    script: (call) => (call.body.connectionId === 'c1' ? { err: noAnswerError() } : { ok: 't2' })
  })
  client.registerTransport(spec, noop)
  connect('c1')
  await sleep(5)
  connect('c2')
  await sleep(100)
  assert.deepStrictEqual(calls.map(c => c.body.connectionId), ['c1', 'c2'])
}))

test('late answer of a superseded attempt is ignored', () => quietly(async () => {
  const { client, calls, connect, update, deregisters } = setup()
  const received = []
  client.registerTransport(spec, p => received.push(p.values[0].value))
  connect('c1')
  assert.strictEqual(calls.length, 1)
  connect('c2')
  assert.strictEqual(calls.length, 2)
  calls[1].resolve('t2')
  await sleep(0)
  calls[0].resolve('t1')
  await sleep(0)
  const record = [...client.handles.values()][0]
  assert.strictEqual(record.transportId, 't2')
  assert.ok(!client.byTransportId.has('t1'))
  // the old connection's transport is not deregistered on the new connection
  assert.strictEqual(deregisters.length, 0)
  update('t1', 1)
  update('t2', 2)
  assert.deepStrictEqual(received, [2])
}))

test('late failure of a superseded attempt neither rejects nor retries', () => quietly(async () => {
  const { client, calls, connect } = setup()
  const state = settled(client.registerTransport(spec, noop))
  connect('c1')
  connect('c2')
  calls[0].reject(httpError(400))
  await sleep(40)
  assert.strictEqual(state.done, false)
  assert.strictEqual(calls.length, 2)
}))

test('without the hook nothing is retried (old behaviour)', () => quietly(async () => {
  const { client, calls, connect } = setup({ hook: false, script: () => ({ err: noAnswerError() }) })
  const state = settled(client.registerTransport(spec, noop))
  connect('c1')
  await sleep(50)
  assert.strictEqual(calls.length, 1)
  assert.ok(state.error)
}))

test('subscribe: sub.error stays null across a temporary failure', () => quietly(async () => {
  const { client, calls, connect, update } = setup({
    script: (call, n) => (n === 1 ? { err: noAnswerError() } : { ok: 't1' })
  })
  const sub = client.subscribe(spec)
  connect('c1')
  await sleep(1)
  assert.strictEqual(sub.error, null)
  assert.strictEqual(sub.connected, false)
  await sleep(40)
  assert.strictEqual(calls.length, 2)
  assert.strictEqual(sub.error, null)
  update('t1', 42)
  await sleep(0)
  assert.strictEqual(sub.error, null)
  assert.strictEqual(sub.connected, true)
  assert.strictEqual(sub.values['1:p'], 42)
  sub.close()
}))

test('subscribe: final failure still sets sub.error', () => quietly(async () => {
  const { client, connect } = setup({ script: () => ({ err: httpError(400) }) })
  const sub = client.subscribe(spec)
  connect('c1')
  await sleep(5)
  assert.ok(sub.error instanceof Error)
  assert.strictEqual(sub.connected, false)
  sub.close()
  assert.strictEqual(client.handles.size, 0)
}))
