const assert = require('assert')
const w = require('../../src/utils/wakeAlarm.ts')

const BED = 11
const alarm = (id, time, more = {}) => Object.assign({
  id, audioRoomId: BED, time, days: 'MON,TUE,WED,THU,FRI', theme: 'ocean-breeze', volume: 30, lightLeadMinutes: 2, enabled: true, muted: false, nextRingAt: null
}, more)
const state = (alarms, more = {}) => w.normalizeState(Object.assign({
  suspended: false, rooms: [{ audioRoomId: BED, name: 'Schlafzimmer' }], alarms, running: []
}, more))
const at = text => new Date(text).getTime()

test('wakeAlarm: a state that is none gives null, a valid one is cleaned', () => {
  assert.strictEqual(w.normalizeState(null), null)
  assert.strictEqual(w.normalizeState({ rooms: [] }), null)
  const s = state([alarm(1, '05:50', { volume: null, lightLeadMinutes: 99, days: 'fri, mon' }), { id: 2, audioRoomId: BED, time: '25:00' }])
  assert.strictEqual(s.alarms.length, 1)
  assert.strictEqual(s.alarms[0].volume, 30)
  assert.strictEqual(s.alarms[0].lightLeadMinutes, 45)
  assert.strictEqual(s.alarms[0].days, 'MON,FRI')
})

test('wakeAlarm: server times are UTC with or without the mark', () => {
  assert.strictEqual(w.parseUtc('2026-12-28T04:50:00Z'), at('2026-12-28T04:50:00Z'))
  assert.strictEqual(w.parseUtc('2026-12-28T04:50:00'), at('2026-12-28T04:50:00Z'))
  assert.strictEqual(w.parseUtc(''), null)
  assert.strictEqual(w.parseUtc('soon'), null)
})

test('wakeAlarm: bedroom at night, 22:38 until 05:50 is 7 h 12 min', () => {
  // 22:38 in Vienna in winter is 21:38 UTC
  const left = w.timeLeft('2026-12-28T04:50:00Z', at('2026-12-27T21:38:00Z'))
  assert.deepStrictEqual(left, { days: 0, hours: 7, minutes: 12 })
  assert.strictEqual(w.timeLeftKey(left), 'hours')
})

test('wakeAlarm: minutes are rounded up, never 0 before it rings', () => {
  assert.deepStrictEqual(w.timeLeft('2026-12-28T04:50:00Z', at('2026-12-28T04:49:30Z')), { days: 0, hours: 0, minutes: 1 })
  assert.deepStrictEqual(w.timeLeft('2026-12-28T04:50:00Z', at('2026-12-28T04:48:01Z')), { days: 0, hours: 0, minutes: 2 })
  assert.strictEqual(w.timeLeft('2026-12-28T04:50:00Z', at('2026-12-28T04:50:00Z')), null)
  assert.strictEqual(w.timeLeft(null, 0), null)
  assert.strictEqual(w.timeLeftKey({ days: 0, hours: 0, minutes: 5 }), 'minutes')
  assert.strictEqual(w.timeLeftKey({ days: 0, hours: 15, minutes: 0 }), 'hoursOnly')
  assert.strictEqual(w.timeLeftKey({ days: 3, hours: 0, minutes: 0 }), 'daysOnly')
})

test('wakeAlarm: more than a day away counts days', () => {
  const left = w.timeLeft('2026-12-30T04:50:00Z', at('2026-12-27T21:38:00Z'))
  assert.deepStrictEqual(left, { days: 2, hours: 7, minutes: 12 })
  assert.strictEqual(w.timeLeftKey(left), 'days')
})

test('wakeAlarm: across the change to summer time the night is an hour shorter', () => {
  // 2027-03-28 02:00 -> 03:00 in Vienna. 22:00 on the 27th is 21:00 UTC, 05:50 on the 28th is 03:50 UTC.
  assert.deepStrictEqual(w.timeLeft('2027-03-28T03:50:00Z', at('2027-03-27T21:00:00Z')), { days: 0, hours: 6, minutes: 50 })
  assert.strictEqual(w.weekdayOf('2027-03-28T03:50:00Z'), 'SUN')
})

