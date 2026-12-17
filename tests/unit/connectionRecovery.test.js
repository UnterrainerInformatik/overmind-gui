const assert = require('assert')
const { ConnectionRecovery, AUTO_RELOAD_KEY } = require('../../src/utils/connectionRecovery.ts')

function setup (opts = {}) {
  const log = { restarts: 0, healthChecks: 0, reloads: [], notices: [] }
  const store = {}
  let clock = opts.now != null ? opts.now : 1000000000
  if (opts.lastReload != null) {
    store[AUTO_RELOAD_KEY] = String(opts.lastReload)
  }
  const recovery = new ConnectionRecovery({
    restartClient: () => { log.restarts++ },
    checkHealth: async () => {
      log.healthChecks++
      if (opts.healthDelay) {
        await new Promise(resolve => setTimeout(resolve, opts.healthDelay))
      }
      return opts.healthy !== false
    },
    reload: (url) => { log.reloads.push(url) },
    now: () => clock,
    storage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = v }
    },
    notify: n => { log.notices.push(n) }
  })
  return { recovery, log, store, setNow: v => { clock = v } }
}

test('restart helps: note, no reload', async () => {
  const { recovery, log } = setup()
  await recovery.reportStall()
  assert.strictEqual(log.restarts, 1)
  assert.strictEqual(log.healthChecks, 1)
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['renewed'])
})

test('health fails: reload and remember the time', async () => {
  const { recovery, log, store } = setup({ healthy: false, now: 5000000 })
  await recovery.reportStall()
  assert.strictEqual(log.restarts, 1)
  assert.deepStrictEqual(log.reloads, [undefined])
  assert.strictEqual(store[AUTO_RELOAD_KEY], '5000000')
  assert.deepStrictEqual(log.notices, [])
})

test('second stall within 5 min after a reload: hint, no reload', async () => {
  const now = 10000000
  const { recovery, log } = setup({ healthy: false, now, lastReload: now - 2 * 60 * 1000 })
  await recovery.reportStall()
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['hint'])
  // a further stall does not show the hint twice
  await recovery.reportStall()
  assert.deepStrictEqual(log.notices, ['hint'])
  assert.deepStrictEqual(log.reloads, [])
})

test('last reload 20 min ago: reloads again', async () => {
  const now = 10000000
  const { recovery, log, store } = setup({ healthy: false, now, lastReload: now - 20 * 60 * 1000 })
  await recovery.reportStall()
  assert.deepStrictEqual(log.reloads, [undefined])
  assert.strictEqual(store[AUTO_RELOAD_KEY], String(now))
})

test('three stalls at once run one recovery', async () => {
  const { recovery, log } = setup({ healthDelay: 20 })
  await Promise.all([recovery.reportStall(), recovery.reportStall(), recovery.reportStall()])
  assert.strictEqual(log.restarts, 1)
  assert.strictEqual(log.healthChecks, 1)
  assert.deepStrictEqual(log.notices, ['renewed'])
})

test('a stall after the recovery finished runs it again', async () => {
  const { recovery, log } = setup()
  await recovery.reportStall()
  await recovery.reportStall()
  assert.strictEqual(log.restarts, 2)
})

test('chunk error skips step 1 and reloads at the target', () => {
  const { recovery, log } = setup()
  recovery.reportChunkError('/app/kiosklights')
  assert.strictEqual(log.restarts, 0)
  assert.strictEqual(log.healthChecks, 0)
  assert.deepStrictEqual(log.reloads, ['/app/kiosklights'])
})

test('chunk error within 5 min after a reload: hint', () => {
  const now = 10000000
  const { recovery, log } = setup({ now, lastReload: now - 60 * 1000 })
  recovery.reportChunkError('/app/kiosklights')
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['hint'])
})

test('success hides the hint, once', async () => {
  const now = 10000000
  const { recovery, log } = setup({ healthy: false, now, lastReload: now - 60 * 1000 })
  recovery.reportSuccess()
  assert.deepStrictEqual(log.notices, [])
  await recovery.reportStall()
  assert.strictEqual(recovery.isHintShown, true)
  recovery.reportSuccess()
  recovery.reportSuccess()
  assert.deepStrictEqual(log.notices, ['hint', 'hintCleared'])
  assert.strictEqual(recovery.isHintShown, false)
})

test('unconfigured recovery does nothing', async () => {
  const recovery = new ConnectionRecovery()
  await recovery.reportStall()
  recovery.reportChunkError('/x')
  recovery.reportSuccess()
})

test('restartClient throwing counts as not recovered', async () => {
  const { recovery, log } = setup()
  recovery.configure(Object.assign({}, recovery.deps, {
    restartClient: () => { throw new Error('boom') }
  }))
  await recovery.reportStall()
  assert.deepStrictEqual(log.reloads, [undefined])
})
