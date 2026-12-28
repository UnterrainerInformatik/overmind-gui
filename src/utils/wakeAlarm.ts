// The rules of the wake alarm page (openspec change `kiosk-wake-alarm`): what
// a room shows, how long it is until an alarm rings, the weekdays as text and
// the clock times of the lead. Pure data and functions; no imports on purpose,
// so tests/unit/run.js can load this file in plain node.
//
// Wake times are clock times of the house (Europe/Vienna) and are shown as the
// server sends them (`time`, "HH:mm"); only the time left is counted on the
// device, from the server's `nextRingAt` (UTC), so a clock change and the
// device's own time zone do not matter.

export const HOUSE_ZONE = 'Europe/Vienna'
export const MAX_ALARMS_PER_ROOM = 5
/** The server's defaults (java-overmind-server, `WakeAlarmRules.validate`). */
export const DEFAULT_VOLUME = 30
export const DEFAULT_LIGHT_LEAD_MINUTES = 2
export const MIN_LIGHT_LEAD_MINUTES = 1
export const MAX_LIGHT_LEAD_MINUTES = 45
/** The sound always starts this long before the wake time. */
export const SOUND_LEAD_MINUTES = 2

/** Monday first, as the server writes them. */
export const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

/**
 * What the light of a room does in an alarm (change
 * `kiosk-wake-alarm-rooms-and-own-music`): `colour` shows the theme's
 * colours, `dimmer` gets brighter without colours, `switch` goes on once, at
 * the wake time. The server names it; the GUI only words it.
 */
export type WakeLight = 'colour' | 'dimmer' | 'switch'

export interface WakeRoom {
  audioRoomId: number;
  name: string;
  light: WakeLight;
}

export interface WakeAlarm {
  id: number;
  audioRoomId: number;
  /** "HH:mm" in the house's time zone */
  time: string;
  /** "MON,TUE,…", empty for once */
  days: string;
  /** sound and colours; with a song the colours of a `colour` room and the sound to fall back to */
  theme: string;
  /** the song that plays in place of the theme's sound (`library://track/<id>`); null for none */
  mediaUri: string | null;
  /** its title, as the server read it; null without a song */
  mediaName: string | null;
  volume: number;
  lightLeadMinutes: number;
  enabled: boolean;
  /** light only */
  muted: boolean;
  /** UTC; null when switched off */
  nextRingAt: string | null;
}

export interface WakeRunning {
  audioRoomId: number;
  /** null for a preview */
  alarmId: number | null;
  preview: boolean;
  phase: string;
  silent: boolean;
}

export interface WakeState {
  /** the house is set to away: nothing rings */
  suspended: boolean;
  rooms: WakeRoom[];
  alarms: WakeAlarm[];
  running: WakeRunning[];
}

