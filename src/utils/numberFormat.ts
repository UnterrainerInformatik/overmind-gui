// Numbers for display in the GUI language (openspec change
// `accessible-controls-and-locale`, design decision 9). No imports, so the unit
// tests load it directly; overmindUtils delegates to it.

/**
 * A number with the decimal separator of `locale` (the GUI language,
 * `$i18n.locale`): `precision` decimals, or with `omitZero` up to `precision`
 * without trailing zeros. `–` for no number. Calculate before formatting: the
 * result is text.
 */
export function formatNumber (value: unknown, precision = 2, omitZero = false, locale = 'de'): string {
  const n = typeof value === 'number' ? value : Number.parseFloat(String(value))
  if (!Number.isFinite(n)) {
    return '–'
  }
  return n.toLocaleString(locale, {
    minimumFractionDigits: omitZero ? 0 : precision,
    maximumFractionDigits: precision,
    useGrouping: false
  })
}

/** A temperature: always one decimal. */
export function formatTemperature (value: unknown, locale = 'de'): string {
  if (value === undefined || value === null) {
    return '–'
  }
  return formatNumber(value, 1, false, locale)
}

/** `0 W`, `850 W`, `1.25 kW` (`1,25 kW` in German); `cap` shows below 1 W as `1 W`. */
export function formatPower (value: number, cap = false, locale = 'de'): string {
  if (value < 0) {
    return '-' + formatPower(-value, cap, locale)
  }
  if (value < 1) {
    return cap ? '1 W' : '0 W'
  }
  const units = ['W', 'kW', 'MW', 'GW', 'TW']
  let power = 0
  while (value >= 1000 && power < units.length - 1) {
    value /= 1000
    power++
  }
  const whole = value % 1 === 0 || value.toFixed(0).length > 1
  return `${formatNumber(value, whole ? 0 : 2, true, locale)} ${units[power]}`
}
