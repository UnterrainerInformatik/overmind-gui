/**
 * Names and pictures of audio entries as the kiosk shows them (openspec change
 * `refine-kiosk-audio-and-chrome`). Pure helpers, shared by the bar, the
 * popups and the plan's panels.
 */

/**
 * Music Assistant's own logo, which it hands out as the picture of its
 * built-in playlists (Random, Infinite Mix, Recently played, ...) and of items
 * without a picture of their own. The server passes MA's `proxy_id` on as
 * `/audio/image?path=<proxyId>`; MA derives that id from the image's provider
 * and path, so its logo always has this id (read from the live server on
 * 2026-12-21: every built-in playlist answered it, and the image is the
 * light blue MA house). Should MA ever move its logo, the stand-in shows again
 * as a picture; nothing breaks.
 */
const STAND_IN_PROXY_IDS = [
  '55fac4899e170b4ccae3ea5552da97da61c9ceb46494d1625964e86d8f354368'
]

/** True when `url` is only Music Assistant's stand-in, not a picture of the item. */
export function isStandInImage (url: string | null | undefined): boolean {
  if (!url) {
    return false
  }
  const match = /[?&]path=([^&]+)/.exec(url)
  if (!match) {
    return false
  }
  let id = match[1]
  try {
    id = decodeURIComponent(id)
  } catch (e) {
    // keep it as it came
  }
  return STAND_IN_PROXY_IDS.includes(id)
}

/** The picture of an entry, or null when it has none of its own. */
export function ownImage (url: string | null | undefined): string | null {
  return url && !isStandInImage(url) ? url : null
}

/**
 * A radio station's name as the tile shows it: everything from the first
 * " | " on is dropped ("FM4 | ORF | HQ" -> "FM4"). A name that would be empty
 * stays whole.
 */
export function stationName (name: string | null | undefined): string {
  const full = (name || '').trim()
  const cut = full.indexOf(' | ')
  const short = cut >= 0 ? full.substring(0, cut).trim() : full
  return short !== '' ? short : full
}

/**
 * A speaker's name in its room's Balance or EQ panel, which names the room in
 * its head: the room's name at the start is dropped when a word boundary
 * follows it ("Wohn-Esszimmer (rechts)" -> "Rechts", "Wohn-Esszimmer Sub" ->
 * "Sub"), brackets around the rest go and its first letter is made capital.
 * Any other name, or one that would be empty, is shown whole.
 */
export function speakerLabel (speakerName: string | null | undefined, roomName: string | null | undefined): string {
  const name = (speakerName || '').trim()
  const room = (roomName || '').trim()
  if (room === '' || name.length <= room.length || name.substring(0, room.length).toLowerCase() !== room.toLowerCase()) {
    return name
  }
  const next = name.charAt(room.length)
  if (/[\p{L}\p{N}]/u.test(next)) {
    // "Bad" must not eat the start of "Badezimmer links"
    return name
  }
  let rest = name.substring(room.length).replace(/^[\s\-–·:,]+/, '').trim()
  const bracket = /^\((.*)\)$/.exec(rest)
  if (bracket) {
    rest = bracket[1].trim()
  }
  if (rest === '') {
    return name
  }
  return rest.charAt(0).toLocaleUpperCase('de') + rest.substring(1)
}
