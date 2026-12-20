## Context

See proposal.md for the motivation. What shapes the approach:

- Vue 2 with Vuetify 2. The theme is in `src/plugins/vuetify.ts` with ten colours per theme
  (`primary`, `accent`, `secondary`, `success`, `info`, `warning`, `error`, `on`, `off`,
  `disabled`). `options.customProperties` is off, so the theme colours are not available as CSS
  variables. Templates use the theme colours as classes (`class="on"`, `color="off"`) and Material
  colour names (`red`, `teal darken-1`, `grey darken-3`; `white` alone 105 times).
- Global styles are emitted once from `App.vue` (`styles/kiosk.scss`, `styles/controls.scss`);
  `_colors.scss` and `_fonts.scss` are prepended to every component by `vue.config.js` and hold two
  Sass variables.
- The plans draw on a canvas (`Floorplan.vue`: `colorOn`, `colorOff`, `colorMiddle`,
  `colorError`, `colorGrey`) and partly in the template (avatars with `color="red"`,
  `CLIMATE_CARD_HEX`). `overmindUtils.getClimateColor` returns Material class names.
- The info bar already has a specified severity palette (`$kiosk-info-colors` in `_kiosk.scss`,
  capability `kiosk-info-bar`); its colours pass the contrast rules.
- The dark red background of `.sse-disconnected` is wanted and stays.
- Constraints from the user: tablet 1024x600 first; info bar and audio bar keep their height; the
  start page tiles and the power panel keep their content.
- Number of hot spots: `Floorplan.vue` (25 hex literals, 19 `!important`, 22 inline styles),
  `AudioPlanMap.vue` (18), `KioskMultiStatePanel.vue` (9), `PlanRegionOverlay.vue` (8),
  `PlanAudioLayer.vue` (7); 20 `$vuetify.theme.dark` branches in 9 files.

## Goals / Non-Goals

**Goals:**

- One source for colours, text sizes, spacing, radii, shadows and layers, usable from templates,
  scoped styles and canvas code alike.
- Zero axe contrast failures on all pages at 1024x600, 390x844 and 1920x1080.
- A migration that can be done page by page with the app working after every step.

**Non-Goals:**

- No layout changes: no element moves, no page gets a new structure (that is proposal 3 and 4).
- No change to the temperature colour scale, the lamp colour picker, placeholder covers and album
  tints (data colours).
