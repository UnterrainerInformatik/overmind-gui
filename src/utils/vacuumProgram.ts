// The weekly cleaning program of a robot vacuum (openspec change
// `kiosk-vacuum-program`): what the server holds, how the page words it and
// what an edit sends. Pure functions; the only import has none itself, so
// tests/unit/run.js can load this file in plain node.
//
// The server's contract (java-overmind-server, change `vacuum-programs`,
// `ai/draft-robot-vacuum-for-frontend.md` "Programs"): one entry per vacuum
// with `enabled`, `slots` (clock time of the house and days as in
// `/wakealarms`, at least one day, up to 14), `suspended` (vacation) and
// `nextStart` in epoch ms. The state field `programEnabled` is missing while
// the program has no times.
import { DAYS, HOUSE_ZONE, isTime, parseDays, formatDays } from './wakeAlarm'

/* eslint-disable @typescript-eslint/no-explicit-any */

export const MAX_SLOTS = 14
/** At most this many lines of times on the page; with more, one less and "+ n weitere". */
export const CARD_LINES = 4

export interface VacuumSlot {
  /** "HH:mm" in the house's time zone */
  time: string;
  /** "MON,TUE,…", at least one */
  days: string;
}

export interface VacuumProgram {
  applianceId: number;
  enabled: boolean;
  /** in the order the server stores them */
  slots: VacuumSlot[];
  /** vacation: nothing starts, `enabled` stays */
  suspended: boolean;
  /** epoch ms; null while off, suspended or without a time */
  nextStart: number | null;
}

/** What a `PUT` carries: the switch, the whole list of times, or both. */
export interface VacuumProgramBody {
  enabled?: boolean;
  slots?: VacuumSlot[];
}

/** A new time: 09:00, Monday to Friday. */
export function newSlot (): VacuumSlot {
  return { time: '09:00', days: 'MON,TUE,WED,THU,FRI' }
}

/** One entry of the route, checked; null for anything that is none. */
export function normalizeEntry (raw: any): VacuumProgram | null {
  if (!raw || typeof raw !== 'object' || raw.applianceId === null || raw.applianceId === undefined || !isFinite(Number(raw.applianceId))) {
    return null
  }
  const slots: VacuumSlot[] = (Array.isArray(raw.slots) ? raw.slots : [])
    .filter((s: any) => s && isTime(s.time) && parseDays(s.days).length > 0)
    .map((s: any) => ({ time: s.time, days: formatDays(parseDays(s.days)) }))
  const next = Number(raw.nextStart)
  return {
    applianceId: Number(raw.applianceId),
    enabled: raw.enabled === true,
    slots,
    suspended: raw.suspended === true,
    nextStart: typeof raw.nextStart === 'number' && isFinite(next) && next > 0 ? next : null
  }
}

/** The answer of `GET /vacuumprograms` by appliance id; null when it is no list. */
export function normalizePrograms (raw: any): Record<number, VacuumProgram> | null {
  const list = Array.isArray(raw) ? raw : raw && Array.isArray(raw.entries) ? raw.entries : null
  if (list === null) {
    return null
  }
  const programs: Record<number, VacuumProgram> = {}
  for (const item of list) {
    const entry = normalizeEntry(item)
    if (entry) {
      programs[entry.applianceId] = entry
    }
  }
  return programs
}

/**
 * What `state.programEnabled` of the vacuum has to read for an entry: its
 * switch with times, missing without.
 */
export function stateValueOf (entry: VacuumProgram): boolean | undefined {
  return entry.slots.length > 0 ? entry.enabled : undefined
}

function firstDay (slot: VacuumSlot): number {
  const days = parseDays(slot.days)
  return days.length > 0 ? DAYS.indexOf(days[0]) : DAYS.length
}

/** By clock time, then by the first day; shown and sent in this order. */
export function sortSlots (slots: VacuumSlot[]): VacuumSlot[] {
  return slots
    .map((slot, index) => ({ slot, index }))
    .sort((a, b) => (a.slot.time < b.slot.time ? -1 : a.slot.time > b.slot.time ? 1 : 0) || firstDay(a.slot) - firstDay(b.slot) || a.index - b.index)
    .map(x => x.slot)
}

export interface CardLines {
  shown: VacuumSlot[];
  /** how many further times the page does not list */
  more: number;
}

/** The times the page lists: all up to four, else three and the number of the rest. */
export function cardLines (slots: VacuumSlot[]): CardLines {
  const sorted = sortSlots(slots)
  const count = sorted.length > CARD_LINES ? CARD_LINES - 1 : sorted.length
  return { shown: sorted.slice(0, count), more: sorted.length - count }
}

