const assert = require('assert')
const v = require('../../src/utils/vacuumState.ts')

const NOW = new Date('2026-12-27T15:00:00Z').getTime()
const DEEBOT = 'info.unterrainer.server.overmindserver.vendors.ecovacs.DeebotVacuumAppliance'
const DREAME = 'info.unterrainer.server.overmindserver.vendors.dreame.DreameVacuumAppliance'

const vacuum = (state, more = {}) => Object.assign({
  id: 222,
  name: 'Saugroboter EG',
  type: 'ROBOT_VACUUM',
  classFqn: DEEBOT,
  tags: ',Erdgeschoss,',
  config: { commandTopic: 'overmind/vacuum/deebot/command', entranceRoom: 1 },
  lastTimeOnline: '2026-12-27T14:59:30',
  state: Object.assign({ connected: true, paused: false }, state)
}, more)
const upper = (state, more = {}) => vacuum(state, Object.assign({
  id: 221, name: 'Saugroboter OG', classFqn: DREAME, tags: ',1. Stock,', config: { commandTopic: 'overmind/vacuum/dreame/command' }
}, more))
const shown = (state, more) => v.shownState(vacuum(state, more), NOW)

test('vacuumState: the shown state follows activity', () => {
  assert.strictEqual(shown({ activity: 'docked' }), 'docked')
  assert.strictEqual(shown({ activity: 'active' }), 'active')
  assert.strictEqual(shown({ activity: 'stopped' }), 'stopped')
})

test('vacuumState: paused wins outside the station, also while the Deebot reads active', () => {
  assert.strictEqual(shown({ activity: 'active', paused: true }), 'paused')
  assert.strictEqual(shown({ activity: 'stopped', paused: true }), 'paused')
  assert.strictEqual(shown({ activity: 'docked', paused: true }), 'docked')
})

test('vacuumState: not reachable without activity, connection or a recent message', () => {
  assert.strictEqual(shown({}), 'gone')
  assert.strictEqual(shown({ activity: 'flying' }), 'gone')
  assert.strictEqual(shown({ activity: 'docked', connected: false }), 'gone')
  assert.strictEqual(shown({ activity: 'docked', connected: undefined }), 'gone')
  assert.strictEqual(shown({ activity: 'active' }, { lastTimeOnline: '2026-12-27T14:50:00' }), 'gone')
  assert.strictEqual(v.shownState(vacuum({ activity: 'active' }, { state: undefined }), NOW), 'gone')
  assert.strictEqual(v.shownState(null, NOW), 'gone')
})

test('vacuumState: the switch is on outside the station, unknown while not reachable', () => {
  assert.strictEqual(v.switchState('docked'), 'off')
  assert.strictEqual(v.switchState('active'), 'on')
  assert.strictEqual(v.switchState('paused'), 'on')
  assert.strictEqual(v.switchState('stopped'), 'on')
  assert.strictEqual(v.switchState('gone'), 'unknown')
})

test('vacuumState: off starts the floor, on sends home, unknown does nothing', () => {
  assert.strictEqual(v.switchCommand('docked'), 'clean')
  assert.strictEqual(v.switchCommand('active'), 'dock')
  assert.strictEqual(v.switchCommand('paused'), 'dock')
  assert.strictEqual(v.switchCommand('stopped'), 'dock')
  assert.strictEqual(v.switchCommand('gone'), null)
})

test('vacuumState: the entrance button comes from the config, usable in the station only', () => {
  assert.strictEqual(v.hasEntrance(vacuum({})), true)
  assert.strictEqual(v.hasEntrance(upper({})), false)
  assert.strictEqual(v.hasEntrance(vacuum({}, { config: '{"entranceRoom":1}' })), true)
  assert.strictEqual(v.hasEntrance(vacuum({}, { config: { entranceRoom: '1' } })), false)
  assert.strictEqual(v.hasEntrance(vacuum({}, { config: 'no json' })), false)
  assert.strictEqual(v.entranceEnabled('docked'), true)
  assert.strictEqual(v.entranceEnabled('active'), false)
  assert.strictEqual(v.entranceEnabled('gone'), false)
})

test('vacuumState: a vacuum without a command topic is read-only', () => {
  assert.strictEqual(v.takesCommands(vacuum({})), true)
  assert.strictEqual(v.takesCommands(vacuum({}, { config: { address: 'mqtt://x' } })), false)
  assert.strictEqual(v.takesCommands(vacuum({}, { config: undefined })), false)
})

