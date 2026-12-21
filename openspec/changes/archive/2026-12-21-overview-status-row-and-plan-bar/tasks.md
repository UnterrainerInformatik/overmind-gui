## 1. Status row without the clock

- [x] 1.1 Remove `KioskClockPanel` from `KioskOverview.vue` (template, import, registration) and delete `src/components/KioskClockPanel.vue`
- [x] 1.2 Remove the clock's `tokens-allow` exceptions: run `scripts/check-tokens.js`, drop entries of the baseline that no longer exist
- [x] 1.3 Status row from 600 px on: weather, waste, power, water in one row; the power panel takes the remaining width (`flex: 1 1 350px`, no maximum width), the others keep theirs
- [x] 1.4 Status grid below 600 px: waste and water side by side, weather and power over both columns; no empty cell

## 2. Sunblocker in "Häufig"

- [x] 2.1 Move the Sunblocker `KioskPlanPanel` into the grid of "Häufig" as last tile (`kiosk-overview-span-2`, `compact`), remove `maxWidth` from its item and the `.kiosk-overview-sunblocker` styles of the navigation row (both breakpoints)
- [x] 2.2 Shorten `descriptionActive` to `„Terrassentüre auf“ nicht vergessen`; make label and hint fit the 78 px tile (hint on at most two lines of 12 px, place reserved while off)
- [x] 2.3 Navigation row: tiles share the width equally, settings button at the end; check 760 px and below (row wraps, Sunblocker spans two of four columns in "Häufig")

## 3. Energy panel

- [x] 3.1 Extend `powerData` in `KioskOverview.vue`: `role` (`source` / `consumer`) and a name key per cell; add the i18n texts (de-AT, en-US): cell names, "Bezug", "Einspeisung", "lädt", "entlädt", the six consumer group names
- [x] 3.2 Add the direction word to the result of `powerBar()` (or a function beside it) from the same sign evaluation; none at 0 W, without samples or without `drawWhen`; unit tests in `tests/unit/powerBar.test.js`
- [x] 3.3 Rebuild the front face of `KioskPowerPanel.vue` after design D3 and the mock: source row (icon, name, direction word, value 20 px, bottom bar; battery with percentage, direction line and six segments), consumer row (icon, value 16 px, bottom bar, dimmed at 0 W); plain elements instead of `v-progress-linear`
- [x] 3.4 Colours from tokens: supply green and draw orange as today, one token for the consumer bars; add what is missing to `src/styles/tokens/_colors.scss` and `src/utils/tokens.ts`; no literal colours left in the panel except the state-of-charge scale
- [x] 3.5 Cells as buttons with accessible names (name, direction word, value, state of charge), focus ring, Enter and Space; tap flips to the details as before; subscriptions, `detailApps` and clean-up stay untouched
- [x] 3.6 Back face: fits the new panel size (no fixed 340 px width, no negative margin), same content
- [x] 3.7 The panel keeps its size while values, direction words and the details change; stretches to the row's height

## 4. Plan page header

- [x] 4.1 `App.vue`: one computed header height (plan page from 600 px width: 88, other pages with a header: 48, overview: 0) for `--kiosk-header-height` and as prop of `KioskPageHeader`; `KioskPageHeader` uses it for the app bar and for back button and settings button
- [x] 4.2 `PlanMinimap.vue`: 108 x 88 px in the high header, 60 x 48 px below 600 px; picture and region overlay scale with it; update the comments that name 60 x 48
- [x] 4.3 `KioskToolButton` / `PlanToolBar`: stacked form (icon above name, 72 px high, at least 64 px wide) in the high header, also for the Audio tools and "Details"; the hidden measurement row measures the stacked form; icon-only fallback stays
- [x] 4.4 Check everything that reads `--kiosk-header-height` on the plan page (`PlanAudioLayer`, sticky rows) and the fit of the region Haus: measured, not computed from 48

## 5. Verification (headless Puppeteer against `npm run serve`, every non-GET request aborted)

- [x] 5.1 `npm run lint`, `npm run test:unit`, `scripts/check-tokens.js`, `npm run build`
- [x] 5.2 Overview at 1024 x 600: four status panels in one row over the content width, no clock, Sunblocker last tile of "Häufig", navigation row without it, nothing scrolls; screenshot
- [x] 5.3 Energy panel with stubbed values in the page (import, feed-in, charging, discharging, 0 W, no samples, above maximum): words, colours, sides, percentages and segments as specified; cell sizes at least 44 x 44; panel size stable; flip to details and back
- [x] 5.4 Sunblocker on (stubbed plan state): accent colours, hint fully visible on two lines, tile as high as its neighbours; off: blue, same label position
- [x] 5.5 Overview at 390 x 844 and at 700 px width: order, widths, no value cut, no sideways scroll
- [x] 5.6 Plan page at 1024 x 600, tools Licht, Fenster / Klima and Audio, views Haus, Pool-Garten and site overview, debug mode on and off: header 88 px, minimap 108 x 88, every tool with its name, house plan as wide as the content area, nothing scrolls; measure the minimap's region sizes; screenshots
- [x] 5.7 Plan page at 1020 x 590 (real tablet) and at 640 px width: nothing scrolls, icon-only fallback works; at 390 x 844: header 48 px, minimap 60 x 48, tool row as before
- [x] 5.8 Another page with a header (Personen) at 1024 x 600: header 48 px, content directly below; switch plan → Personen → plan without a layout jump inside a page
- [x] 5.9 Tap targets of the minimap in the real page: a tap on each region opens it, a tap on the current region opens the site overview

## 6. Wrap-up

- [x] 6.1 Put the screenshots of 5.2 and 5.6 into `ai/screens/overview-status-row-and-plan-bar/` and show them to the user before archiving
- [ ] 6.2 Still open from `kiosk-power-panel-direction`, not part of this change: check the battery sign at appliance 177 on a sunny day (its task 1.2); the words "lädt" / "entlädt" depend on it
