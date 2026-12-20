const assert = require('assert')
const { matches, stateOf, passesStates, groupByType, tagsOf, NO_TYPE } = require('../../src/utils/applianceFilter.ts')

const NOW = Date.parse('2026-12-20T09:00:00Z')
const backend = (ms) => new Date(ms).toISOString().replace('Z', '')
const names = { RELAY: 'Relais', CONTACT_SENSOR: 'Kontakt-Sensor', SHUTTERS: 'Rollos' }
const typeName = (type) => names[type] || type

const relay = { id: 145, name: 'Licht Küche', type: 'RELAY', enabled: true, lastTimeOnline: backend(NOW - 30 * 1000), tags: ',Erdgeschoss,' }
const rollo = { id: 12, name: 'Wohnzimmer Süd', type: 'SHUTTERS', enabled: true, lastTimeOnline: backend(NOW - 10 * 1000), tags: ',Rollo,Erdgeschoss,Küche,' }
const contact = { id: 77, name: 'Fenster Bad', type: 'CONTACT_SENSOR', batteryDriven: 1, enabled: true, lastTimeOnline: backend(NOW - 3600 * 1000), state: { batteries: [{ batteryLevel: 0.15 }] } }
const old = { id: 5, name: 'Alt', type: 'RELAY', enabled: false, lastTimeOnline: backend(NOW - 3600 * 1000) }
const bare = { id: 9, name: 'Ohne', enabled: 1 }

test('tags', () => {
  assert.deepStrictEqual(tagsOf(rollo), ['Rollo', 'Erdgeschoss', 'Küche'])
  assert.deepStrictEqual(tagsOf(relay), ['Erdgeschoss'])
  assert.deepStrictEqual(tagsOf(bare), [])
})

test('search by name, case ignored', () => {
  assert.strictEqual(matches(relay, 'küche', typeName), true)
  assert.strictEqual(matches(contact, 'KÜCHE', typeName), false)
})

test('search by tag', () => {
  assert.strictEqual(matches(rollo, 'küche', typeName), true)
  assert.strictEqual(matches(rollo, 'rollo', typeName), true)
})

test('search by number', () => {
  assert.strictEqual(matches(relay, '145', typeName), true)
  assert.strictEqual(matches(rollo, '145', typeName), false)
})

test('search by translated type name', () => {
  assert.strictEqual(matches(relay, 'relais', typeName), true)
  assert.strictEqual(matches(contact, 'kontakt', typeName), true)
})

test('empty search matches all', () => {
  assert.strictEqual(matches(bare, '  ', typeName), true)
})

test('states', () => {
  assert.deepStrictEqual(stateOf(relay, NOW), { offline: false, batteryLow: false, disabled: false })
  assert.deepStrictEqual(stateOf(contact, NOW), { offline: false, batteryLow: true, disabled: false })
  assert.deepStrictEqual(stateOf(old, NOW), { offline: true, batteryLow: false, disabled: true })
  assert.deepStrictEqual(stateOf(bare, NOW), { offline: true, batteryLow: false, disabled: false })
})

test('battery at 20 % is not low', () => {
  assert.strictEqual(stateOf({ ...contact, state: { batteries: [{ batteryLevel: 0.2 }] } }, NOW).batteryLow, false)
})

test('filters combine', () => {
  assert.strictEqual(passesStates(stateOf(old, NOW), ['offline', 'disabled']), true)
  assert.strictEqual(passesStates(stateOf(old, NOW), ['offline', 'batteryLow']), false)
  assert.strictEqual(passesStates(stateOf(relay, NOW), []), true)
})

test('groups by type, sorted by name, without type last', () => {
  const groups = groupByType([old, bare, rollo, contact, relay], typeName)
  assert.deepStrictEqual(groups.map(g => g.type), ['CONTACT_SENSOR', 'RELAY', 'SHUTTERS', NO_TYPE])
  assert.deepStrictEqual(groups[1].apps.map(a => a.name), ['Alt', 'Licht Küche'])
})
