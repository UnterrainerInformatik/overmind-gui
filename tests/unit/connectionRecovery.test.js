const assert = require('assert')
const { ConnectionRecovery, AUTO_RELOAD_KEY, RETURN_RELOAD_KEY } = require('../../src/utils/connectionRecovery.ts')

function setup (opts = {}) {
  const timers = []
  const log = { restarts: 0, healthChecks: 0, pageChecks: 0, reloads: [], notices: [] }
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
    checkPage: async () => { log.pageChecks++; return opts.pageLoads !== false },
    reload: (url) => { log.reloads.push(url) },
    now: () => clock,
    setTimer: (fn, ms) => { timers.push({ fn, at: clock + ms }) },
    storage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = v }
    },
    notify: n => { log.notices.push(n) }
  })
  if (!opts.withoutServer) {
    // the page has loaded its content
    recovery.reportSuccess()
  }
  // lets the clock run, firing each timer at its time
  const advance = async ms => {
    const end = clock + ms
    for (;;) {
      timers.sort((a, b) => a.at - b.at)
      if (timers.length === 0 || timers[0].at > end) {
        break
      }
      const t = timers.shift()
      clock = t.at
      await t.fn()
    }
    clock = end
  }
  return { recovery, log, store, opts, timers, advance, setNow: v => { clock = v } }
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

test('chunk error skips step 1 and reloads at the target', async () => {
  const { recovery, log } = setup()
  await recovery.reportChunkError('/app/kiosklights')
  assert.strictEqual(log.restarts, 0)
  assert.strictEqual(log.healthChecks, 0)
  assert.deepStrictEqual(log.reloads, ['/app/kiosklights'])
})

test('chunk error within 5 min after a reload: hint', async () => {
  const now = 10000000
  const { recovery, log } = setup({ now, lastReload: now - 60 * 1000 })
  await recovery.reportChunkError('/app/kiosklights')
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
  await recovery.reportChunkError('/x')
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

const T = 10000000
const inOutage = (opts = {}) => setup({ withoutServer: true, healthy: false, now: T, lastReload: T - 2000, ...opts })

test('started without the server: hint, then one reload when it is back', async () => {
  const { recovery, log, store, opts, advance } = inOutage()
  await recovery.reportStall()
  assert.deepStrictEqual(log.notices, ['hint'])
  await advance(20000)
  assert.deepStrictEqual(log.reloads, [])
  opts.healthy = true
  await advance(5000)
  assert.deepStrictEqual(log.reloads, [undefined])
  assert.strictEqual(store[RETURN_RELOAD_KEY], String(T + 25000))
  await advance(60000)
  assert.strictEqual(log.reloads.length, 1)
})

test('a success before the next check does not cancel the reload', async () => {
  const { recovery, log, opts, advance } = inOutage()
  await recovery.reportStall()
  opts.healthy = true
  recovery.reportSuccess()
  await advance(5000)
  assert.strictEqual(log.reloads.length, 1)
})

test('several stalls in the outage: one watch, one check every 5 s', async () => {
  const { recovery, log, timers, advance } = inOutage()
  await recovery.reportStall()
  await recovery.reportStall()
  await recovery.reportStall()
  assert.strictEqual(timers.length, 1)
  const before = log.healthChecks
  await advance(20000)
  assert.strictEqual(log.healthChecks - before, 4)
})

test('a stall whose check succeeds while watching reloads too', async () => {
  const { recovery, log, opts, store } = inOutage()
  store[RETURN_RELOAD_KEY] = String(T - 2 * 60 * 1000)
  await recovery.reportStall()
  opts.healthy = true
  await recovery.reportStall()
  assert.strictEqual(log.reloads.length, 1)
  assert.deepStrictEqual(log.notices, ['hint'])
})

test('server back during the first check: reload, no note', async () => {
  const { recovery, log } = inOutage({ healthy: true })
  await recovery.reportStall()
  assert.deepStrictEqual(log.reloads, [undefined])
  assert.deepStrictEqual(log.notices, [])
})

test('one call always fails: second time only the note', async () => {
  const { recovery, log, store, advance } = inOutage({ healthy: true })
  store[RETURN_RELOAD_KEY] = String(T - 60 * 1000)
  await recovery.reportStall()
  await advance(60000)
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['renewed'])
})

test('server away again: the next reload waits for the 60 s', async () => {
  const { recovery, log, store, opts, advance } = inOutage()
  store[RETURN_RELOAD_KEY] = String(T - 20000)
  await recovery.reportStall()
  await advance(5000)
  opts.healthy = true
  await advance(34999)
  assert.deepStrictEqual(log.reloads, [])
  await advance(1)
  assert.strictEqual(log.reloads.length, 1)
})

test('page had its content: no reload on the return', async () => {
  const { recovery, log, opts, timers, advance } = inOutage({ withoutServer: false })
  await recovery.reportStall()
  assert.deepStrictEqual(log.notices, ['hint'])
  assert.strictEqual(timers.length, 0)
  opts.healthy = true
  recovery.reportSuccess()
  await advance(60000)
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['hint', 'hintCleared'])
})