export interface WakeTheme {
  id: string;
  name: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any

function list (raw: unknown): Raw[] {
  return Array.isArray(raw) ? raw : []
}

function clamp (n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

function numberOr (raw: unknown, fallback: number): number {
  const n = Number(raw)
  return raw !== null && raw !== undefined && raw !== '' && isFinite(n) ? n : fallback
}

function textOrNull (raw: unknown): string | null {
  return typeof raw === 'string' && raw !== '' ? raw : null
}

/** A room's kind of light; one the server does not name, or an unknown one, counts as `colour`. */
export function lightOf (raw: unknown): WakeLight {
  return raw === 'dimmer' || raw === 'switch' ? raw : 'colour'
}

export function isTime (raw: unknown): boolean {
  return typeof raw === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw)
}

/** The days of a `days` text, in the order of the week; unknown names are dropped. */
export function parseDays (raw: unknown): string[] {
  if (typeof raw !== 'string') {
    return []
  }
  const given = raw.split(',').map(d => d.trim().toUpperCase())
  return DAYS.filter(d => given.includes(d))
}

export function formatDays (days: string[]): string {
  return DAYS.filter(d => days.includes(d)).join(',')
}

/** Milliseconds of a server time; it is UTC with or without a zone mark. Null when it is no time. */
export function parseUtc (text: unknown): number | null {
  if (typeof text !== 'string' || text === '') {
    return null
  }
  const ms = new Date(/(Z|[+-]\d\d:?\d\d)$/.test(text) ? text : text + 'Z').getTime()
  return isFinite(ms) ? ms : null
}

/** The state as the server sends it, checked; null for anything that is not a state. */
export function normalizeState (raw: Raw): WakeState | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.rooms) || !Array.isArray(raw.alarms)) {
    return null
  }
  const rooms: WakeRoom[] = list(raw.rooms)
    .filter(r => r && isFinite(Number(r.audioRoomId)))
    .map(r => ({ audioRoomId: Number(r.audioRoomId), name: typeof r.name === 'string' ? r.name : `${r.audioRoomId}`, light: lightOf(r.light) }))
  const alarms: WakeAlarm[] = list(raw.alarms)
    .filter(a => a && isFinite(Number(a.id)) && isFinite(Number(a.audioRoomId)) && isTime(a.time))
    .map(a => ({
      id: Number(a.id),
      audioRoomId: Number(a.audioRoomId),
      time: a.time,
      days: formatDays(parseDays(a.days)),
      theme: typeof a.theme === 'string' ? a.theme : '',
      mediaUri: textOrNull(a.mediaUri),
      mediaName: textOrNull(a.mediaUri) ? textOrNull(a.mediaName) : null,
      volume: clamp(Math.round(numberOr(a.volume, DEFAULT_VOLUME)), 0, 100),
      lightLeadMinutes: clamp(Math.round(numberOr(a.lightLeadMinutes, DEFAULT_LIGHT_LEAD_MINUTES)), MIN_LIGHT_LEAD_MINUTES, MAX_LIGHT_LEAD_MINUTES),
      enabled: a.enabled !== false,
      muted: a.muted === true,
      nextRingAt: typeof a.nextRingAt === 'string' && parseUtc(a.nextRingAt) !== null ? a.nextRingAt : null
    }))
  const running: WakeRunning[] = list(raw.running)
    .filter(r => r && isFinite(Number(r.audioRoomId)))
    .map(r => ({
      audioRoomId: Number(r.audioRoomId),
      alarmId: r.alarmId === null || r.alarmId === undefined ? null : Number(r.alarmId),
      preview: r.preview === true || r.alarmId === null || r.alarmId === undefined,
      phase: typeof r.phase === 'string' ? r.phase : '',
      silent: r.silent === true
    }))
  return { suspended: raw.suspended === true, rooms, alarms, running }
}

// ---- time left

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
}

/**
 * The time from `nowMs` until `ringAt`. Minutes are rounded up, so it never
 * says 0 before it rings; null for no time or one that is over.
 */
export function timeLeft (ringAt: string | null, nowMs: number): TimeLeft | null {
  const ms = parseUtc(ringAt)
  if (ms === null || ms <= nowMs) {
    return null
  }
  const total = Math.ceil((ms - nowMs) / 60000)
  return { days: Math.floor(total / 1440), hours: Math.floor((total % 1440) / 60), minutes: total % 60 }
}

/**
 * The i18n key under `page.kiosk.alarm.left` for a time left: its largest unit
 * decides, and a second unit of 0 is left out ("in 15 Std", not "in 15 Std 0 Min").
 */
export function timeLeftKey (left: TimeLeft): string {
  if (left.days > 0) {
    return left.hours > 0 ? 'days' : 'daysOnly'
  }
  if (left.hours > 0) {
    return left.minutes > 0 ? 'hours' : 'hoursOnly'
  }
  return 'minutes'
}

/** True when the ring is more than 24 hours away. */
export function isBeyondOneDay (ringAt: string | null, nowMs: number): boolean {
  const ms = parseUtc(ringAt)
  return ms !== null && ms - nowMs > 24 * 3600 * 1000
}

/** The weekday of a server time in the house's time zone, as one of DAYS; null when it is no time. */
export function weekdayOf (ringAt: string | null): string | null {
  const ms = parseUtc(ringAt)
  if (ms === null) {
    return null
  }
  const short = new Intl.DateTimeFormat('en-US', { timeZone: HOUSE_ZONE, weekday: 'short' }).format(new Date(ms))
  const day = short.slice(0, 3).toUpperCase()
  return DAYS.includes(day) ? day : null
}

// ---- a room

function byRing (a: WakeAlarm, b: WakeAlarm): number {
  return (parseUtc(a.nextRingAt) as number) - (parseUtc(b.nextRingAt) as number) || a.id - b.id
}

function byTime (a: WakeAlarm, b: WakeAlarm): number {
  return a.time < b.time ? -1 : a.time > b.time ? 1 : a.id - b.id
}

/** A room's alarms in the order of the list: by clock time. */
export function alarmsOf (state: WakeState | null, roomId: number): WakeAlarm[] {
  return state ? state.alarms.filter(a => a.audioRoomId === roomId).sort(byTime) : []
}

/** The enabled alarms of a room that will ring, the next one first. */
export function dueAlarmsOf (state: WakeState | null, roomId: number): WakeAlarm[] {
  return alarmsOf(state, roomId).filter(a => a.enabled && parseUtc(a.nextRingAt) !== null).sort(byRing)
}

