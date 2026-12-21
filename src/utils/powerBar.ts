/*
 * Maps a reading of a directional energy-panel tile (grid, battery) to one
 * full-width bar: the house either supplies energy to the source (green,
 * growing from the left) or draws from it (orange, growing from the right).
 */

export type DrawWhen = 'positive' | 'negative'
export type PowerDirection = 'supply' | 'draw' | 'none'

// The words a cell shows for its direction (i18n keys, change
// `overview-status-row-and-plan-bar`, D3): grid "Bezug" / "Einspeisung",
// battery "entlädt" / "lädt".
export interface DirectionWords {
  draw: string;
  supply: string;
}

export interface PowerBarConfig {
  drawWhen?: DrawWhen;
  max?: number;
  negativeMax?: number;
  words?: DirectionWords;
}

export interface PowerBar {
  direction: PowerDirection;
  percent: number;
  reverse: boolean;
  color: string;
  // the configured word of `direction`; null without a direction or words
  word: string | null;
}

export const SUPPLY_RGB = [76, 217, 100]
export const DRAW_RGB = [255, 152, 0]
const MIN_ALPHA = 0.3
const MAX_ALPHA = 0.7

export function barColor (rgb: number[], percent: number): string {
  const alpha = MIN_ALPHA + (MAX_ALPHA - MIN_ALPHA) * percent / 100
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.round(alpha * 1000) / 1000})`
}

export function isDirectional (config: PowerBarConfig | null | undefined): boolean {
  return !!config && (config.drawWhen === 'positive' || config.drawWhen === 'negative')
}

export function powerBar (value: number | null | undefined, sampleCount: number, config: PowerBarConfig): PowerBar {
  const empty: PowerBar = { direction: 'none', percent: 0, reverse: false, color: barColor(SUPPLY_RGB, 0), word: null }
  if (!isDirectional(config) || !sampleCount || value == null || isNaN(value) || value === 0) {
    return empty
  }
  const max = value > 0 ? config.max : config.negativeMax
  if (!max || max <= 0) {
    return empty
  }
  const draws = config.drawWhen === 'negative' ? value < 0 : value > 0
  const raw = 100 * Math.abs(value) / max
  const percent = raw > 100 ? 100 : raw
  return {
    direction: draws ? 'draw' : 'supply',
    percent,
    reverse: draws,
    color: barColor(draws ? DRAW_RGB : SUPPLY_RGB, percent),
    word: config.words ? (draws ? config.words.draw : config.words.supply) : null
  }
}
