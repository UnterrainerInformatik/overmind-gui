/**
 * The build time of a server module as the System content shows it (openspec
 * change `refine-kiosk-audio-and-chrome`, D11): in local time and the date and
 * time notation of the locale ("20.12.2026 16:13"), never the raw ISO text.
 * The module reports an ISO time with its zone (`2026-12-20T15:13:46Z`), so
 * it is read as it is, not with the "add Z" rule for the backend's datetimes.
 * Null when there is none or it cannot be read: the row then shows the
 * version alone.
 */
export function buildTimeText (value: unknown, locale: string, timeZone?: string): string | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null
  }
  const date = new Date(value.trim())
  if (Number.isNaN(date.getTime())) {
    return null
  }
  const day = date.toLocaleDateString(locale, { year: 'numeric', month: '2-digit', day: '2-digit', timeZone })
  const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone })
  return `${day} ${time}`
}