export function runningOf (state: WakeState | null, roomId: number): WakeRunning | null {
  return (state && state.running.find(r => r.audioRoomId === roomId)) || null
}

/**
 * What runs in a room: a `preview`, an `alarm`, or null for nothing. The
 * editor's preview button follows it (change `kiosk-wake-preview-stays-open`):
 * the server refuses a preview while an alarm runs there, and a second
 * preview would start the first one anew.
 */
export function runKindOf (state: WakeState | null, roomId: number): 'preview' | 'alarm' | null {
  const run = runningOf(state, roomId)
  return run ? (run.preview ? 'preview' : 'alarm') : null
}

/** A preview listed longer than this is asked after once: the event of its end may have been lost. */
export const PREVIEW_RECHECK_MS = 2 * 60 * 1000

export type RoomMarkKind = 'running' | 'next' | 'off' | 'none'

export interface RoomMark {
  kind: RoomMarkKind;
  /** the wake time shown: the next ring, or the earliest time when all are off */
  time: string | null;
  /** the alarm shown wakes with light only */
  muted: boolean;
  /** further enabled alarms */
  more: number;
  /** the next ring, for the time left */
  ringAt: string | null;
}

/**
 * What a room's centre shows: the stop button while something runs there, the
 * next ring with the number of further alarms, the earliest time struck
 * through when all are switched off, a plus sign without alarms.
 */
export function roomMark (state: WakeState | null, roomId: number): RoomMark {
  if (runningOf(state, roomId)) {
    return { kind: 'running', time: null, muted: false, more: 0, ringAt: null }
  }
  const due = dueAlarmsOf(state, roomId)
  if (due.length > 0) {
    return { kind: 'next', time: due[0].time, muted: due[0].muted, more: due.length - 1, ringAt: due[0].nextRingAt }
  }
  const all = alarmsOf(state, roomId)
  if (all.length > 0) {
    return { kind: 'off', time: all[0].time, muted: false, more: 0, ringAt: null }
  }
  return { kind: 'none', time: null, muted: false, more: 0, ringAt: null }
}

/** The room whose list a phone shows without a tap: the one with the next ring, else the first. */
export function defaultRoomId (state: WakeState | null): number | null {
  if (!state || state.rooms.length === 0) {
    return null
  }
  const ids = state.rooms.map(r => r.audioRoomId)
  const due = state.alarms
    .filter(a => a.enabled && parseUtc(a.nextRingAt) !== null && ids.includes(a.audioRoomId))
    .sort(byRing)
  return due.length > 0 ? due[0].audioRoomId : ids[0]
}

// ---- the overview's tile

export interface TileLine {
  /** `ringing`, `suspended`, `off`, or `next` with `time` and, more than a day away, `weekday` */
  kind: 'ringing' | 'suspended' | 'next' | 'off';
  time?: string;
  /** one of DAYS */
  weekday?: string | null;
}

/** The state line of the tile "Wecker": the next ring of all rooms. Null while the state is not known. */
export function tileLine (state: WakeState | null, nowMs: number): TileLine | null {
  if (!state) {
    return null
  }
  if (state.running.length > 0) {
    return { kind: 'ringing' }
  }
  if (state.suspended) {
    return { kind: 'suspended' }
  }
  const due = state.alarms.filter(a => a.enabled && parseUtc(a.nextRingAt) !== null).sort(byRing)
  if (due.length === 0) {
    return { kind: 'off' }
  }
  const next = due[0]
  return { kind: 'next', time: next.time, weekday: isBeyondOneDay(next.nextRingAt, nowMs) ? weekdayOf(next.nextRingAt) : null }
}

// ---- weekdays as text

export interface DaysText {
  /** `once`, `daily`, `range` (from … to) or `list` */
  kind: 'once' | 'daily' | 'range' | 'list';
  /** entries of DAYS: the two ends of a range, or every day of a list */
  days: string[];
}

/** "einmal", "täglich", "Mo bis Fr" for three or more days in a row, "Sa, So" otherwise. */
export function daysText (raw: unknown): DaysText {
  const days = parseDays(raw)
  if (days.length === 0) {
    return { kind: 'once', days: [] }
  }
  if (days.length === DAYS.length) {
    return { kind: 'daily', days }
  }
  const first = DAYS.indexOf(days[0])
  const inARow = days.every((d, i) => DAYS.indexOf(d) === first + i)
  if (days.length >= 3 && inARow) {
    return { kind: 'range', days: [days[0], days[days.length - 1]] }
  }
  return { kind: 'list', days }
}