test('wakeAlarm: across the change to winter time the night is an hour longer', () => {
  // 2027-10-31 03:00 -> 02:00 in Vienna. 22:00 on the 30th is 20:00 UTC, 05:50 on the 31st is 04:50 UTC.
  assert.deepStrictEqual(w.timeLeft('2027-10-31T04:50:00Z', at('2027-10-30T20:00:00Z')), { days: 0, hours: 8, minutes: 50 })
  assert.strictEqual(w.weekdayOf('2027-10-31T04:50:00Z'), 'SUN')
})

test('wakeAlarm: the weekday is the house\'s, not UTC\'s', () => {
  // 00:30 on Monday in Vienna is still Sunday in UTC
  assert.strictEqual(w.weekdayOf('2026-12-27T23:30:00Z'), 'MON')
  assert.strictEqual(w.weekdayOf(null), null)
})

test('wakeAlarm: a room shows its next ring and counts the others', () => {
  const s = state([
    alarm(1, '07:30', { nextRingAt: '2026-12-28T06:30:00Z' }),
    alarm(2, '05:50', { nextRingAt: '2026-12-28T04:50:00Z', muted: true }),
    alarm(3, '09:00', { nextRingAt: '2026-12-29T08:00:00Z' }),
    alarm(4, '04:00', { enabled: false })
  ])
  assert.deepStrictEqual(w.roomMark(s, BED), { kind: 'next', time: '05:50', muted: true, more: 2, ringAt: '2026-12-28T04:50:00Z' })
  assert.deepStrictEqual(w.alarmsOf(s, BED).map(a => a.id), [4, 2, 1, 3])
})

test('wakeAlarm: the next ring is not the earliest clock time', () => {
  // at 06:00 the alarm of 05:50 rings tomorrow, the one of 07:30 today
  const s = state([alarm(1, '05:50', { nextRingAt: '2026-12-29T04:50:00Z' }), alarm(2, '07:30', { nextRingAt: '2026-12-28T06:30:00Z' })])
  assert.strictEqual(w.roomMark(s, BED).time, '07:30')
})

test('wakeAlarm: all off shows the earliest time, none a plus sign', () => {
  const off = state([alarm(1, '07:30', { enabled: false }), alarm(2, '05:50', { enabled: false })])
  assert.deepStrictEqual(w.roomMark(off, BED), { kind: 'off', time: '05:50', muted: false, more: 0, ringAt: null })
  assert.strictEqual(w.roomMark(state([]), BED).kind, 'none')
  assert.strictEqual(w.roomMark(null, BED).kind, 'none')
})

test('wakeAlarm: an alarm or a preview that runs turns the room into the stop button', () => {
  const ringing = state([alarm(1, '05:50', { nextRingAt: '2026-12-28T04:50:00Z' })], { running: [{ audioRoomId: BED, alarmId: 1, phase: 'light' }] })
  assert.strictEqual(w.roomMark(ringing, BED).kind, 'running')
  assert.strictEqual(w.runningOf(ringing, BED).preview, false)
  const preview = state([], { running: [{ audioRoomId: BED, alarmId: null, phase: 'sound' }] })
  assert.strictEqual(w.roomMark(preview, BED).kind, 'running')
  assert.strictEqual(w.runningOf(preview, BED).preview, true)
})

test('wakeAlarm: what runs in a room is a preview, an alarm or nothing', () => {
  const ringing = state([alarm(1, '05:50')], { running: [{ audioRoomId: BED, alarmId: 1, phase: 'light' }] })
  assert.strictEqual(w.runKindOf(ringing, BED), 'alarm')
  const preview = state([], { running: [{ audioRoomId: BED, alarmId: null, preview: true, phase: 'sound' }] })
  assert.strictEqual(w.runKindOf(preview, BED), 'preview')
  // another room's run does not count, and neither does no state
  assert.strictEqual(w.runKindOf(preview, 12), null)
  assert.strictEqual(w.runKindOf(state([alarm(1, '05:50')]), BED), null)
  assert.strictEqual(w.runKindOf(null, BED), null)
  assert.strictEqual(w.PREVIEW_RECHECK_MS, 120000)
})

test('wakeAlarm: the phone shows the room with the next ring, else the first', () => {
  const rooms = [{ audioRoomId: 5, name: 'Gast' }, { audioRoomId: BED, name: 'Schlafzimmer' }]
  assert.strictEqual(w.defaultRoomId(state([alarm(1, '05:50', { nextRingAt: '2026-12-28T04:50:00Z' })], { rooms })), BED)
  assert.strictEqual(w.defaultRoomId(state([alarm(1, '05:50', { enabled: false })], { rooms })), 5)
  assert.strictEqual(w.defaultRoomId(state([], { rooms: [] })), null)
})