- The staleness wording and colours of the weather panel and of `KioskCameras` ("Zuletzt
  erreichbar" by age) stay for proposal 3; here only their contrast is fixed.
- No Vuetify upgrade, no new dependency, no CSS-in-JS.
- `!important` and inline styles are not hunted to zero; they go where a token replaces them.
  Inline styles that carry computed positions (plan elements) stay.

## Decisions

### D1: CSS custom properties are the tokens; the Vuetify theme feeds the state colours

Tokens are CSS custom properties on `:root`, in new files under `src/styles/tokens/` (`_colors`,
`_type`, `_space`, `_layers`), emitted once from `App.vue` like `kiosk.scss`. Names:
`--c-<name>` for colours, `--fs-<step>`, `--sp-<n>`, `--radius-<s|m|l|full>`, `--shadow-<1..3>`,
`--z-<level>`.

Vuetify's `customProperties: true` is switched on, so `--v-on-base` and the others exist. The
semantic names Vuetify needs for its own components (`primary`, `accent`, `success`, `info`,
`warning`, `error`, `on`, `off`) keep living in the theme object; `--c-on`, `--c-ok` and so on
point to them (`--c-on: var(--v-on-base)`). The colours Vuetify does not know (surfaces, text
levels, border, offline, climate modes) are defined directly as custom properties. That way
`class="on"` and `color="error"` in templates keep working and stay in step with the tokens.

Alternatives: Sass variables only (not readable from canvas code, no runtime source for the token
page); everything in the Vuetify theme (Vuetify generates lighten/darken variants per colour and
cannot express text levels or radii).

### D2: The palette (starting values, checked on the tablet before roll-out)

Computed contrast in brackets. The values are fixed by the token page and a look at the wall
tablet in task group 2; hue and role are decided here, the last digit is not.

| Token | Value | Use and contrast |
|---|---|---|
| `--c-bg` | `#121212` | page |
| `--c-surface-1` | `#1E1E1E` | tiles, cards, rows |
| `--c-surface-2` | `#2A2A2A` | dialogs, menus, raised cards |
| `--c-surface-3` | `#3A3A3A` | selected, chips, hover (today's `primary`) |
| `--c-text-high` | `#FFFFFF` at 87 % | main text on surfaces |
| `--c-text-on-fill` | `#FFFFFF` | text and icons on a state fill (on, off, ok, error, info, offline, climate, filled accent) |
| `--c-text-medium` | `#BDBDBD` | secondary text (6.1:1 on surface-3, 10:1 on bg) |
| `--c-text-disabled` | `#8A8A8A` | disabled only |
| `--c-border` | `#8A8A8A` | control edges (5.4:1 on bg, 4.2:1 on surface-2) |
| `--c-accent` | `#4DB6AC` | icons and marks (5.9:1 on surface-2); filled accent stays `#004d40` with white text (9.8:1) |
| `--c-on` | `#707000` | on fill, white text 5.2:1; edge against bg 3.6:1 |
| `--c-off` | `#2447A8` | off fill, white text 8.3:1; with a 1 px lighter edge (`--c-off-edge`, about `#5C7CE0`) for 3:1 against bg |
| `--c-ok` | `#2E7D32` | white text 5.1:1 |
| `--c-warning` | `#FFB300` | dark text 11.7:1 |
| `--c-error` | `#D50000` | white text 5.5:1 |
| `--c-info` | `#37474F` | white text 9.7:1 |
| `--c-offline` | `#616161` | white text and symbol 6.2:1; 3:1 against bg |
| `--c-heat` / `--c-cool` / `--c-neutral` | `#B85400` / `#1565C0` / `#00796B` | climate fills, white text 4.9 / 5.8 / 5.3:1 |
| `--c-ok-text` / `--c-error-text` / `--c-warning-text` / `--c-info-text` | `#66BB6A` / `#FF8A80` / `#FFB300` / `#64B5F6` | coloured text and icons on surfaces (at least 4.8:1 on surface-2) |

- ok, warning, error and info are the info bar's colours, so a severity looks the same in the bar
  and on a page. `_kiosk.scss` takes them from the tokens.
- Yellow and blue stay as hues (the specs `kiosk-overview-tiles` and `multi-state-button` name
  them, and the family reads them without thinking). Only the blue gets lighter.
- On a state fill only `--c-text-on-fill` (full white) is used. The contrast values of the fills
  above are for full white; `--c-text-high` (87 %) misses 4.5:1 on the on, ok, error, heat and
  neutral fills (4.1 to 4.4:1), and `--c-text-medium` fails there too. The grey caption on the off
  tile becomes on-fill text in the smaller size. (Found by the token overview and decided by the
  user on 2026-12-20, together with the lighter `--c-error-text`, which had 4.2:1 on surface-3.)
- `primary` becomes `--c-surface-3`'s value and `secondary` becomes the border grey: they keep
  their role as neutral fill and neutral edge instead of being two near-equal greys.
- Fills and text use different tokens for the same meaning (`--c-error` against `--c-error-text`),
  because no single red is both a readable text colour on dark and a fill that carries white text.

Alternative considered: a new, more modern hue pair for on/off. Rejected: it gains nothing for
contrast and costs the people in the house what they know.

### D3: The light theme is removed, not hidden

The `light` block of the theme, the switch in `AppBarMenu`, the `darkTheme` key handling in
`App.vue`, the `dark` parameter of `volumeSliderColors` and `vueUtils`, and every
`$vuetify.theme.dark ? a : b` branch go; the dark arm stays. On start the stored `darkTheme` key is
deleted once. Decided by the user on 2026-12-20.

### D4: Type scale by tokens plus Vuetify's classes

`--fs-12`, `--fs-14`, `--fs-16`, `--fs-20`, `--fs-24`, `--fs-28`. Mapping of what exists: 9, 10,
11 → 12 (or 14 where D5 asks for it); 13 → 14; 15 → 14 or 16 by role; 18 → 20; 22 → 24; 26 → 28;
`xx-small`, `0.8125rem`, `1.17em`, `1.25rem` → the nearest step. Vuetify's own sizes inside
buttons and inputs stay. `text-caption` (12 px) and `text-overline` remain legal where they sit
on secondary text. The overview clock keeps its tile-fitted size.

### D5: 14 px on the plans without overlaps

The plan labels are the tight spot: up to 38 labels on the Fenster / Klima plan at 1024x600 in
9 to 12 px. Order of means: (1) values keep 14 px, the unit drops to 12 px; (2) a label that
repeats what the symbol and position already say (the room name on a window contact) is dropped
on the house view and stays in the detail dialog and in the floor view; (3) a remaining collision
is solved by the label's anchor (`iconPos` anchor of `floorplan-icon-anchor`), not by size. The
check is a Puppeteer script that takes the bounding boxes of all labels per tool and region and
reports overlaps and sizes below 14 px.

Alternative: scale labels with the map zoom. Rejected: at the house view, which is the one used
most, they would stay small.

### D6: Second cue per state

- **Switch tiles (overview, `KioskPanel`, `KioskMultiStatePanel`):** the round icon is filled when
  on and outlined when off. No word is added; the tiles have no room and the label is the action.
- **Lights and plugs on the plan:** on = filled circle with the device symbol, off = outlined
  circle (2 px edge in `--c-off-edge`, off fill) with the symbol. The canvas room fill keeps its
  colour; the cue is on the marker.
- **Window contacts:** the existing open / tilted / closed icons already differ; only checked.
- **Climate cards and heat pump:** the mode icon exists; the fill moves to `--c-heat`, `--c-cool`,
  `--c-neutral`. Room fills of the climate plan are named in the status row (already required by
  `kiosk-plan-tools`; missing entries are added).
- **Status (ok / warning / error):** every coloured status text or chip gets its icon
  (`check_circle`, `warning`, `error`) if it has none.
- **Not reachable:** avatar in `--c-offline` with a white `link_off` icon and a 1 px edge in
  `--c-border`, replacing `color="red"` + `bolt`. The same pair in the classic rows
  (`AppliancePanel`, `WindowContactPanel`) and on tiles. `colorError` of the canvas becomes the
  offline colour for unreachable devices; red stays for the flood card, the heat pump alarm and the
  alarm frame of a region.

The greyscale scenarios are checked with a Puppeteer screenshot under
`filter: grayscale(1)` on `html`.

### D7: Canvas and script code read tokens through one helper

`src/utils/tokens.ts` exports `token(name)`, which reads `getComputedStyle(documentElement)` once
per name and caches it. `Floorplan.vue`, `AudioPlanMap.vue`, `PlanAudioLayer.vue` and
`overmindUtils` use it instead of hex literals and `theme.currentTheme`. `getClimateColor` returns
a token name; `CLIMATE_CARD_HEX` goes. No theme switch exists any more, so the cache never has to
be cleared.

### D8: Layers

| Token | Value | Who |
|---|---|---|
| `--z-content` | 0 | default |
| `--z-raised` | 10 | markers, labels, overlays inside a plan or panel |
| `--z-fixed` | 100 | page header, back button, settings button, timeline |
| `--z-bar` | 200 | info bar, audio bar |
| `--z-menu` | 300 | menus, tooltips |
| `--z-dialog` | 400 | dialogs and their overlay |
| `--z-notice` | 500 | connection recovery |
| `--z-alarm` | 600 | alarm frame, arming countdown |

Vuetify sets its own z-index for dialogs (202 and up), menus (8) and the app bar (5) and counts
dialogs up as they stack. Its values are not rewritten; the tokens are placed around them where
that works and the explicit `z-index` props (`AppBarMenu` 900/1000, `KioskSettingsMenu` 1500) and
the fixed parts (info bar 2000, countdown 2001, recovery 1000) move to the tokens. Where Vuetify's
own stacking makes a token value impossible (a menu opened from inside a dialog must be above that
dialog), Vuetify wins and the case is noted in `_layers.scss`. The info bar stays above dialogs as
today (`_kiosk.scss` lays dialogs out below it), so it does not need a higher level than
`--z-bar` there; this is verified, not assumed. Numbers inside one component that only order its
own parts (1, 2, 3, 5) may stay as plain numbers below 10.

### D9: Spacing, radius, elevation

`--sp-1` to `--sp-6` = 4, 8, 12, 16, 24, 32 px (Vuetify's spacing helpers `pa-1`… are the same
grid and stay in templates). `--radius-s` 4 px (chips, inputs), `--radius-m` 8 px (tiles, rows,
cards), `--radius-l` 12 px (dialogs), `--radius-full` (circles, pills). Existing 1, 2, 3 → s or
none; 6, 8, 10 → m; 18 → l or full by shape. `--shadow-1..3` map to Vuetify's elevations 2, 6
and 12. Vuetify's `$border-radius-root` is not rebuilt (it would need the Sass variables pipeline
of `vuetify-loader` for a few px); cards and dialogs get their radius by one global rule each.

### D10: Token overview replaces the colour test page

`ColorTest.vue` (route `/app/colortest`, reached by address only) is rewritten to render the
tokens from a list in `src/utils/tokens.ts` (name, role, the pairs it is used in). Contrast is
computed in the page from the live values (WCAG relative luminance), so the page cannot disagree
with what is shipped. It is the first thing built after the token files, and the user looks at it
on the tablet before the roll-out starts.

### D11: Roll-out in slices, guarded by a script

Order: tokens and theme → token page → look on the tablet → shared styles and the light-theme
removal → overview and kiosk panels → plans → audio parts → classic pages → the rest. After each
slice: lint, build, and `scripts/check-tokens` (a small Node script) that counts hex and `rgb()`
literals, `font-size` values outside the scale, `z-index` numbers of 10 and above and
`$vuetify.theme.dark` outside the allowed files, and fails when a count rises. The allow-list
holds the data colours (temperature scale, covers, album tints, colour picker) and the token
files. The axe run of the review is repeated per slice with all backend requests mocked (the live
backend hangs after about 35 overview loads) and writes blocked.

## Risks / Trade-offs

- [14 px labels do not fit on the house view] → D5's order of means; the overlap script decides,
  and dropped labels stay in the dialog. If a tool still collides, the affected labels are listed
  for the user instead of being shrunk.
- [A lighter blue changes the look the family knows] → hue stays; the token page and one look at
  the tablet come before the roll-out, and the value is one line to change.
- [`customProperties: true` changes how Vuetify emits theme styles] → it is Vuetify 2's supported
  switch; checked first in the slice that introduces it, on the oldest browser in use (the wall
  tablet's WebView), since custom properties must work there.
- [Layer tokens fight Vuetify's stacking] → Vuetify's own values stay; only explicit numbers move;
  each alarm / dialog / menu combination of the spec is clicked through in Puppeteer.
- [Wide diff over about 50 files] → slices that build and run on their own; no behaviour change
  inside a slice except the visible colour, size and marker changes of the specs.
- [Offline grey is less striking than the red bolt] → intended: not reachable is not an alarm. The
  status row still counts "nicht erreichbar", and the marker keeps 3:1 against the map.
- [axe cannot judge text over images or canvas] → the plan labels are checked by computed colours
  against the map's fill colours in the overlap script; text on covers keeps its scrim.

## Migration Plan

1. Ships as one change through the normal pipeline (push to master). No backend step.
2. Browsers with a stored light theme come up dark; the old key is deleted.
3. Rollback is a revert of the commit; no stored data depends on the change.
