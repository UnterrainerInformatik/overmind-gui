// Design tokens for script and canvas code (openspec change
// `design-tokens-and-readability`, design D7). The tokens are CSS custom
// properties on :root (src/styles/tokens/); `token()` reads the computed
// value once per name and caches it. There is only one theme, so the cache
// never has to be cleared.

const cache: Record<string, string> = {}

/** The computed value of a token, e.g. `token('--c-on')` → `#707000`. */
export function token (name: string): string {
  const key = name.startsWith('--') ? name : '--' + name
  const hit = cache[key]
  if (hit !== undefined) {
    return hit
  }
  const value = getComputedStyle(document.documentElement).getPropertyValue(key).trim()
  // Not cached while empty: the theme stylesheet may not be in yet.
  if (value) {
    cache[key] = value
  }
  return value
}

/** `var(--name)` for inline styles and props that take a CSS colour. */
export function cssVar (name: string): string {
  return 'var(' + (name.startsWith('--') ? name : '--' + name) + ')'
}

export interface ColorToken {
  name: string;
  role: string;
  /** Text tokens shown on this colour when it is a fill. */
  textOn?: string[];
  /** Surface tokens this colour is shown on when it is text, an icon or an edge. */
  shownOn?: string[];
  /** Minimum contrast for `shownOn`: 4.5 for text, 3 for icons and edges. */
  min?: number;
}

const SURFACES = ['--c-bg', '--c-surface-1', '--c-surface-2', '--c-surface-3']

/** The colour tokens with their role and the pairs they are used in. */
export const COLOR_TOKENS: ColorToken[] = [
  { name: '--c-bg', role: 'Seite' },
  { name: '--c-surface-1', role: 'Kacheln, Karten, Zeilen', textOn: ['--c-text-high', '--c-text-medium'] },
  { name: '--c-surface-2', role: 'Dialoge, Menüs, gehobene Karten', textOn: ['--c-text-high', '--c-text-medium'] },
  { name: '--c-surface-3', role: 'Ausgewählt, Chips, Hover', textOn: ['--c-text-high', '--c-text-medium'] },
  { name: '--c-text-high', role: 'Haupttext', shownOn: SURFACES, min: 4.5 },
  { name: '--c-text-medium', role: 'Nebentext', shownOn: SURFACES, min: 4.5 },
  { name: '--c-text-on-fill', role: 'Text und Icons auf Zustandsfüllungen' },
  { name: '--c-text-disabled', role: 'Nur deaktiviert', shownOn: SURFACES },
  { name: '--c-border', role: 'Kanten von Bedienelementen', shownOn: SURFACES, min: 3 },
  { name: '--c-focus', role: 'Fokusring (Tastatur)', shownOn: SURFACES, min: 3 },
  { name: '--c-accent', role: 'Akzent für Icons und Marken', shownOn: SURFACES, min: 3 },
  { name: '--c-accent-fill', role: 'Gefüllter Akzent', textOn: ['--c-text-on-fill'] },
  { name: '--c-accent-dark', role: 'Dunkle Akzentfüllung (Urlaub, Sunblocker aktiv)', textOn: ['--c-text-on-fill'] },
  { name: '--c-selected', role: 'Gewähltes Werkzeug', textOn: ['--c-text-on-fill'] },
  { name: '--c-highlight', role: 'Icons der Link-Kacheln, Lautstärkeregler', shownOn: SURFACES, min: 3 },
  { name: '--c-filter', role: 'Suchfilter, Interpreten', shownOn: SURFACES, min: 3 },
  { name: '--c-album', role: 'Alben in der Suche', shownOn: SURFACES, min: 3 },
  { name: '--c-label-bg', role: 'Helles Etikett auf der Karte', textOn: ['--c-text-on-light'] },
  { name: '--c-scrim', role: 'Dunkles Etikett auf der Karte', textOn: ['--c-text-on-fill'] },
  { name: '--c-divider', role: 'Trennlinien (keine Bedienkante)' },
  { name: '--c-shade-1', role: 'Abdunkelung über einer Füllung' },
  { name: '--c-hover', role: 'Hover-Überlagerung' },
  { name: '--c-pressed', role: 'Gedrückt-Überlagerung' },
  { name: '--c-on', role: 'An (Füllung)', textOn: ['--c-text-on-fill'], shownOn: ['--c-bg'], min: 3 },
  { name: '--c-on-strong', role: 'Gefülltes Zustandssymbol auf An', textOn: ['--c-text-on-fill'] },
  { name: '--c-on-edge', role: 'Kante der aktiven Taste einer Mehrfachzeile', shownOn: ['--c-bg', '--c-surface-1'], min: 3 },
  { name: '--c-off', role: 'Aus (Füllung)', textOn: ['--c-text-on-fill'] },
  { name: '--c-off-edge', role: 'Kante der Aus-Kachel', shownOn: ['--c-bg', '--c-surface-1'], min: 3 },
  { name: '--c-offline', role: 'Nicht erreichbar', textOn: ['--c-text-on-fill'], shownOn: ['--c-bg'], min: 3 },
  { name: '--c-ok', role: 'OK (Füllung)', textOn: ['--c-text-on-fill'] },
  { name: '--c-warning', role: 'Warnung (Füllung)', textOn: ['--c-text-on-light'] },
  { name: '--c-error', role: 'Fehler, Alarm (Füllung)', textOn: ['--c-text-on-fill'] },
  { name: '--c-info', role: 'Info (Füllung)', textOn: ['--c-text-on-fill'] },
  { name: '--c-ok-text', role: 'OK als Text / Icon', shownOn: SURFACES, min: 4.5 },
  { name: '--c-warning-text', role: 'Warnung als Text / Icon', shownOn: SURFACES, min: 4.5 },
  { name: '--c-error-text', role: 'Fehler als Text / Icon', shownOn: SURFACES, min: 4.5 },
  { name: '--c-info-text', role: 'Info als Text / Icon', shownOn: SURFACES, min: 4.5 },
  { name: '--c-open', role: 'Fenster offen (Kartenfüllung)' },
  { name: '--c-tilted', role: 'Fenster gekippt (Kartenfüllung)' },
  { name: '--c-power-supply', role: 'Energie: liefern (Einspeisung, Laden, PV)', shownOn: SURFACES, min: 3 },
  { name: '--c-power-draw', role: 'Energie: beziehen (Netzbezug, Entladen)', shownOn: SURFACES, min: 3 },
  { name: '--c-power-use', role: 'Energie: Verbraucher-Gruppen', shownOn: SURFACES, min: 3 },
  { name: '--c-heat', role: 'Klima heizt', textOn: ['--c-text-on-fill'] },
  { name: '--c-cool', role: 'Klima kühlt', textOn: ['--c-text-on-fill'] },
  { name: '--c-neutral', role: 'Klima neutral / Lüften', textOn: ['--c-text-on-fill'] }
]