test('wakeAlarm: the tile reads the next ring, with the weekday beyond 24 hours', () => {
  const now = at('2026-12-27T21:00:00Z') // 22:00 in Vienna
  const s = state([alarm(1, '05:50', { nextRingAt: '2026-12-28T04:50:00Z' })])
  assert.deepStrictEqual(w.tileLine(s, now), { kind: 'next', time: '05:50', weekday: null })
  const later = state([alarm(1, '05:50', { nextRingAt: '2026-12-30T04:50:00Z' })])
  assert.deepStrictEqual(w.tileLine(later, now), { kind: 'next', time: '05:50', weekday: 'WED' })
  assert.strictEqual(w.tileLine(null, now), null)
})

test('wakeAlarm: the tile reads ringing before suspended before off', () => {
  const now = at('2026-12-27T21:00:00Z')
  const a = alarm(1, '05:50', { nextRingAt: '2026-12-28T04:50:00Z' })
  assert.strictEqual(w.tileLine(state([a], { suspended: true, running: [{ audioRoomId: BED, alarmId: null }] }), now).kind, 'ringing')
  assert.strictEqual(w.tileLine(state([a], { suspended: true }), now).kind, 'suspended')
  assert.strictEqual(w.tileLine(state([alarm(1, '05:50', { enabled: false })]), now).kind, 'off')
  assert.strictEqual(w.tileLine(state([]), now).kind, 'off')
})

test('wakeAlarm: days as text', () => {
  assert.deepStrictEqual(w.daysText(''), { kind: 'once', days: [] })
  assert.deepStrictEqual(w.daysText(null), { kind: 'once', days: [] })
  assert.deepStrictEqual(w.daysText('MON,TUE,WED,THU,FRI'), { kind: 'range', days: ['MON', 'FRI'] })
  assert.deepStrictEqual(w.daysText('SAT,SUN'), { kind: 'list', days: ['SAT', 'SUN'] })
  assert.deepStrictEqual(w.daysText('SUN,MON,WED'), { kind: 'list', days: ['MON', 'WED', 'SUN'] })
  assert.strictEqual(w.daysText('MON,TUE,WED,THU,FRI,SAT,SUN').kind, 'daily')
  assert.strictEqual(w.formatDays(['FRI', 'MON']), 'MON,FRI')
})

test('wakeAlarm: the three clock times of the lead', () => {
  assert.deepStrictEqual(w.leadTimes('06:10', 10), { light: '06:00', sound: '06:08', full: '06:10' })
  assert.deepStrictEqual(w.leadTimes('00:10', 45), { light: '23:25', sound: '00:08', full: '00:10' })
  assert.deepStrictEqual(w.leadTimes('00:01', 1), { light: '00:00', sound: '23:59', full: '00:01' })
})

test('wakeAlarm: wheel steps wrap and snap to the grid', () => {
  assert.strictEqual(w.wrap(23, 1, 24), 0)
  assert.strictEqual(w.wrap(0, -1, 60), 59)
  assert.strictEqual(w.wheelStep(50, 1, 5, 60), 55)
  assert.strictEqual(w.wheelStep(55, 1, 5, 60), 0)
  assert.strictEqual(w.wheelStep(0, -1, 5, 60), 55)
  assert.strictEqual(w.wheelStep(52, 1, 5, 60), 55)
  assert.strictEqual(w.wheelStep(52, -1, 5, 60), 50)
  assert.strictEqual(w.wheelStep(58, 1, 5, 60), 0)
  assert.strictEqual(w.wheelStep(5, -1, 1, 24), 4)
})

test('wakeAlarm: a write sends the whole alarm, so volume and lead time stay', () => {
  const a = alarm(1, '05:50', { volume: 45, lightLeadMinutes: 20, nextRingAt: '2026-12-28T04:50:00Z' })
  assert.deepStrictEqual(w.bodyOf(a, { enabled: false }), {
    audioRoomId: BED, time: '05:50', days: 'MON,TUE,WED,THU,FRI', theme: 'ocean-breeze', mediaUri: null, volume: 45, lightLeadMinutes: 20, enabled: false, muted: false
  })
  assert.deepStrictEqual(Object.keys(w.bodyOf(a, { muted: true })).sort(), ['audioRoomId', 'days', 'enabled', 'lightLeadMinutes', 'mediaUri', 'muted', 'theme', 'time', 'volume'])
})

