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

test('alarm priority beats a later error', () => {
  reset()
  bar.setMessage('flood', msg('error', bar.PRIORITY_ALARM))
  bar.setMessage('x', msg('error', bar.PRIORITY_HIGH))
  assert.strictEqual(bar.currentMessage().id, 'flood')
})

test('most recent wins at equal priority and severity', () => {
  reset()
  bar.setMessage('a', msg('info'))
  bar.setMessage('b', msg('info'))
  assert.strictEqual(bar.currentMessage().id, 'b')
  bar.setMessage('a', msg('info'))
  assert.strictEqual(bar.currentMessage().id, 'a')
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
