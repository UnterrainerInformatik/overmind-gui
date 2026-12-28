// Scenarios of openspec/specs/sse-transport-client/spec.md: singleton, lazy
// connection, registration, dispatch, cache, reconnect. The retries are in
// sseRegisterRetry.test.js, the silent connection in sseSilence.test.js.
const assert = require('assert')
const path = require('path')
const Module = require('module')

class FakeEventSource {
  constructor (url) {
    this.url = url
    this.readyState = 0
    this.listeners = {}
    FakeEventSource.instances.push(this)
  }

  addEventListener (name, fn) {
    (this.listeners[name] = this.listeners[name] || []).push(fn)
  }

  removeEventListener (name, fn) {
    this.listeners[name] = (this.listeners[name] || []).filter(f => f !== fn)
  }

  close () {
    this.readyState = 2
  }

  emit (name, data = {}) {
    if (name === 'connected') {
      this.readyState = 1
    }
    (this.listeners[name] || []).forEach(fn => fn({ data: JSON.stringify(data) }))
  }

  /** The connection drops; `closed` means the browser gives up on it. */
  drop (closed) {
    this.readyState = closed ? 2 : 0
    this.onerror()
  }
}
FakeEventSource.CONNECTING = 0
FakeEventSource.OPEN = 1
FakeEventSource.CLOSED = 2

const { SseClient } = require('../../src/lib/sse-client/sseClient.ts')

const PATH = 'relays[0].power'
const spec = { minInterval: 1000, selection: { applianceIds: [42], paths: [PATH] } }
const noop = () => { /* no-op callback */ }
const tick = () => new Promise(resolve => setImmediate(resolve))
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const es = () => FakeEventSource.instances[FakeEventSource.instances.length - 1]
const values = (transportId, value, applianceId = 42) => ({
  transportId,
  ts: '2026-12-28T10:00:00',
  values: [{ applianceId, path: PATH, value }]
})

/** The runner shares one process: the fake is installed per test and removed again. */
async function withFakeEventSource (fn) {
  const real = global.EventSource
  const realNow = Date.now
  global.EventSource = FakeEventSource
  FakeEventSource.instances = []
  try {
    await fn()
  } finally {
    global.EventSource = real
    Date.now = realNow
  }
}

/** Register calls are answered with t1, t2, ...; with `manual` the test answers them. */
function setup (opts = {}) {
  const registers = []
  const deregisters = []
  const client = new SseClient({
    buildSseUrl: () => 'sse',
    buildRegisterUrl: () => 'register',
    buildDeregisterUrl: () => 'deregister',
    reconnectDelayMs: 20,
    httpPost: (url, body) => new Promise(resolve => {
      if (url === 'deregister') {
        deregisters.push(body)
        resolve({ data: {} })
        return
      }
      const transportId = 't' + (registers.length + 1)
      const answer = () => resolve({ data: { transportId } })
      registers.push({ body, answer })
      if (!opts.manual) {
        answer()
      }
    })
  })
  return { client, registers, deregisters }
}

const scenario = (name, fn) => test(name, () => withFakeEventSource(fn))

function track (promise) {
  const state = { done: false, value: undefined }
  promise.then(value => { state.done = true; state.value = value })
  return state
}

// --- lazy connection --------------------------------------------------------
scenario('no connection before the first register', async () => {
  const { client } = setup()
  client.reconnectNow()
  assert.strictEqual(FakeEventSource.instances.length, 0)
  assert.strictEqual(client.connected, false)
})

scenario('the first register opens the one connection, later ones share it', async () => {
  const { client } = setup()
  client.registerTransport(spec, noop)
  client.registerTransport(spec, noop)
  client.addEventListener('audio-state', noop)
  assert.strictEqual(FakeEventSource.instances.length, 1)
  assert.strictEqual(es().url, 'sse')
})

