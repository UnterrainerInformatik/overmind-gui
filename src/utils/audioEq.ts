import { AudioRoom } from '@/utils/webservices/audioService'

/*
 * Helpers for the audio plan popup's EQ tool (openspec change
 * `kiosk-audio-plan-eq-tool`, design D3).
 */

/**
 * Whether the EQ tool marks a room and opens its panel: it has bands or a
 * crossover, or has one that cannot be read right now. A room with `none`
 * (also an older server, which sends no `eq`) has no EQ.
 */
export function hasEq (room: AudioRoom): boolean {
  return room.eq === 'bands' || room.eq === 'crossover' || room.eq === 'unavailable'
}

/** Whether the room's EQ can be read and written right now. */
export function eqReachable (room: AudioRoom): boolean {
  return room.eq === 'bands' || room.eq === 'crossover'
}

/** `31.5`, `80`, `1.25k`, `16k`; with the decimal separator of `locale`. */
export function eqFrequencyLabel (frequency: number, locale = 'en'): string {
  const short = frequency < 1000 ? frequency : frequency / 1000
  const text = short.toLocaleString(locale, { maximumFractionDigits: 2, useGrouping: false })
  return frequency < 1000 ? text : `${text}k`
}

/** The key of a band in a `PUT` body: `"31.5"`, `"16000"`. */
export function eqBandKey (frequency: number): string {
  return String(frequency)
}