test('storage blocked: still reloads on the return', async () => {
  const { recovery, log, opts, advance } = inOutage()
  await recovery.reportStall()
  recovery.configure(Object.assign({}, recovery.deps, {
    storage: { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
  }))
  opts.healthy = true
  await advance(5000)
  assert.strictEqual(log.reloads.length, 1)
})

test('page server away: no reload into the error page, but the hint and a reload once it is back', async () => {
  const { recovery, log, opts, advance, store } = setup({ healthy: false, pageLoads: false })
  await recovery.reportStall()
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['hint'])
  assert.strictEqual(store[AUTO_RELOAD_KEY], undefined)
  await advance(60 * 60 * 1000)
  assert.deepStrictEqual(log.reloads, [])
  // the overmind server first, the GUI after it
  opts.healthy = true
  await advance(20000)
  assert.deepStrictEqual(log.reloads, [])
  opts.pageLoads = true
  await advance(5000)
  assert.deepStrictEqual(log.reloads, [undefined])
})

test('page server away, then a call succeeds: a page with its content does not reload', async () => {
  const { recovery, log, opts, advance } = setup({ healthy: false, pageLoads: false })
  await recovery.reportStall()
  opts.healthy = true
  opts.pageLoads = true
  recovery.reportSuccess()
  await advance(60000)
  assert.deepStrictEqual(log.reloads, [])
  assert.deepStrictEqual(log.notices, ['hint', 'hintCleared'])
})

test('started without the server: the return reload waits for the page too', async () => {
  const { recovery, log, opts, advance } = setup({ withoutServer: true, healthy: false, pageLoads: false })
  await recovery.reportStall()
  opts.healthy = true
  await advance(30000)
  assert.deepStrictEqual(log.reloads, [])
  opts.pageLoads = true
  await advance(5000)
  assert.strictEqual(log.reloads.length, 1)
})

test('page file missing while the page server is away: reloads at the target later', async () => {
  const { recovery, log, opts, advance } = setup({ healthy: false, pageLoads: false })
  await recovery.reportChunkError('/app/kiosklights')
  recovery.reportSuccess()
  await advance(10000)
  assert.deepStrictEqual(log.reloads, [])
  opts.pageLoads = true
  await advance(5000)
  assert.deepStrictEqual(log.reloads, ['/app/kiosklights'])
})

test('reload button: at once, or when the page server is back', async () => {
  const up = setup()
  await up.recovery.reloadByHand()
  assert.strictEqual(up.log.reloads.length, 1)
  const { recovery, log, opts, advance } = setup({ healthy: false, pageLoads: false })
  await recovery.reloadByHand()
  assert.deepStrictEqual(log.reloads, [])
  opts.pageLoads = true
  await advance(5000)
  assert.strictEqual(log.reloads.length, 1)
})