test('vacuumState: "Pause" on its way, "Weiter" while paused or standing, disabled in the station', () => {
  assert.deepStrictEqual(v.pauseButton('active'), { command: 'pause', enabled: true })
  assert.deepStrictEqual(v.pauseButton('paused'), { command: 'resume', enabled: true })
  assert.deepStrictEqual(v.pauseButton('stopped'), { command: 'resume', enabled: true })
  assert.deepStrictEqual(v.pauseButton('docked'), { command: 'pause', enabled: false })
  assert.deepStrictEqual(v.pauseButton('gone'), { command: 'pause', enabled: false })
})

test('vacuumState: the floor comes from the tag, the ground floor is first', () => {
  assert.strictEqual(v.floorOf(vacuum({})), 'ground')
  assert.strictEqual(v.floorOf(upper({})), 'first')
  assert.strictEqual(v.floorOf(vacuum({}, { tags: ',Keller,' })), null)
  assert.strictEqual(v.floorOf(vacuum({}, { tags: null })), null)
  const other = vacuum({}, { id: 5, name: 'Saugroboter Garage', tags: '' })
  assert.deepStrictEqual(v.sortVacuums([other, upper({}), vacuum({})]).map(a => a.id), [222, 221, 5])
})

test('vacuumState: 30 s for a command, 4 min for a start of the Deebot and for the way home', () => {
  assert.strictEqual(v.waitMs(upper({}), 'clean'), 30000)
  assert.strictEqual(v.waitMs(vacuum({}), 'clean'), 240000)
  assert.strictEqual(v.waitMs(vacuum({}), 'cleanEntrance'), 240000)
  assert.strictEqual(v.waitMs(vacuum({}), 'pause'), 30000)
  assert.strictEqual(v.waitMs(vacuum({}), 'resume'), 30000)
  assert.strictEqual(v.waitMs(vacuum({}), 'dock'), 240000)
  assert.strictEqual(v.waitMs(upper({}), 'dock'), 240000)
})

test('vacuumState: only a slow start can be cancelled', () => {
  assert.strictEqual(v.pendingFor(vacuum({}), 'clean', NOW).cancellable, true)
  assert.strictEqual(v.pendingFor(vacuum({}), 'cleanEntrance', NOW).cancellable, true)
  assert.strictEqual(v.pendingFor(vacuum({}), 'dock', NOW).cancellable, false)
  assert.strictEqual(v.pendingFor(upper({}), 'clean', NOW).cancellable, false)
})

test('vacuumState: the wait ends when the state follows', () => {
  assert.strictEqual(v.followed('clean', 'active'), true)
  assert.strictEqual(v.followed('clean', 'docked'), false)
  assert.strictEqual(v.followed('cleanEntrance', 'active'), true)
  assert.strictEqual(v.followed('resume', 'active'), true)
  assert.strictEqual(v.followed('resume', 'paused'), false)
  assert.strictEqual(v.followed('pause', 'paused'), true)
  assert.strictEqual(v.followed('pause', 'active'), false)
  assert.strictEqual(v.followed('dock', 'docked'), true)
  assert.strictEqual(v.followed('dock', 'active'), false)
})

test('vacuumState: upper floor, still in its station 30 s after its start: no reaction', () => {
  const pending = v.pendingFor(upper({}), 'clean', NOW)
  assert.strictEqual(v.pendingResult(pending, 'docked', NOW + 29000), 'waiting')
  assert.strictEqual(v.pendingResult(pending, 'docked', NOW + 30000), 'timeout')
  assert.strictEqual(v.pendingResult(pending, 'active', NOW + 3000), 'followed')
})

test('vacuumState: ground floor, still in its station 2 min after its start: still waited for', () => {
  const pending = v.pendingFor(vacuum({}), 'clean', NOW)
  assert.strictEqual(v.pendingResult(pending, 'docked', NOW + 120000), 'waiting')
  assert.strictEqual(v.pendingResult(pending, 'active', NOW + 112000), 'followed')
  assert.strictEqual(v.pendingResult(pending, 'docked', NOW + 240000), 'timeout')
})

test('vacuumState: the tile reads fährt, steht, in Station or nothing', () => {
  assert.strictEqual(v.tileLine(['active', 'docked']), 'driving')
  assert.strictEqual(v.tileLine(['active', 'gone']), 'driving')
  assert.strictEqual(v.tileLine(['stopped', 'docked']), 'standing')
  assert.strictEqual(v.tileLine(['paused', 'docked']), 'standing')
  assert.strictEqual(v.tileLine(['docked', 'docked']), 'docked')
  assert.strictEqual(v.tileLine(['docked', 'gone']), '')
  assert.strictEqual(v.tileLine(['stopped', 'gone']), '')
  assert.strictEqual(v.tileLine([]), '')
})
