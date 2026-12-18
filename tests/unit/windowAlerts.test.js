const assert = require('assert')
const { contactState } = require('../../src/utils/contactState.ts')
const w = require('../../src/utils/windowAlerts.ts')

function contact (id, open, tilt, extra) {
  return Object.assign({ id, name: `Kontakt Fenster ${id}`, type: 'CONTACT_SENSOR', enabled: true, state: { closures: [{ open, tilt }] } }, extra)
}

test('contact state by open and absolute tilt', () => {
  const of = (open, tilt) => contactState(contact(1, open, tilt))
  assert.strictEqual(of(true, 0), 'open')
  assert.strictEqual(of(true, 1), 'open')
  assert.strictEqual(of(true, -1), 'open')
  assert.strictEqual(of(true, undefined), 'open')
  assert.strictEqual(of(true, 34), 'tilted')
  assert.strictEqual(of(true, -34), 'tilted')
  assert.strictEqual(of(false, 178), 'closed')
})

test('missing values give no state and no message, without an error', () => {
  for (const app of [undefined, null, {}, { state: null }, { state: {} }, { state: { closures: [] } }, contact(1, undefined, 5), contact(1, null, 5)]) {
    assert.strictEqual(contactState(app), null)
  }
  assert.deepStrictEqual(w.openContacts(undefined), [])
  assert.deepStrictEqual(w.openContacts([null, contact(1, undefined, 0), contact(2, true, 0, { state: null })]), [])
})

test('open contacts: open before tilted, without closed, disabled and the entrance door', () => {
  const list = w.openContacts([
    contact(1, true, 20), contact(2, false, 0), contact(3, true, 0), contact(4, true, 0, { enabled: false }),
    contact(w.ENTRANCE_DOOR_ID, true, -1), contact(5, true, 0, { type: 'HT' })
  ])
  assert.deepStrictEqual(list, [{ id: 3, name: 'Fenster 3', state: 'open' }, { id: 1, name: 'Fenster 1', state: 'tilted' }])
})

test('a confirmation covers the contact in its state until that ends', () => {
  const tilted = w.openContacts([contact(1, true, 20)])
  const confirmed = tilted.map(w.contactKey)
  assert.strictEqual(w.hasUnconfirmed([], tilted), true)
  assert.strictEqual(w.hasUnconfirmed(confirmed, tilted), false)
  assert.strictEqual(w.hasUnconfirmed(confirmed, w.openContacts([contact(1, true, 0)])), true)
  assert.strictEqual(w.hasUnconfirmed(confirmed, w.openContacts([contact(1, true, 20), contact(2, true, 0)])), true)
  assert.deepStrictEqual(w.stillConfirmed(confirmed, tilted), confirmed)
  assert.deepStrictEqual(w.stillConfirmed(confirmed, []), [])
})

test('only a change from false to true is a vibration', () => {
  assert.strictEqual(w.vibrationStarted(false, true), true)
  assert.strictEqual(w.vibrationStarted(undefined, true), false)
  assert.strictEqual(w.vibrationStarted(true, true), false)
  assert.strictEqual(w.vibrationStarted(true, false), false)
})

test('one vibration entry per contact, which keeps its place', () => {
  let list = w.addVibration([], { id: 1, name: 'a', time: 1 })
  list = w.addVibration(list, { id: 2, name: 'b', time: 2 })
  list = w.addVibration(list, { id: 1, name: 'a', time: 3 })
  assert.deepStrictEqual(list.map(v => [v.id, v.time]), [[1, 3], [2, 2]])
})