scenario('a named-event listener alone opens the connection', async () => {
  const { client, registers } = setup()
  const received = []
  client.addEventListener('audio-state', p => received.push(p))
  assert.strictEqual(FakeEventSource.instances.length, 1)
  es().emit('connected', { connectionId: 'c1' })
  es().emit('audio-state', { playing: true })
  assert.deepStrictEqual(received, [{ playing: true }])
  assert.strictEqual(registers.length, 0)
})

// --- register ---------------------------------------------------------------
scenario('register waits for the connected event, then sends its id and the spec', async () => {
  const { client, registers } = setup()
  client.registerTransport(spec, noop)
  await tick()
  assert.strictEqual(registers.length, 0)
  es().emit('connected', { connectionId: 'c1' })
  assert.deepStrictEqual(registers.map(r => r.body), [{ connectionId: 'c1', ...spec }])
})

scenario('register resolves only after the first update was delivered and cached', async () => {
  const { client } = setup()
  const received = []
  const state = track(client.registerTransport(spec, p => received.push(p)))
  es().emit('connected', { connectionId: 'c1' })
  await tick()
  assert.strictEqual(state.done, false)
  es().emit('transport-update', values('t1', 12.5))
  // the transportId is stripped from what the callback gets
  assert.deepStrictEqual(received, [{ ts: '2026-12-28T10:00:00', values: [{ applianceId: 42, path: PATH, value: 12.5 }] }])
  assert.strictEqual(client.getLatestPath(42, PATH), 12.5)
  await tick()
  assert.strictEqual(state.done, true)
  assert.ok(state.value.id)
})

scenario('an update that overtakes the register answer is kept and delivered once', async () => {
  const { client, registers } = setup({ manual: true })
  const received = []
  const state = track(client.registerTransport(spec, p => received.push(p.values[0].value)))
  es().emit('connected', { connectionId: 'c1' })
  es().emit('transport-update', values('t1', 1))
  await tick()
  assert.deepStrictEqual(received, [])
  assert.strictEqual(client.getLatestPath(42, PATH), null)
  assert.strictEqual(state.done, false)
  registers[0].answer()
  await tick()
  assert.deepStrictEqual(received, [1])
  assert.strictEqual(client.getLatestPath(42, PATH), 1)
  assert.strictEqual(state.done, true)
  es().emit('transport-update', values('t1', 2))
  assert.deepStrictEqual(received, [1, 2])
})

scenario('minValueDelta: sent as given, 0 included, left out when absent, kept on reconnect', async () => {
  const { client, registers } = setup()
  client.registerTransport({ ...spec, minValueDelta: 1.5 }, noop)
  client.registerTransport({ ...spec, minValueDelta: 0 }, noop)
  client.registerTransport(spec, noop)
  es().emit('connected', { connectionId: 'c1' })
  es().emit('connected', { connectionId: 'c2' })
  const sent = registers.map(r => ('minValueDelta' in r.body ? r.body.minValueDelta : 'absent'))
  assert.deepStrictEqual(sent, [1.5, 0, 'absent', 1.5, 0, 'absent'])
})

// --- dispatch and cache -----------------------------------------------------
scenario('an update reaches only the callback of its own transport', async () => {
  const { client } = setup()
  const a = []
  const b = []
  client.registerTransport(spec, p => a.push(p.values[0].value))
  client.registerTransport(spec, p => b.push(p.values[0].value))
  es().emit('connected', { connectionId: 'c1' })
  await tick()
  es().emit('transport-update', values('t2', 7))
  assert.deepStrictEqual(a, [])
  assert.deepStrictEqual(b, [7])
})

