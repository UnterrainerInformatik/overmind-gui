const assert = require('assert')
const p = require('../../src/utils/vacuumProgram.ts')

const WEEK = { time: '09:00', days: 'MON,TUE,WED,THU,FRI' }
const WEEKEND = { time: '10:00', days: 'SAT,SUN' }
// Sunday 2026-12-27 18:40 in Vienna (UTC+1)
const NOW = Date.UTC(2026, 11, 27, 17, 40)
const at = (day, hour, minute = 0) => Date.UTC(2026, 11, day, hour - 1, minute)
const entry = (more = {}) => Object.assign({ applianceId: 222, enabled: true, slots: [WEEK, WEEKEND], suspended: false, nextStart: at(28, 9) }, more)
const many = n => Array.from({ length: n }, (_, i) => ({ time: (i + 6 < 10 ? '0' : '') + (i + 6) + ':00', days: i % 2 ? 'SAT,SUN' : 'MON,TUE,WED,THU,FRI' }))

test('vacuumProgram: an entry of the route is checked', () => {
  const e = p.normalizeEntry({ applianceId: '222', enabled: true, slots: [{ time: '09:00', days: 'fri, mon' }, { time: '25:00', days: 'MON' }, { time: '08:00', days: '' }], suspended: false, nextStart: 1798531200000 })
  assert.deepStrictEqual(e, { applianceId: 222, enabled: true, slots: [{ time: '09:00', days: 'MON,FRI' }], suspended: false, nextStart: 1798531200000 })
  assert.deepStrictEqual(p.normalizeEntry({ applianceId: 221 }), { applianceId: 221, enabled: false, slots: [], suspended: false, nextStart: null })
  assert.strictEqual(p.normalizeEntry(null), null)
  assert.strictEqual(p.normalizeEntry({ enabled: true }), null)
  assert.strictEqual(p.normalizeEntry({ applianceId: 222, nextStart: '2026-12-28' }).nextStart, null)
})

test('vacuumProgram: the list of the route by appliance id', () => {
  const all = p.normalizePrograms([entry(), { applianceId: 221, enabled: false, slots: [], suspended: false, nextStart: null }, 'x'])
  assert.deepStrictEqual(Object.keys(all), ['221', '222'])
  assert.strictEqual(all[222].slots.length, 2)
  assert.deepStrictEqual(Object.keys(p.normalizePrograms({ entries: [entry()] })), ['222'])
  assert.strictEqual(p.normalizePrograms({ reason: 'x' }), null)
  assert.strictEqual(p.normalizePrograms(null), null)
})

test('vacuumProgram: programEnabled is missing without times', () => {
  assert.strictEqual(p.stateValueOf(entry()), true)
  assert.strictEqual(p.stateValueOf(entry({ enabled: false })), false)
  assert.strictEqual(p.stateValueOf(entry({ slots: [] })), undefined)
})

test('vacuumProgram: times are sorted by clock time, the same time by its first day', () => {
  const sorted = p.sortSlots([WEEKEND, { time: '09:00', days: 'SAT' }, WEEK, { time: '06:30', days: 'SUN' }])
  assert.deepStrictEqual(sorted.map(s => s.time + ' ' + s.days), ['06:30 SUN', '09:00 MON,TUE,WED,THU,FRI', '09:00 SAT', '10:00 SAT,SUN'])
})

test('vacuumProgram: the page lists four times, or three and the number of the rest', () => {
  assert.deepStrictEqual(p.cardLines([WEEKEND, WEEK]), { shown: [WEEK, WEEKEND], more: 0 })
  assert.strictEqual(p.cardLines(many(4)).shown.length, 4)
  assert.strictEqual(p.cardLines(many(4)).more, 0)
  const five = p.cardLines(many(5))
  assert.strictEqual(five.shown.length, 3)
  assert.strictEqual(five.more, 2)
  const full = p.cardLines(many(14))
  assert.deepStrictEqual(full.shown.map(s => s.time), ['06:00', '07:00', '08:00'])
  assert.strictEqual(full.more, 11)
  assert.deepStrictEqual(p.cardLines([]), { shown: [], more: 0 })
})

test('vacuumProgram: the next start reads heute, morgen or the weekday, in the time of the house', () => {
  assert.deepStrictEqual(p.startWhen(at(28, 9), NOW), { day: 'tomorrow', time: '09:00' })
  assert.deepStrictEqual(p.startWhen(at(27, 20, 30), NOW), { day: 'today', time: '20:30' })
  assert.deepStrictEqual(p.startWhen(at(30, 9), NOW), { day: 'WED', time: '09:00' })
  // 23:30 in Vienna is the same day there, though the next one has begun nowhere yet in UTC
  assert.deepStrictEqual(p.startWhen(at(27, 23, 30), NOW), { day: 'today', time: '23:30' })
  // 00:10 in Vienna is tomorrow, while UTC still reads the 27th
  assert.deepStrictEqual(p.startWhen(at(28, 0, 10), NOW), { day: 'tomorrow', time: '00:10' })
  // a week ahead it is the weekday, not "heute"
  assert.deepStrictEqual(p.startWhen(Date.UTC(2027, 0, 3, 9), NOW), { day: 'SUN', time: '10:00' })
})

