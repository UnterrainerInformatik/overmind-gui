const assert = require('assert')
const bar = require('../../src/utils/kioskInfoBar.ts')

function reset () {
  for (const id of Object.keys(bar.kioskInfoState.messages)) {
    bar.clearMessage(id)
  }
}

function msg (severity, priority = bar.PRIORITY_NORMAL) {
  return { severity, pulse: false, icon: 'info', text: severity, priority }
}

test('no message gives null', () => {
  reset()
  assert.strictEqual(bar.currentMessage(), null)
})

test('warning beats success at equal priority', () => {
  reset()
  bar.setMessage('a', msg('warning'))
  bar.setMessage('b', msg('success'))
  assert.strictEqual(bar.currentMessage().id, 'a')
})

test('severity decides before priority', () => {
  reset()
  bar.setMessage('a', msg('success', bar.PRIORITY_HIGH))
  bar.setMessage('b', msg('warning', bar.PRIORITY_NORMAL))
  assert.strictEqual(bar.currentMessage().id, 'b')
})

test('the water alarm beats an older error', () => {
  reset()
  bar.setMessage('x', msg('error', bar.PRIORITY_HIGH))
  bar.setMessage('flood', msg('error', bar.PRIORITY_ALARM))
  assert.strictEqual(bar.currentMessage().id, 'flood')
})

test('the oldest stays at equal severity and priority, also when updated', () => {
  reset()
  bar.setMessage('a', msg('warning'))
  bar.setMessage('b', msg('warning'))
  assert.strictEqual(bar.currentMessage().id, 'a')
  assert.strictEqual(bar.waitingCount(), 1)
  bar.setMessage('a', { ...msg('warning'), text: 'new' })
  assert.strictEqual(bar.currentMessage().text, 'new')
})

test('confirming calls the producer and shows the next one', () => {
  reset()
  let called = 0
  bar.setMessage('a', { ...msg('error'), onAcknowledge: () => { called++ } })
  bar.setMessage('b', msg('error'))
  bar.acknowledge('a')
  assert.strictEqual(called, 1)
  assert.strictEqual(bar.currentMessage().id, 'b')
  bar.acknowledge('b')
  bar.acknowledge('unknown')
  assert.strictEqual(bar.currentMessage().id, 'b')
  assert.strictEqual(bar.waitingCount(), 0)
})

test('withdrawing shows the next one', () => {
  reset()
  bar.setMessage('flood', msg('error', bar.PRIORITY_ALARM))
  bar.setMessage('s', msg('success'))
  bar.clearMessage('flood')
  assert.strictEqual(bar.currentMessage().id, 's')
  bar.clearMessage('s')
  bar.clearMessage('unknown')
  assert.strictEqual(bar.currentMessage(), null)
})

test('the intrusion alarm comes after the water alarm and before the open-window message', () => {
  reset()
  bar.setMessage('openWindows', msg('error', bar.PRIORITY_HIGH))
  bar.setMessage('intrusion', msg('error', bar.PRIORITY_INTRUSION))
  assert.strictEqual(bar.currentMessage().id, 'intrusion')
  assert.strictEqual(bar.waitingCount(), 1)
  bar.setMessage('flood', msg('error', bar.PRIORITY_ALARM))
  assert.strictEqual(bar.currentMessage().id, 'flood')
})
