const assert = require('assert')
const a = require('../../src/utils/intrusionAlarm.ts')

function raw (revision, entries, extra) {
  return Object.assign({ armed: true, awaySince: '2026-12-18T13:00:00', armedSince: '2026-12-18T13:05:00', active: entries.length > 0, revision, entries }, extra)
}
function entry (applianceId, kind, time, name) {
  return { applianceId, kind, name: name || `Gerät ${applianceId}`, time }
}

test('a valid state is taken over with UTC times', () => {
  const s = a.normalizeAlarmState(raw(3, [entry(118, 'motion', '2026-12-18T13:32:10'), entry(116, 'light', '2026-12-18T13:33:00.5')]))
  assert.strictEqual(s.revision, 3)
  assert.strictEqual(s.armed, true)
  assert.strictEqual(s.active, true)
  assert.deepStrictEqual(s.entries.map(e => e.applianceId), [118, 116])
  assert.strictEqual(s.entries[0].kind, 'motion')
  assert.strictEqual(s.entries[0].name, 'Gerät 118')
  assert.strictEqual(s.entries[0].time, Date.UTC(2026, 11, 18, 13, 32, 10))
  assert.strictEqual(s.entries[1].time, Date.UTC(2026, 11, 18, 13, 33, 0, 500))
})

test('an empty list is not active', () => {
  const s = a.normalizeAlarmState(raw(0, [], { armed: false, active: true }))
  assert.strictEqual(s.active, false)
  assert.strictEqual(s.armed, false)
  assert.deepStrictEqual(s.entries, [])
})

test('garbage is no state', () => {
  assert.strictEqual(a.normalizeAlarmState(null), null)
  assert.strictEqual(a.normalizeAlarmState(undefined), null)
  assert.strictEqual(a.normalizeAlarmState('x'), null)
  assert.strictEqual(a.normalizeAlarmState([]), null)
  assert.strictEqual(a.normalizeAlarmState({ entries: [] }), null)
  assert.strictEqual(a.normalizeAlarmState({ revision: '3', entries: [] }), null)
  assert.strictEqual(a.normalizeAlarmState({ revision: 3, entries: null }), null)
})

test('invalid entries are dropped, active follows the rest', () => {
  const s = a.normalizeAlarmState(raw(5, [
    null,
    'x',
    { kind: 'motion', name: 'x', time: '2026-12-18T13:32:10' },
    entry('118', 'motion', '2026-12-18T13:32:10'),
    entry(118, 'motion', 'gestern'),
    entry(118, 'motion', null),
    entry(119, 'open', '2026-12-18T13:40:00')
  ], { active: true }))
  assert.deepStrictEqual(s.entries.map(e => e.applianceId), [119])
  assert.strictEqual(s.active, true)
  const none = a.normalizeAlarmState(raw(6, [entry(118, 'motion', 'nie')], { active: true }))
  assert.strictEqual(none.active, false)
})

test('an unknown kind is kept', () => {
  const s = a.normalizeAlarmState(raw(1, [entry(200, 'glassbreak', '2026-12-18T13:32:10')]))
  assert.strictEqual(s.entries.length, 1)
  assert.strictEqual(s.entries[0].kind, 'glassbreak')
  assert.strictEqual(a.KNOWN_KINDS.includes('glassbreak'), false)
})

test('a time with an offset is read as is', () => {
  assert.strictEqual(a.parseServerTime('2026-12-18T14:32:10+01:00'), Date.UTC(2026, 11, 18, 13, 32, 10))
  assert.strictEqual(a.parseServerTime('2026-12-18T13:32:10Z'), Date.UTC(2026, 11, 18, 13, 32, 10))
  assert.strictEqual(a.parseServerTime('2026-12-18T13:32:10'), Date.UTC(2026, 11, 18, 13, 32, 10))
  assert.strictEqual(a.parseServerTime(''), null)
  assert.strictEqual(a.parseServerTime(12), null)
})

