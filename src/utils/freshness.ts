// "Stand 08:50" and the age of a value (openspec change
// `kiosk-states-lists-and-popups`, design D3). No imports on purpose, so
// tests/unit/run.js can load this file in plain node.

export type AgeState = 'fresh' | 'old' | 'unknown'

function sameDay (a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function validDate (value: unknown): Date | null {
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value
  }
  return null
}

/**
 * The time content is from, in the GUI language: only the time for today
 * ("08:50"), day, month and time otherwise ("19.12. 08:50"). Empty for no date.
 */
export function asOfText (date: Date | null, now: Date, locale = 'de-AT'): string {
  const d = validDate(date)
  if (d == null) {
    return ''
  }
  const time = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
  if (sameDay(d, now)) {
    return time
  }
  const day = d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' })
  return `${day} ${time}`
}

/**
 * `fresh` when `at` is at most `freshMs` before `now` (a time in the future
 * counts as fresh), `old` when it is older, `unknown` without a valid time.
 */
export function ageState (at: Date | null, now: Date, freshMs: number): AgeState {
  const d = validDate(at)
  if (d == null) {
    return 'unknown'
  }
  return now.getTime() - d.getTime() > freshMs ? 'old' : 'fresh'
}
