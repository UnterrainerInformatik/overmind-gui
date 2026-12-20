## 1. Tokens and theme

- [x] 1.1 Create `src/styles/tokens/` with `_colors.scss`, `_type.scss`, `_space.scss`, `_layers.scss` (values of design D2, D4, D8, D9) and emit them once from `App.vue`
- [x] 1.2 `src/plugins/vuetify.ts`: switch on `customProperties`, set the reworked dark palette, point the state tokens to the `--v-*` properties; check on the wall tablet's browser that custom properties and the theme work
- [x] 1.3 Add `src/utils/tokens.ts`: `token(name)` with cache, and the token list (name, role, pairs) for the overview page
- [x] 1.4 Add `scripts/check-tokens` (counts colour literals, off-scale font sizes, z-index numbers of 10 and above, theme branches; allow-list for data colours) and record the baseline counts
  (baseline 2026-12-20 in `scripts/check-tokens.baseline.json`: colour 302, font 55, layer 10, theme 28; `npm run check:tokens`)

## 2. Token overview and look on the tablet

- [x] 2.1 Rewrite `ColorTest.vue` as the token overview: colours with name, value and computed contrast per pair (failing pairs marked), text sizes, radii, spacing, shadows, layers
- [x] 2.2 Screenshot the overview and a preview of on / off / offline tiles at 1024x600 and show them to the user; adjust the palette values where the user asks, before the roll-out starts

## 3. Light theme removal

- [x] 3.1 Remove the `light` theme block, the theme switch in `AppBarMenu.vue`, the `darkTheme` handling in `App.vue` (delete the stored key once) and the switch texts in both locale files
- [x] 3.2 Remove every `$vuetify.theme.dark` branch (keep the dark arm) and the `dark` parameters of `volumeSliderColors` and `vueUtils`; adjust their 9 callers

## 4. Shared styles

- [x] 4.1 `_kiosk.scss` and `_controls.scss`: take severity colours, the water pulse, the focus ring and sizes from the tokens
- [x] 4.2 Global rules for the radius of cards, tiles, rows, chips and dialogs and for dialog head spacing; remove the per-component radii and the `!important` they made necessary
- [x] 4.3 Move the explicit layer numbers to the layer tokens (`KioskInfoBar`, `KioskArmingCountdown`, `ConnectionRecovery`, `AppBarMenu`, `KioskSettingsMenu`, `KioskAudio`, `EventsTimeline`, back and settings buttons); note the Vuetify exceptions in `_layers.scss`
- [x] 4.4 Puppeteer: alarm over an open dialog, dialog over the audio bar with the info bar visible, settings menu over header and bars

## 5. Overview and kiosk panels

- [x] 5.1 `KioskPanel`, `KioskMultiStatePanel`, `KioskLinkPanel`, `KioskPlanPanel`, `KioskToolButton`: colours, sizes and radii from tokens; filled icon when on, outlined when off; off tile with its edge; only on-fill text (full white) on state fills
- [x] 5.2 Status panels of the overview (clock, weather, waste, water meter, power panel): colours and text sizes from tokens, no value or layout change on the power panel
- [x] 5.3 `KioskPageHeader`, `KioskInfoBar`, `KioskSettingsMenu`, `KioskArmingCountdown`: tokens
- [x] 5.4 Check at 1024x600: overview unchanged in layout (tile positions and sizes equal to before), axe without contrast failures, greyscale screenshot tells on from off

## 6. Plans

- [x] 6.1 `Floorplan.vue`: canvas colours and template colours through `token()`; remove `CLIMATE_CARD_HEX`; `getClimateColor` and `heatPumpColorOf` return tokens (`--c-heat`, `--c-cool`, `--c-neutral`)
- [x] 6.2 Not-reachable marker: offline colour with `link_off` and edge instead of the red avatar with `bolt`; status row dot in the offline colour; red left only for flood card, heat pump alarm and alarm frames
- [x] 6.3 On / off markers of lights and plugs: filled against outlined
- [x] 6.4 Plan text to the scale: values 14 px, units 12 px, labels 14 px; drop repeating labels on the house view, solve remaining collisions by anchor (design D5)
  (no repeating labels on the house view; one new collision, heat pump card x battery of the contact at the left edge of Fenster / Klima by 4x10 px, listed for the user: its fix is an `iconPos` anchor, a backend write; the 4 plug and 1 contact marker overlaps existed before)
- [x] 6.5 Status row: add the missing entries so that every room fill colour of Fenster / Klima is named
- [x] 6.6 `PlanRegionOverlay`, `PlanAudioLayer`, `AudioPlanMap`, the plan dialogs (heat pump, climate, detail): tokens for colours, sizes, radii
- [x] 6.7 Puppeteer overlap script: per tool and region at 1024x600, all label boxes, no overlap, none below 14 px, label colour against the map fill at least 4.5:1; greyscale screenshots of Licht and Fenster / Klima

## 7. Audio parts

- [x] 7.1 `KioskAudioBar`, `AudioListRow`, `AudioCoverTile`, `AudioThumb`, `AudioStreamChip`, `AudioLibrarySearch`, `AudioPlaylistTracks`, `AudioBooksDialog`: tokens; data colours (covers, tints) stay and go on the allow-list
- [x] 7.2 `AudioEqPanel`, `AudioBalancePanel`: tokens; slider colours without theme parameter
- [x] 7.3 Check the audio bar height (60 px) and the popups at 1024x600, axe on bar and popups

## 8. Classic pages and the rest

- [x] 8.1 `AppliancePanel`, `WindowContactPanel`, `SwitchPanel`, `PlanPanel`, `LastTimeOnlineDisplay`, `BatteryIndicator`: tokens; timestamps and ids at least 12 px, main line 14 px; not-reachable pair of colour and symbol; status texts with icon
- [x] 8.2 `KioskCameras`, `KioskMigrations`, `KioskPersonen*`, `EventTile`, `EventsTimeline`, `EventMediaDialog`, camera dialogs and assistant, `VideoStream*`: tokens; "Zuletzt erreichbar" readable (contrast only), delete icons at 3:1, outlined chips with border and text from tokens
- [x] 8.3 `NavDrawer`, `AppBarMenu`, `App.vue`, `Snackbar`, `ConnectionRecovery`, remaining views: tokens; replace Material colour class names (`grey darken-3`, `red`, …) by token classes where they carry meaning

## 9. Verification

- [x] 9.1 `scripts/check-tokens`: no colour literal, off-scale font size, layer number or theme branch outside the allow-list; add the script to `npm run lint` or the pipeline
- [x] 9.2 axe on all 18 pages at 1024x600, 390x844 and 1920x1080 with all backend requests mocked: no contrast failure
- [x] 9.3 Computed font sizes on all pages: only the scale (plus the named exceptions), nothing below 12 px
- [x] 9.4 Before/after screenshots of the overview and of each plan tool at 1024x600: same layout, info bar and audio bar heights unchanged
- [x] 9.5 `npm run lint`, `npm run build`, `openspec validate design-tokens-and-readability --strict`
