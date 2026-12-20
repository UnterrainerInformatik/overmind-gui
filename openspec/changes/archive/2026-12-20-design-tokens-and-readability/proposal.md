## Why

The UI/UX review of 2026-12-20 found that the look of the GUI is set component by component:
259 colour literals with 108 different hex values against 12 CSS variables, about 15 font sizes
between 9 and 28 px, z-index values from 2 to 2001 spread over the files, 103 `!important` and
74 inline styles. The result is measurable: axe counts 264 contrast failures on Appliances, 32 on
WindowContacts, 14 on KioskCameras and 5 on the overview; the `off` tile (`#000065`) can hardly be
told from the near-black page; 9 to 11 px text stands on the plans and in the lists; and on/off,
the climate modes and "not reachable" are told by colour alone. Contrast, text size and the meaning
of the colours are solved together with the tokens, so that no colour and no size is touched twice.
Proposal 1 (`accessible-controls-and-locale`) left exactly this part open.

## What Changes

- **Colour tokens.** One semantic set of colours, defined once: surface levels, text levels,
  border, accent, on, off, ok / warning / error / info, offline, and the climate modes. Components
  take their colours from this set; the colour literals in components and the per-theme switches
  go step by step, page by page.
- **Dark palette reworked.** The yellow (on) and blue (off) hues stay, because everyone in the
  house knows them; their values change so that an off tile stands out from the page and text on
  both is readable. `primary` and `secondary` stop being two greys that only differ by a shade.
- **BREAKING: the light theme goes** (decided by the user on 2026-12-20). The switch in the
  settings menu of the classic view, the light palette, the stored `darkTheme` setting and the
  light/dark branches in the code are removed. The GUI is dark only.
- **Type scale.** Six text sizes instead of about 15; no text below 12 px; 14 px for everything
  that must be read on the wall tablet at arm's length (labels and values on the plans, tile
  labels, list rows).
- **Spacing, radius, elevation.** One set of corner radii, inner spacings and shadows for tiles,
  rows, chips and dialogs. `!important` and inline styles that only fight Vuetify go where the
  tokens make them unnecessary.
- **Layer scale.** The stacking levels (content, fixed parts, bars, menus, dialogs, alarm) are
  named in one place; components use the names instead of numbers.
- **Contrast.** Text reaches 4.5:1 (large text 3:1), icons that carry meaning and the borders of
  controls reach 3:1, on every page. Typical fixes: the caption on the off tile, the dark green
  "Zuletzt erreichbar" on dark grey, outlined chips that look disabled, the dark red delete icon.
- **State not by colour alone.** On/off, open/tilted, the climate modes and "not reachable" are
  also told by a symbol, a shape or a word. Red is kept for alarms and errors. A device that is
  not reachable is no longer a red circle with a bolt (which reads as a normal power symbol) but
  is shown in the offline colour with its own symbol.
- **Token overview page.** The existing colour test page (`/app/colortest`) becomes the overview
  of all tokens with their contrast values; it is the reference for checks and reviews.

The layout on the 1024x600 tablet, the heights of the info bar and the audio bar, the tiles on the
start page and all values of the power panel stay as they are.

## Capabilities

### New Capabilities

- `design-tokens`: the named sets for colours, text sizes, spacing / radius / elevation and layers,
  the single dark theme, and the token overview page.
- `readable-display`: contrast of text, icons and control borders, minimum text sizes, state shown
  by more than colour, red reserved for alarms and errors, the marker for devices that are not
  reachable.

### Modified Capabilities

- `kiosk-plan-tools`: the status row shows "not reachable" in the offline colour instead of red.
- `floorplan-live-updates`: a device in the error state is drawn with the not-reachable marker
  instead of the red bolt.
- `kiosk-audio-bar`: the volume slider requirement is replaced by one without per-theme colours.
- `kiosk-audiobooks`: the placeholder cover no longer names a light theme.

## Impact

- `src/plugins/vuetify.ts`: one dark theme with the reworked palette, CSS custom properties on,
  light theme removed.
- `src/styles/`: new token files (colours, type, spacing / radius / elevation, layers), emitted
  once from `App.vue`; `_kiosk.scss` and `_controls.scss` take their values from them.
- About 50 components and views with colour literals, font sizes, radii, z-index values,
  `!important` or inline styles; the largest are `Floorplan.vue`, `AudioPlanMap.vue`,
  `KioskMultiStatePanel.vue`, `PlanRegionOverlay.vue`, `PlanAudioLayer.vue`, `AudioEqPanel.vue`,
  `EventTile.vue`, the classic panels (`AppliancePanel`, `WindowContactPanel`, `PlanPanel`,
  `SwitchPanel`, `LastTimeOnlineDisplay`) and `KioskCameras`.
- `src/utils/overmindUtils.ts`, `src/utils/audioVolumeColors.js`, `src/utils/vueUtils.ts`:
  colour helpers lose the light/dark parameter and return tokens.
- `src/components/AppBarMenu.vue`, `src/App.vue`: theme switch and `darkTheme` storage removed.
- `src/views/ColorTest.vue`: becomes the token overview.
- `src/locales/de-AT.json`, `src/locales/en-US.json`: words for states that so far were shown by
  colour only; the theme switch texts go.
- Canvas drawing on the plans reads its colours from the tokens.
- No backend change, no new dependency.