scenario('an aggregate reaches the callback but not the cache', async () => {
  const { client, registers } = setup()
  const received = []
  const aggregate = { op: 'sum', value: 847.3, sampleCount: 47, totalCount: 50 }
  const state = track(client.registerTransport({ ...spec, aggregate: { op: 'sum' } }, p => received.push(p)))
  es().emit('connected', { connectionId: 'c1' })
  await tick()
  assert.deepStrictEqual(registers[0].body.aggregate, { op: 'sum' })
  es().emit('transport-update', { transportId: 't1', ts: 'x', aggregate })
  assert.deepStrictEqual(received, [{ ts: 'x', aggregate }])
  assert.strictEqual(client.getLatestPath(42, PATH), null)
  await tick()
  assert.strictEqual(state.done, true)
})

scenario('getLatestPath: null for an unknown path, a cached false or 0 as it is', async () => {
  const { client } = setup()
  client.registerTransport(spec, noop)
  es().emit('connected', { connectionId: 'c1' })
  await tick()
  assert.strictEqual(client.getLatestPath(99, PATH), null)
  es().emit('transport-update', values('t1', 0))
  assert.strictEqual(client.getLatestPath(42, PATH), 0)
  es().emit('transport-update', values('t1', false))
  assert.strictEqual(client.getLatestPath(42, PATH), false)
})

// --- unregister and stray events ----------------------------------------------
scenario('unregister: deregistered on the server, a stray update calls nobody', async () => {
  const { client, deregisters } = setup()
  const received = []
  const promise = client.registerTransport(spec, p => received.push(p.values[0].value))
  es().emit('connected', { connectionId: 'c1' })
  await tick()
  es().emit('transport-update', values('t1', 1))
  client.unregisterTransport(await promise)
  assert.deepStrictEqual(deregisters, [{ connectionId: 'c1', transportId: 't1' }])
  es().emit('transport-update', values('t1', 2))
  assert.deepStrictEqual(received, [1])
  assert.strictEqual(client.getLatestPath(42, PATH), 1)
})

scenario('unregister with an unknown or missing handle does nothing', async () => {
  const { client, deregisters } = setup()
  client.unregisterTransport({ id: 'nobody' })
  client.unregisterTransport(null)
  client.unregisterTransport(undefined)
  assert.strictEqual(deregisters.length, 0)
})

scenario('an update for a transport nobody has calls nobody', async () => {
  const { client } = setup()
  const received = []
  client.registerTransport(spec, p => received.push(p))
  es().emit('connected', { connectionId: 'c1' })
  await tick()
  es().emit('transport-update', values('stranger', 5))
  assert.strictEqual(received.length, 0)
  assert.strictEqual(client.getLatestPath(42, PATH), null)
})

// --- reconnect ----------------------------------------------------------------
scenario('reconnect: every transport registered again, new ids used, cache kept', async () => {
  const { client, registers } = setup()
  const received = []
  client.registerTransport(spec, p => received.push(p.values[0].value))
  client.registerTransport({ ...spec, minInterval: 3000 }, noop)
  es().emit('connected', { connectionId: 'c1' })
  assert.strictEqual(client.connected, true)
  await tick()
  es().emit('transport-update', values('t1', 1))
  es().drop(false)
  assert.strictEqual(client.connected, false)
  assert.strictEqual(client.getLatestPath(42, PATH), 1)
  es().emit('connected', { connectionId: 'c2' })
  await tick()
  assert.strictEqual(client.connected, true)
  assert.deepStrictEqual(registers.map(r => [r.body.connectionId, r.body.minInterval]), [['c1', 1000], ['c1', 3000], ['c2', 1000], ['c2', 3000]])
  assert.strictEqual(client.getLatestPath(42, PATH), 1)
  es().emit('transport-update', values('t1', 2)) // the old id
  es().emit('transport-update', values('t3', 3))
  assert.deepStrictEqual(received, [1, 3])
})

scenario('a closed connection is reopened after the delay, also for a listener alone', async () => {
  const { client } = setup()
  const received = []
  client.addEventListener('audio-state', p => received.push(p.n))
  es().emit('connected', { connectionId: 'c1' })
  es().drop(true)
  assert.strictEqual(FakeEventSource.instances.length, 1)
  await sleep(50)
  assert.strictEqual(FakeEventSource.instances.length, 2)
  es().emit('connected', { connectionId: 'c2' })
  es().emit('audio-state', { n: 1 })
  assert.deepStrictEqual(received, [1])
})