// ---- the next start

function houseParts (ms: number): Record<string, string> {
  const parts: Record<string, string> = {}
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: HOUSE_ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short'
  } as Intl.DateTimeFormatOptions)
  for (const part of format.formatToParts(new Date(ms))) {
    parts[part.type] = part.value
  }
  return parts
}

function houseDayNumber (parts: Record<string, string>): number {
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) / 86400000
}

export interface StartWhen {
  /** `today`, `tomorrow`, or one of DAYS for a later day */
  day: string;
  /** "HH:mm" in the house's time zone */
  time: string;
}

/** Day and clock time of a start, in the house's time zone whatever the device's. */
export function startWhen (nextStart: number, nowMs: number): StartWhen {
  const at = houseParts(nextStart)
  const ahead = houseDayNumber(at) - houseDayNumber(houseParts(nowMs))
  const weekday = at.weekday.slice(0, 3).toUpperCase()
  // midnight is "24" in some engines despite the hour cycle
  const hour = at.hour === '24' ? '00' : at.hour
  return { day: ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : weekday, time: `${hour}:${at.minute}` }
}

/**
 * The line under the switch (design D3). `loading` before the first read
 * answered, `unloaded` when it brought nothing for this vacuum.
 */
export type ProgramLine = 'next' | 'vacation' | 'off' | 'unplanned' | 'none' | 'unloaded' | 'loading'

/**
 * Which line is shown. `enabled` is the switch as the vacuum's state tells it
 * (null while it is missing); `tried` says that a read has answered or failed.
 * Off wins over vacation: an off program is not "paused".
 */
export function programLine (entry: VacuumProgram | null, enabled: boolean | null, tried: boolean): ProgramLine {
  if (!entry) {
    return tried ? 'unloaded' : 'loading'
  }
  if (entry.slots.length === 0) {
    return 'none'
  }
  if (!(enabled === null ? entry.enabled : enabled)) {
    return 'off'
  }
  if (entry.suspended) {
    return 'vacation'
  }
  return entry.nextStart !== null ? 'next' : 'unplanned'
}

/** A start whose time is over: the entry is read again. */
export function startPassed (entry: VacuumProgram, nowMs: number): boolean {
  return entry.nextStart !== null && entry.nextStart <= nowMs
}

// ---- editing

export function canAdd (slots: VacuumSlot[]): boolean {
  return slots.length < MAX_SLOTS
}

/** A time is saved with a clock time and at least one day. */
export function canSave (slot: VacuumSlot): boolean {
  return isTime(slot.time) && parseDays(slot.days).length > 0
}

/**
 * The body that saves one time: the whole list, sorted, with the time at
 * `index` of the sorted list replaced (`null` adds it). The first time of a
 * vacuum also switches its program on: who sets a time wants it to run.
 */
export function saveBody (slots: VacuumSlot[], index: number | null, slot: VacuumSlot): VacuumProgramBody {
  const list = sortSlots(slots)
  const next = { time: slot.time, days: formatDays(parseDays(slot.days)) }
  if (index === null) {
    list.push(next)
  } else {
    list[index] = next
  }
  const body: VacuumProgramBody = { slots: sortSlots(list) }
  if (slots.length === 0) {
    body.enabled = true
  }
  return body
}

/** The body that deletes the time at `index` of the sorted list; an empty list removes the times. */
export function removeBody (slots: VacuumSlot[], index: number): VacuumProgramBody {
  const list = sortSlots(slots)
  list.splice(index, 1)
  return { slots: list }
}

// ---- refusals

/**
 * A refusal changes nothing only when the server said so: 400 and 404. After
 * a 503 (`the vacuum programs are busy`, `interrupted`), any other status or
 * no answer at all the outcome is not known and the program is read again.
 */
export function outcomeKnown (status: unknown): boolean {
  return typeof status === 'number' && status >= 400 && status < 500
}

/**
 * The i18n key under `page.kiosk.vacuum.program.reason` for the refusals a
 * user can cause, from the server's fixed English `reason`; null for any
 * other, which is shown as sent.
 */
export function refusalKey (reason: unknown, status?: unknown): string | null {
  const text = typeof reason === 'string' ? reason : ''
  if (/at most 14 times/.test(text)) {
    return 'limit'
  }
  if (/^days must be/.test(text)) {
    return 'days'
  }
  if (/^time must be/.test(text)) {
    return 'time'
  }
  if (/is no robot vacuum/.test(text) || status === 404) {
    return 'noVacuum'
  }
  return null
}