/**
 * The days after a tap on "Nur einmal" (change `kiosk-wake-alarm-once-button`):
 * chosen days are cleared; without any, the ones chosen last (`remembered`)
 * come back, or none when there were none.
 */
export function toggleOnce (days: string, remembered: string): string {
  return days === '' ? remembered : ''
}

// ---- clock times

export function minutesOf (time: string): number {
  return isTime(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) : 0
}

function pad (n: number): string {
  return n < 10 ? '0' + n : '' + n
}

/** Minutes of the day as "HH:mm", wrapping at midnight in both directions. */
export function clockOf (minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440
  return pad(Math.floor(m / 60)) + ':' + pad(m % 60)
}

export interface LeadTimes {
  light: string;
  sound: string;
  full: string;
}

/** When the light and the sound begin and when both are at full strength (the wake time). */
export function leadTimes (time: string, lightLeadMinutes: number): LeadTimes {
  const full = minutesOf(time)
  return { light: clockOf(full - lightLeadMinutes), sound: clockOf(full - SOUND_LEAD_MINUTES), full: clockOf(full) }
}

/**
 * The i18n key under `page.kiosk.alarm` of the sentence with the clock times:
 * a switched light has no lead, so two times instead of three; with a song the
 * sentence says that it starts quietly.
 */
export function timesKey (light: WakeLight, song: boolean): string {
  return (light === 'switch' ? 'switchSentence' : 'leadSentence') + (song ? 'Song' : '')
}

/** `value` moved by `delta`, wrapping inside 0 … `count` − 1. */
export function wrap (value: number, delta: number, count: number): number {
  return (((value + delta) % count) + count) % count
}

/**
 * A step of the wheel by `step` (5 for the minutes): from a value off the
 * grid to the next value on it in that direction, wrapping.
 */
export function wheelStep (value: number, direction: number, step: number, count: number): number {
  if (step <= 1 || value % step === 0) {
    return wrap(value, direction * step, count)
  }
  const snapped = direction > 0 ? Math.ceil(value / step) * step : Math.floor(value / step) * step
  return wrap(snapped, 0, count)
}

// ---- writing

export interface WakeAlarmBody {
  audioRoomId: number;
  time: string;
  days: string;
  theme: string;
  /** null for the theme's sound */
  mediaUri: string | null;
  volume: number;
  lightLeadMinutes: number;
  enabled: boolean;
  muted: boolean;
}

/**
 * The whole alarm for a `PUT`, with what changes laid over it: the server
 * resets volume and lead time that are left out and takes a missing
 * `mediaUri` as "no song", so every write sends all. The lead time goes along
 * unchanged in a room with a switched light, where it is stored and ignored.
 */
export function bodyOf (alarm: WakeAlarmBody, changes: Partial<WakeAlarmBody> = {}): WakeAlarmBody {
  const a = { ...alarm, ...changes }
  return {
    audioRoomId: a.audioRoomId,
    time: a.time,
    days: a.days,
    theme: a.theme,
    mediaUri: a.mediaUri || null,
    volume: a.volume,
    lightLeadMinutes: a.lightLeadMinutes,
    enabled: a.enabled,
    muted: a.muted
  }
}

/** A new alarm: 05:50, Monday to Friday, the first theme of the server (the sea), its defaults. */
export function newAlarm (roomId: number, themes: WakeTheme[]): WakeAlarmBody {
  const sea = themes.find(t => t.id === 'ocean-breeze') || themes[0]
  return {
    audioRoomId: roomId,
    time: '05:50',
    days: 'MON,TUE,WED,THU,FRI',
    theme: sea ? sea.id : 'ocean-breeze',
    mediaUri: null,
    volume: DEFAULT_VOLUME,
    lightLeadMinutes: DEFAULT_LIGHT_LEAD_MINUTES,
    enabled: true,
    muted: false
  }
}

/**
 * The i18n key under `page.kiosk.alarm.refused` of a refusal the page words
 * itself, from the server's English `reason` (`WakeAlarmRules`,
 * `WakeAlarmService`); null for any other, which is shown as sent.
 */
export function refusalKey (reason: unknown, status?: unknown): string | null {
  const text = typeof reason === 'string' ? reason : ''
  if (/alarms already/.test(text)) {
    return 'limit'
  }
  if (/cannot have alarms/.test(text)) {
    return 'room'
  }
  if (/the song .*does not exist/.test(text)) {
    return 'songGone'
  }
  if (/song cannot be checked/.test(text)) {
    return 'songUnchecked'
  }
  if (/alarm is running/.test(text) || status === 409) {
    return 'running'
  }
  return null
}