scenario('reconnectNow: skips the delay, replaces a stale connection, leaves a healthy one', async () => {
  const { client } = setup()
  let now = 1000000
  Date.now = () => now
  client.registerTransport(spec, noop)
  es().emit('connected', { connectionId: 'c1' })
  client.reconnectNow()
  assert.strictEqual(FakeEventSource.instances.length, 1)
  now += 16000
  client.reconnectNow()
  assert.strictEqual(FakeEventSource.instances.length, 2)
  assert.strictEqual(FakeEventSource.instances[0].readyState, 2)
  es().drop(true)
  client.reconnectNow()
  assert.strictEqual(FakeEventSource.instances.length, 3)
  // the waiting reconnect was cancelled: no fourth connection
  await sleep(50)
  assert.strictEqual(FakeEventSource.instances.length, 3)
})

// --- the wrapper in src/utils -------------------------------------------------
/** Loads src/utils/sseClient.ts with the store, the REST client and Vue replaced. */
function loadWrapper (server, posts) {
  const src = path.join(__dirname, '../../src')
  const config = {
    servers: { uinf: server },
    endpoint: {
      sseAppliances: '/sse/appliances',
      sseTransportsRegister: '/sse/transports/register',
      sseTransportsDeregister: '/sse/transports/deregister'
    }
  }
  const stubs = {
    vue: { observable: o => o, set: (o, k, v) => { o[k] = v } },
    '@/store': { getters: { 'rest/config': config, 'keycloak/token': 'token' } },
    '@/utils/objectUtils': { singleton: { getDeepProperty: (key, o) => o[key] } },
    '@/utils/axiosUtils': {
      singleton: {
        rawPost: async (url, body, headers) => {
          posts.push({ url, headers })
          return { data: { transportId: 't1' } }
        }
      }
    }
  }
  const file = path.join(src, 'utils/sseClient.ts')
  const load = Module._load
  Module._load = function (request, ...rest) {
    if (stubs[request]) {
      return stubs[request]
    }
    return load.call(this, request.startsWith('@/') ? path.join(src, request.slice(2)) : request, ...rest)
  }
  delete require.cache[file]
  try {
    return require(file)
  } finally {
    Module._load = load
    delete require.cache[file]
  }
}

scenario('wrapper: one instance for everybody, no connection until it is used', async () => {
  const wrapper = loadWrapper({ protocol: 'http', address: 'localhost', port: '8080' }, [])
  const instance = wrapper.SseClient.getInstance()
  assert.strictEqual(wrapper.SseClient.getInstance(), instance)
  assert.strictEqual(wrapper.singleton, instance)
  assert.ok(instance instanceof SseClient)
  assert.strictEqual(FakeEventSource.instances.length, 0)
})

for (const [server, base] of [
  [{ protocol: 'http', address: 'localhost', port: '8080' }, 'http://localhost:8080'],
  [{ protocol: 'https', address: 'overmindserver.unterrainer.info', port: '443' }, 'https://overmindserver.unterrainer.info:443']
]) {
  scenario(`wrapper: addresses from the store config, ${base}`, async () => {
    const posts = []
    const client = loadWrapper(server, posts).SseClient.getInstance()
    const promise = client.registerTransport(spec, noop)
    assert.strictEqual(es().url, `${base}/sse/appliances`)
    es().emit('connected', { connectionId: 'c1' })
    await tick()
    es().emit('transport-update', values('t1', 1))
    client.unregisterTransport(await promise)
    assert.deepStrictEqual(posts.map(p => p.url), [`${base}/sse/transports/register`, `${base}/sse/transports/deregister`])
    assert.deepStrictEqual(posts[0].headers, { Authorization: 'Bearer token' })
  })
}