test('vacuumProgram: the line under the switch (design D3)', () => {
  assert.strictEqual(p.programLine(entry(), true, true), 'next')
  assert.strictEqual(p.programLine(entry({ suspended: true, nextStart: null }), true, true), 'vacation')
  assert.strictEqual(p.programLine(entry({ enabled: false, nextStart: null }), false, true), 'off')
  // off wins over vacation
  assert.strictEqual(p.programLine(entry({ enabled: false, suspended: true, nextStart: null }), false, true), 'off')
  assert.strictEqual(p.programLine(entry({ nextStart: null }), true, true), 'unplanned')
  assert.strictEqual(p.programLine(entry({ slots: [], enabled: false, nextStart: null }), null, true), 'none')
  // the state's switch is what counts; without it the entry's
  assert.strictEqual(p.programLine(entry(), false, true), 'off')
  assert.strictEqual(p.programLine(entry(), null, true), 'next')
  assert.strictEqual(p.programLine(null, true, true), 'unloaded')
  assert.strictEqual(p.programLine(null, null, false), 'loading')
})

test('vacuumProgram: a start that is over is read again', () => {
  assert.strictEqual(p.startPassed(entry(), NOW), false)
  assert.strictEqual(p.startPassed(entry({ nextStart: NOW }), NOW), true)
  assert.strictEqual(p.startPassed(entry({ nextStart: null }), NOW), false)
})

test('vacuumProgram: a new time is 09:00, Monday to Friday', () => {
  assert.deepStrictEqual(p.newSlot(), WEEK)
  assert.notStrictEqual(p.newSlot(), p.newSlot())
})

test('vacuumProgram: limits of the editor', () => {
  assert.strictEqual(p.canAdd(many(13)), true)
  assert.strictEqual(p.canAdd(many(14)), false)
  assert.strictEqual(p.canSave(WEEK), true)
  assert.strictEqual(p.canSave({ time: '09:00', days: '' }), false)
  assert.strictEqual(p.canSave({ time: '9:00', days: 'MON' }), false)
})

test('vacuumProgram: saving a time sends the whole list, sorted', () => {
  // the list is stored unsorted; index 0 of the sorted list is 09:00
  const body = p.saveBody([WEEKEND, WEEK], 0, { time: '08:30', days: WEEK.days })
  assert.deepStrictEqual(body, { slots: [{ time: '08:30', days: WEEK.days }, WEEKEND] })
  const later = p.saveBody([WEEK, WEEKEND], 0, { time: '11:15', days: 'FRI,MON' })
  assert.deepStrictEqual(later, { slots: [WEEKEND, { time: '11:15', days: 'MON,FRI' }] })
  const added = p.saveBody([WEEK, WEEKEND], null, { time: '09:30', days: 'WED' })
  assert.deepStrictEqual(added.slots.map(s => s.time), ['09:00', '09:30', '10:00'])
  assert.strictEqual('enabled' in added, false)
})

test('vacuumProgram: the first time switches the program on', () => {
  assert.deepStrictEqual(p.saveBody([], null, WEEK), { slots: [WEEK], enabled: true })
})

test('vacuumProgram: deleting sends the rest, the last one an empty list', () => {
  assert.deepStrictEqual(p.removeBody([WEEKEND, WEEK], 1), { slots: [WEEK] })
  assert.deepStrictEqual(p.removeBody([WEEK], 0), { slots: [] })
})

test('vacuumProgram: only a 400 or 404 says that nothing changed', () => {
  assert.strictEqual(p.outcomeKnown(400), true)
  assert.strictEqual(p.outcomeKnown(404), true)
  assert.strictEqual(p.outcomeKnown(503), false)
  assert.strictEqual(p.outcomeKnown(500), false)
  assert.strictEqual(p.outcomeKnown(undefined), false)
  assert.strictEqual(p.outcomeKnown(new Error('Network Error')), false)
})

test('vacuumProgram: the refusals a user can cause get their own sentence', () => {
  assert.strictEqual(p.refusalKey('slots must be a list of at most 14 times', 400), 'limit')
  assert.strictEqual(p.refusalKey('days must be a list of at least one of MON, TUE, WED, THU, FRI, SAT and SUN', 400), 'days')
  assert.strictEqual(p.refusalKey('time must be HH:mm', 400), 'time')
  assert.strictEqual(p.refusalKey('[999] is no robot vacuum', 404), 'noVacuum')
  assert.strictEqual(p.refusalKey(null, 404), 'noVacuum')
  assert.strictEqual(p.refusalKey('enabled must be true or false', 400), null)
  assert.strictEqual(p.refusalKey('the vacuum programs are busy', 503), null)
  assert.strictEqual(p.refusalKey(undefined), null)
})