test('the arm delay is taken in milliseconds, nonsense is no delay', () => {
  const delay = d => a.normalizeAlarmState(raw(1, [], d === undefined ? {} : { armDelaySeconds: d })).armDelayMs
  assert.strictEqual(delay(300), 300000)
  assert.strictEqual(delay(60), 60000)
  assert.strictEqual(delay(undefined), null)
  assert.strictEqual(delay(null), null)
  assert.strictEqual(delay(0), null)
  assert.strictEqual(delay(-5), null)
  assert.strictEqual(delay('300'), null)
  assert.strictEqual(delay(NaN), null)
  assert.strictEqual(delay(Infinity), null)
})

test('the entry delay is read as a UTC time, nonsense is no delay', () => {
  const state = u => a.normalizeAlarmState(raw(1, [], u === undefined ? {} : { entryDelayUntil: u }))
  assert.strictEqual(state('2026-12-18T14:01:00').entryDelayUntil, Date.UTC(2026, 11, 18, 14, 1, 0))
  for (const nothing of [undefined, null, '', 'gleich', 60, true]) {
    assert.strictEqual(state(nothing).entryDelayUntil, null)
    assert.strictEqual(a.entryDelayRuns(state(nothing)), false)
  }
  assert.strictEqual(a.entryDelayRuns(null), false)
})

test('the entry delay runs until the server ends it, not until its time has passed', () => {
  assert.strictEqual(a.entryDelayRuns(a.normalizeAlarmState(raw(1, [], { entryDelayUntil: '2000-01-01T00:00:00' }))), true)
  assert.strictEqual(a.entryDelayRuns(a.normalizeAlarmState(raw(1, [], { entryDelayUntil: '2100-01-01T00:00:00' }))), true)
})

test('acceptState never goes back in revision', () => {
  const s = r => a.normalizeAlarmState(raw(r, []))
  assert.strictEqual(a.acceptState(s(3), s(4), false), true, 'newer')
  assert.strictEqual(a.acceptState(s(3), s(3), false), true, 'equal')
  assert.strictEqual(a.acceptState(s(3), s(2), false), false, 'older')
  assert.strictEqual(a.acceptState(s(3), s(0), true), true, 'older after reconnect')
  assert.strictEqual(a.acceptState(null, s(0), false), true, 'first state')
  assert.strictEqual(a.acceptState(s(3), null, false), false, 'no state')
  assert.strictEqual(a.acceptState(null, null, true), false, 'no state at all')
})

test('modes, PIN and pause are taken over', () => {
  const s = a.normalizeAlarmState(raw(1, [], {
    away: true, vacation: true, pinRequired: true, pinLocked: true, pinAttemptsLeft: 0, vacationPaused: true, vacationPausedSince: '2026-12-18T14:05:00'
  }))
  assert.strictEqual(s.away, true)
  assert.strictEqual(s.vacation, true)
  assert.strictEqual(s.awaySince, Date.UTC(2026, 11, 18, 13, 0, 0))
  assert.strictEqual(s.pinRequired, true)
  assert.strictEqual(s.pinLocked, true)
  assert.strictEqual(s.pinAttemptsLeft, 0)
  assert.strictEqual(s.vacationPaused, true)
  assert.strictEqual(s.vacationPausedSince, Date.UTC(2026, 11, 18, 14, 5, 0))
})

test('a state without the new fields: nobody away, no PIN, no pause', () => {
  const s = a.normalizeAlarmState({ armed: false, revision: 1, entries: [] })
  assert.deepStrictEqual(
    [s.away, s.vacation, s.awaySince, s.pinRequired, s.pinLocked, s.pinAttemptsLeft, s.vacationPaused, s.vacationPausedSince],
    [false, false, null, false, false, 3, false, null])
  const odd = a.normalizeAlarmState(raw(1, [], { away: 1, pinRequired: 'true', pinAttemptsLeft: '2', awaySince: 5 }))
  assert.deepStrictEqual([odd.away, odd.pinRequired, odd.pinAttemptsLeft, odd.awaySince], [false, false, 3, null])
})

test('the time since when names the weekday only when it was not today', () => {
  const since = new Date(2026, 11, 28, 14, 5).getTime()
  assert.strictEqual(a.sinceText(since, new Date(2026, 11, 28, 23, 0).getTime(), 'en-GB'), '14:05')
  assert.strictEqual(a.sinceText(since, new Date(2026, 11, 29, 0, 1).getTime(), 'en-GB'), 'Mon 14:05')
})