test('wakeAlarm: a room without a named light, or with an unknown one, has a colour lamp', () => {
  const s = state([], { rooms: [{ audioRoomId: 1, name: 'A' }, { audioRoomId: 2, name: 'B', light: 'dimmer' }, { audioRoomId: 3, name: 'C', light: 'switch' }, { audioRoomId: 4, name: 'D', light: 'laser' }] })
  assert.deepStrictEqual(s.rooms.map(r => r.light), ['colour', 'dimmer', 'switch', 'colour'])
})

test('wakeAlarm: a song is kept with its title, and no title stands without a song', () => {
  const s = state([
    alarm(1, '05:50', { mediaUri: 'library://track/7', mediaName: 'Commando' }),
    alarm(2, '06:00', { mediaUri: null, mediaName: 'left over' }),
    alarm(3, '06:10')
  ])
  assert.deepStrictEqual(s.alarms.map(a => [a.mediaUri, a.mediaName]), [['library://track/7', 'Commando'], [null, null], [null, null]])
})

test('wakeAlarm: on/off and mute send the song along, and the lead time of a switch room unchanged', () => {
  const a = alarm(1, '06:10', { mediaUri: 'library://track/7', mediaName: 'Commando', lightLeadMinutes: 17 })
  const body = w.bodyOf(a, { muted: true })
  assert.strictEqual(body.mediaUri, 'library://track/7')
  assert.strictEqual(body.lightLeadMinutes, 17)
  assert.strictEqual('mediaName' in body, false)
  assert.strictEqual(w.bodyOf(a, { mediaUri: null }).mediaUri, null)
})

test('wakeAlarm: the sentence with the clock times by kind of light and sound', () => {
  assert.strictEqual(w.timesKey('colour', false), 'leadSentence')
  assert.strictEqual(w.timesKey('dimmer', true), 'leadSentenceSong')
  assert.strictEqual(w.timesKey('switch', false), 'switchSentence')
  assert.strictEqual(w.timesKey('switch', true), 'switchSentenceSong')
})

test('wakeAlarm: a new alarm starts with 05:50, Monday to Friday, the sea and the defaults', () => {
  const themes = [{ id: 'jungle', name: 'Jungle' }, { id: 'ocean-breeze', name: 'Ocean Breeze' }]
  assert.deepStrictEqual(w.newAlarm(BED, themes), {
    audioRoomId: BED, time: '05:50', days: 'MON,TUE,WED,THU,FRI', theme: 'ocean-breeze', mediaUri: null, volume: 30, lightLeadMinutes: 2, enabled: true, muted: false
  })
  assert.strictEqual(w.newAlarm(BED, [{ id: 'jungle', name: 'Jungle' }]).theme, 'jungle')
})

test('wakeAlarm: "once" clears the days, a second tap brings the last ones back', () => {
  assert.strictEqual(w.toggleOnce('MON,TUE', 'MON,TUE'), '')
  assert.strictEqual(w.toggleOnce('', 'MON,TUE'), 'MON,TUE')
  assert.strictEqual(w.toggleOnce('', ''), '')
})

test('wakeAlarm: known refusals get their own sentence', () => {
  assert.strictEqual(w.refusalKey('the room has 5 alarms already'), 'limit')
  assert.strictEqual(w.refusalKey('room [3] cannot have alarms: it needs a speaker and a colour lamp'), 'room')
  assert.strictEqual(w.refusalKey('an alarm is running in room [Schlafzimmer]'), 'running')
  assert.strictEqual(w.refusalKey('room [5] cannot have alarms: it needs a speaker and a light'), 'room')
  assert.strictEqual(w.refusalKey('the song [library://track/7] does not exist'), 'songGone')
  assert.strictEqual(w.refusalKey('the song cannot be checked: Music Assistant does not answer'), 'songUnchecked')
  assert.strictEqual(w.refusalKey('mediaUri must be a track of the library (library://track/<id>)'), null)
  assert.strictEqual(w.refusalKey(null, 409), 'running')
  assert.strictEqual(w.refusalKey('time must be HH:mm', 400), null)
})
