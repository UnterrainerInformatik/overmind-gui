// The value of DateTimeField.vue (openspec change
// `accessible-controls-and-locale`, design decision 8): the same local
// wall-clock string `YYYY-MM-DDTHH:mm` a browser `datetime-local` input holds,
// so the pages keep their own conversion to instants.

const VALUE = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/

function pad (n: number): string {
  return String(n).padStart(2, '0')
}

/** Date part `YYYY-MM-DD` and time part `HH:mm` of a value; null if none. */
export function splitValue (value: string | null | undefined): { date: string; time: string } | null {
  const m = value ? VALUE.exec(value) : null
  return m ? { date: m[1], time: m[2] } : null
}

export function joinValue (date: string, time: string): string {
  return date + 'T' + time
}

/** The value of a moment, in local time, to the minute. */
export function valueFromDate (d: Date): string {
  return joinValue(
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    `${pad(d.getHours())}:${pad(d.getMinutes())}`
  )
}

/**
 * A value as the GUI language writes it, 24-hour: `20.12.2026, 14:05` in
 * German. The browser language plays no part. Empty for no value.
 */
export function formatValue (value: string | null | undefined, locale: string): string {
  const parts = splitValue(value)
  if (!parts) {
    return ''
  }
  const [y, mo, d] = parts.date.split('-').map(Number)
  const [h, mi] = parts.time.split(':').map(Number)
  // `hourCycle` is missing from the TypeScript 3.9 typings; `hour12: false`
  // alone writes midnight as 24:00 in some engines.
  const options = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  } as Intl.DateTimeFormatOptions
  return new Date(y, mo - 1, d, h, mi).toLocaleString(locale, options)
}
