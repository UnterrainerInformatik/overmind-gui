// A plan's schedule as a sentence (openspec change
// `kiosk-states-lists-and-popups`, design D8). No imports on purpose, so
// tests/unit/run.js can load this file in plain node.
//
// Understood: five fields `minute hour day-of-month month weekday` with plain
// numbers for minute and hour (or `* *` for every minute), `*` for the day of
// the month, and `*`, lists and ranges for month and weekday. Anything else -
// steps, day-of-month values, names, six fields - is shown as stored.

export interface CronText {
  /** The sentence, or the expression as stored when `raw`. */
  text: string;
  /** True when the expression could not be put into words. */
  raw: boolean;
}

type Translate = (key: string, params?: object) => string

const PREFIX = 'page.plans.schedule.'

/** The numbers of a list/range field within [min, max], or null if not plain. */
function numbers (field: string, min: number, max: number): number[] | null {
  const result: number[] = []
  for (const part of field.split(',')) {
    const range = /^(\d+)-(\d+)$/.exec(part)
    const single = /^\d+$/.exec(part)
    if (range) {
      const from = Number(range[1])
      const to = Number(range[2])
      if (from > to) {
        return null
      }
      for (let n = from; n <= to; n++) {
        result.push(n)
      }
    } else if (single) {
      result.push(Number(part))
    } else {
      return null
    }
  }
  if (result.some(n => n < min || n > max)) {
    return null
  }
  return Array.from(new Set(result)).sort((a, b) => a - b)
}

/** Runs of consecutive numbers: [1,2,3,5] -> [[1,3],[5,5]]. */
function runs (values: number[]): Array<[number, number]> {
  const result: Array<[number, number]> = []
  for (const v of values) {
    const last = result[result.length - 1]
    if (last && last[1] === v - 1) {
      last[1] = v
    } else {
      result.push([v, v])
    }
  }
  return result
}

function monthName (month: number, locale: string): string {
  return new Date(2026, month - 1, 1).toLocaleDateString(locale, { month: 'long' })
}

function weekdayName (day: number, locale: string): string {
  // 2026-01-04 is a Sunday: day 0 (and 7) is Sunday as in cron.
  return new Date(2026, 0, 4 + (day % 7)).toLocaleDateString(locale, { weekday: 'short' }).replace(/\.$/, '')
}

function listText (values: number[], name: (n: number) => string, t: Translate, dash: boolean): string {
  return runs(values).map(([from, to]) => {
    if (from === to) {
      return name(from)
    }
    if (to === from + 1) {
      return `${name(from)}, ${name(to)}`
    }
    return dash ? `${name(from)}–${name(to)}` : t(PREFIX + 'range', { from: name(from), to: name(to) })
  }).join(', ')
}

function pad (n: number): string {
  return n < 10 ? '0' + n : String(n)
}

/**
 * The sentence for one cron expression, in the language of `t` and `locale`:
 * `0 11 * * *` "täglich 11:00", `* * * * *` "jede Minute",
 * `30 7 * 4,5,6,7,8,9 *` "täglich 07:30, April bis September", `30 7 * * 1-5`
 * "Mo–Fr 07:30". Anything else comes back as stored with `raw`.
 */
export function cronText (expression: string, t: Translate, locale = 'de-AT'): CronText {
  const stored = (expression || '').trim()
  const raw = { text: stored, raw: true }
  const fields = stored.split(/\s+/)
  if (fields.length !== 5) {
    return raw
  }
  const [minute, hour, dayOfMonth, month, weekday] = fields
  if (dayOfMonth !== '*') {
    return raw
  }
  let when: string
  if (minute === '*' && hour === '*') {
    if (month !== '*' || weekday !== '*') {
      return raw
    }
    return { text: t(PREFIX + 'everyMinute'), raw: false }
  }
  if (!/^\d+$/.test(minute) || !/^\d+$/.test(hour) || Number(minute) > 59 || Number(hour) > 23) {
    return raw
  }
  const time = `${pad(Number(hour))}:${pad(Number(minute))}`
  if (weekday === '*') {
    when = t(PREFIX + 'daily', { time })
  } else {
    const days = numbers(weekday, 0, 7)
    if (days == null) {
      return raw
    }
    // Monday first, Sunday (0 or 7) last.
    const ordered = Array.from(new Set(days.map(d => d === 0 ? 7 : d))).sort((a, b) => a - b)
    if (ordered.length === 7) {
      when = t(PREFIX + 'daily', { time })
    } else {
      when = t(PREFIX + 'days', { days: listText(ordered, d => weekdayName(d, locale), t, true), time })
    }
  }
  if (month === '*') {
    return { text: when, raw: false }
  }
  const months = numbers(month, 1, 12)
  if (months == null) {
    return raw
  }
  if (months.length === 12) {
    return { text: when, raw: false }
  }
  return {
    text: t(PREFIX + 'months', { when, months: listText(months, m => monthName(m, locale), t, false) }),
    raw: false
  }
}
