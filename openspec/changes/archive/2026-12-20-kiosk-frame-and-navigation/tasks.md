## 1. Kiosk frame from the route

- [x] 1.1 Add `meta: { kiosk: true }` to all 14 kiosk routes in `src/router/index.ts`, with `back: 'kioskPersonen'` on Personen management, events and archive
- [x] 1.2 Compute `kioskMode` in `App.vue` from `$route.meta.kiosk`; remove state, mutation, action and getter `kioskMode` from `src/store/gui/index.ts`
- [x] 1.3 Remove the `kioskMode` mapping and the `kioskMode(true)` call from the ten views that have them, and the "sticky" comments from the four that rely on it
- [x] 1.4 Mount the app in `router.onReady` in `src/main.ts`; check that a chunk load error on the first page still reaches connection recovery

## 2. Debug mode

- [x] 2.1 Add `src/utils/debugMode.ts` (observable state, `applyDebugQuery`, localStorage key `overmind.debug`) and call it in a router `beforeEach`
- [x] 2.2 Add `tests/unit/debugMode.test.js`: on by `1`, off by `0`, remembered, off without a stored choice, other values ignored

## 3. Page header, titles, settings menu

- [x] 3.1 Fill and add the `pageTitle.kiosk*` entries in `de-AT.json` and `en-US.json`; add texts for the back button, the settings button and the three menu entries
- [x] 3.2 Add `KioskSettingsMenu.vue` (44x44 px button with `aria-label`, menu with Migrationen, Kameras, Klassische Ansicht, entries at least 48 px high)
- [x] 3.3 Add `KioskPageHeader.vue` (48 px app bar: back button to `meta.back` or the overview, `h1` title, settings menu) and render it in `App.vue` on every kiosk route except the overview
- [x] 3.4 Add `--kiosk-header-height` in `App.vue` / `styles/_kiosk.scss`; remove `.kiosk-migrations-btn`, its tooltip and its styles from `App.vue`
- [x] 3.5 Set `document.title` in `App.vue` from route name and locale ("<title> – Overmind", "Overmind" without a title)

## 4. Pages lose their own back control

- [x] 4.1 Floor plan pages (`KioskLights`, `KioskPlugs`, `KioskContact`, `KioskMovement`, `KioskPresence`) and `KioskCamera`: remove the back tile, keep the other tiles of the row
- [x] 4.2 `KioskCameras`, `KioskPersonenEvents`, `KioskPersonenArchiv`, `KioskPersonenVerwaltung`, `KioskMigrations`: remove the fixed back tile, its styles and the padding that kept content clear of it; subtract `--kiosk-header-height` wherever a height is computed from the viewport (also `EventsTimeline`)
- [x] 4.3 `KioskPersonen`: remove the back tile from the left column (and whatever reads `ref="backButton"`), keep the three navigation buttons as the column; subtract the header height from the video's height
- [x] 4.4 `KioskAudio`: remove its back row, let the iframe fill the area below the header

## 5. Overview

- [x] 5.1 `KioskLinkPanel`: add the `icon` prop and the `stacked` variant (icon above label, neutral surface, accent icon); give the link tiles that remain on other pages an icon of their own
- [x] 5.2 `KioskMultiStatePanel`: add the `inline` display (label line, state buttons with `aria-pressed`, one tap runs `selectState`, `busy` guard, no dialog, own colours of a state)
- [x] 5.3 `KioskOverview`: lay out the two sections with headings as in design decision 5; use the inline display for the three multi-state tiles; remove the `snuggling` item and tile
- [x] 5.4 `KioskOverview`: navigation row with own icons, "Präsenz" and "Kamera" only in debug mode, no "Kameras" tile, then Sunblocker, then the settings menu
- [x] 5.5 Add the section headings to both locale files

## 6. Idle info bar

- [x] 6.1 `KioskInfoBar`: show date and time at the left end while there is no message, updated by an interval that is cleared in `beforeDestroy`, formatted for the i18n locale

## 7. Remove "Kinderzimmer kuscheln" on the server

- [x] 7.1 Read plan 59 and the event assignment of appliance 12 (`switch1`, `on.click`) from the server, save both to `openspec/changes/kiosk-frame-and-navigation/removed-plan-59.json`, and show the user what would be deleted
- [x] 7.2 Only after the user's go: delete the plan and the assignment, reload the setup, and check that plan 59 is gone and the switch triggers nothing

## 8. Verification

- [x] 8.1 `npm run lint`, `npm run test:unit`, `npm run build`
- [x] 8.2 Headless Puppeteer against `npm run serve` with all writes blocked, at 1024x600: reload each of the 14 kiosk routes and check the kiosk frame, no drawer or app bar at any time, header with the right title and back target, `document.title`
- [x] 8.3 Same run: no page-level scroll on overview, the five floor plan pages and migrations; last row of cameras, events and archive not covered; header and content do not move when a message is put into the info bar
- [x] 8.4 Overview at 1024x600 with debug off and on (`?debug=1`, then without the parameter, then `?debug=0`): one row "Haus und Garten", every label fully visible, tile heights 78 px, Sunblocker hint fits (active state mocked), settings menu opens all three targets
- [x] 8.5 Inline multi-state tiles with plan and event requests mocked: one tap dispatches the transition in the right order, a double tap dispatches once, tapping the active state dispatches nothing
- [x] 8.6 Idle info bar shows date and time; a message replaces them; overview and one sub page also at 1920x1080 and 390x844 for "nothing breaks"
- [x] 8.7 Update "Nächste Schritte" in `ai/mocks/kiosk-mock.html`: A is done, the next change is H
