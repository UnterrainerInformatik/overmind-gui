const assert = require('assert')

// The runner shares one process, so the fakes are installed per test and the
// real globals put back.
class FakeEventSource {
  constructor () {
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
}
FakeEventSource.CONNECTING = 0
FakeEventSource.OPEN = 1
FakeEventSource.CLOSED = 2

const { SseClient } = require('../../src/lib/sse-client/sseClient.ts')

const spec = { minInterval: 1000, selection: { applianceIds: [1], paths: ['p'] } }
const flush = () => new Promise(resolve => setImmediate(resolve))

async function withFakes (fn) {
  const real = { es: global.EventSource, set: global.setInterval, clear: global.clearInterval, now: Date.now, warn: console.warn }
  let now = 1000000
  let nextId = 1
  const timers = new Map()
  const warnings = []
  FakeEventSource.instances = []
  global.EventSource = FakeEventSource
  global.setInterval = (cb, ms) => {
    timers.set(nextId, { cb, ms, due: now + ms })
    return nextId++
  }
  global.clearInterval = id => timers.delete(id)
  Date.now = () => now
  console.warn = (...args) => warnings.push(args.join(' '))
  const clock = {
    /** Runs every tick on time. */
    advance (ms) {
      const end = now + ms
      for (;;) {
        const next = [...timers.values()].filter(t => t.due <= end).sort((a, b) => a.due - b.due)[0]
        if (!next) {
          break
        }
        now = next.due
        next.due += next.ms
        next.cb()
      }
      now = end
    },
    /** Time passes without any timer; then each due one fires once, late. */
    sleep (ms) {
      now += ms
      for (const t of [...timers.values()]) {
        t.due = now + t.ms
        t.cb()
      }
    }
  }
  const registered = []
  const client = new SseClient({
    buildSseUrl: () => 'sse',
    buildRegisterUrl: () => 'register',
    buildDeregisterUrl: () => 'deregister',
    httpPost: async (url, body) => {
      registered.push(body.connectionId)
      return { data: { transportId: 't' + registered.length } }
    }
  })
  try {
    await fn({ client, clock, registered, warnings, timers, all: FakeEventSource.instances, es: () => FakeEventSource.instances[FakeEventSource.instances.length - 1] })
  } finally {
    global.EventSource = real.es
    global.setInterval = real.set
    global.clearInterval = real.clear
    Date.now = real.now
    console.warn = real.warn
  }
}

test('silence of 45 s: disconnected, new connection, every transport registered again', () => withFakes(async ({ client, clock, registered, warnings, all, es }) => {
  client.registerTransport(spec, () => { /* unused */ })
  client.registerTransport(spec, () => { /* unused */ })
  es().emit('connected', { connectionId: 'c1' })
  es().emit('keepalive')
  await flush()
  clock.advance(44000)
  assert.strictEqual(client.connected, true)
  assert.strictEqual(all.length, 1)
  clock.advance(1000)
  assert.strictEqual(client.connected, false)
  assert.strictEqual(all.length, 2)
  // the silent one is closed, no second connection stays open
  assert.strictEqual(all[0].readyState, 2)
  assert.strictEqual(warnings.length, 1)
  assert.ok(warnings[0].includes('45 s'), warnings[0])
  es().emit('connected', { connectionId: 'c2' })
  await flush()
  assert.strictEqual(client.connected, true)
  assert.deepStrictEqual(registered, ['c1', 'c1', 'c2', 'c2'])
}))

test('any event resets the time: keepalive, transport update, named event', () => withFakes(async ({ client, clock, all, es }) => {
  client.registerTransport(spec, () => { /* unused */ })
  client.addEventListener('audio-state', () => { /* unused */ })
  es().emit('connected', { connectionId: 'c1' })
  es().emit('keepalive')
  for (const name of ['keepalive', 'transport-update', 'audio-state', 'keepalive']) {
    clock.advance(40000)
    es().emit(name)
  }
  es().onmessage({ data: 'x' })
  clock.advance(40000)
  assert.strictEqual(all.length, 1)
  assert.strictEqual(client.connected, true)
}))

test('no check without a first keepalive, also after a reconnect to an older server', () => withFakes(async ({ client, clock, all, timers, es }) => {
  client.registerTransport(spec, () => { /* unused */ })
  es().emit('connected', { connectionId: 'c1' })
  clock.advance(3600000)
  assert.strictEqual(all.length, 1)
  es().emit('keepalive')
  clock.advance(45000)
  assert.strictEqual(all.length, 2)
  es().emit('connected', { connectionId: 'c2' })
  clock.advance(3600000)
  assert.strictEqual(all.length, 2)
  assert.strictEqual(timers.size, 0)
}))

test('late timer after an hour of sleep reconnects once', () => withFakes(async ({ client, clock, warnings, all, es }) => {
  client.registerTransport(spec, () => { /* unused */ })
  es().emit('connected', { connectionId: 'c1' })
  es().emit('keepalive')
  clock.sleep(3600000)
  assert.strictEqual(all.length, 2)
  assert.strictEqual(all.filter(e => e.readyState !== 2).length, 1)
  assert.strictEqual(warnings.length, 1)
}))

test('a dropped connection is left to the browser: the check stops with onerror', () => withFakes(async ({ client, clock, all, timers, es }) => {
  client.registerTransport(spec, () => { /* unused */ })
  es().emit('connected', { connectionId: 'c1' })
  es().emit('keepalive')
  es().readyState = 0
  es().onerror()
  assert.strictEqual(client.connected, false)
  assert.strictEqual(timers.size, 0)
  clock.advance(120000)
  assert.strictEqual(all.length, 1)
}))