export const TYPE_TOKENS = ['--fs-12', '--fs-14', '--fs-16', '--fs-20', '--fs-24', '--fs-28']
export const SPACE_TOKENS = ['--sp-1', '--sp-2', '--sp-3', '--sp-4', '--sp-5', '--sp-6']
export const RADIUS_TOKENS = ['--radius-s', '--radius-m', '--radius-l', '--radius-full']
export const SHADOW_TOKENS = ['--shadow-1', '--shadow-2', '--shadow-3']
export const LAYER_TOKENS = ['--z-content', '--z-raised', '--z-fixed', '--z-bar', '--z-menu', '--z-dialog', '--z-notice', '--z-alarm']

type Rgba = [number, number, number, number]

/** Parses `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()` and `rgba()`. */
export function parseColor (value: string): Rgba | null {
  const v = value.trim().toLowerCase()
  let m = v.match(/^#([0-9a-f]{3})$/)
  if (m) {
    const [r, g, b] = m[1].split('').map(c => parseInt(c + c, 16))
    return [r, g, b, 1]
  }
  m = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/)
  if (m) {
    const n = parseInt(m[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, m[2] ? parseInt(m[2], 16) / 255 : 1]
  }
  m = v.match(/^rgba?\(([^)]+)\)$/)
  if (m) {
    const p = m[1].split(',').map(x => parseFloat(x))
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
  }
  return null
}

function luminance ([r, g, b]: Rgba): number {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

/** WCAG contrast of a (possibly translucent) foreground over an opaque background. */
export function contrast (fg: string, bg: string): number | null {
  const f = parseColor(fg)
  const b = parseColor(bg)
  if (!f || !b) {
    return null
  }
  const a = f[3]
  const mixed: Rgba = [f[0] * a + b[0] * (1 - a), f[1] * a + b[1] * (1 - a), f[2] * a + b[2] * (1 - a), 1]
  const l1 = luminance(mixed)
  const l2 = luminance(b)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

/**
 * A colour for canvas and inline styles from a token spec: `--c-on` or, with
 * an alpha, `--c-on/0.6`. Anything else (`transparent`, a data colour) is
 * returned as it is.
 */
export function mapColor (spec: string | undefined | null): string {
  if (!spec || !spec.startsWith('--')) {
    return spec || 'transparent'
  }
  const [name, alpha] = spec.split('/')
  const value = token(name)
  if (alpha === undefined) {
    return value
  }
  const c = parseColor(value)
  if (!c) {
    return value
  }
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${parseFloat(alpha) * c[3]})`
}
