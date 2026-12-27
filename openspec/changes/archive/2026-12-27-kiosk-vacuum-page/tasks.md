## 1. Preconditions

- [x] 1.1 `kiosk-wake-alarm` implemented and archived
- [x] 1.2 `vacuum-commands` is live on the server and its commands were seen to work; this change is read again
      against what the trial changed (command names, `paused`, how long the state takes): `entranceRoom` instead of
      `entranceArea`, read-only without `commandTopic`, 4 minutes and a cancel for a start of the Deebot
- [x] 1.3 Mock at 1024x600 and 390x844: `ai/mocks/kiosk-vacuum-wake.html`; tabs and switch chosen by Gerald 2026-12-27

## 2. Implementation

- [x] 2.1 `vacuumState.ts`: shown state, switch on/off/unknown, offered buttons, tile text; unit tests
- [x] 2.2 `KioskVacuumPanel.vue` and `KioskVacuum.vue` with the tabs, route, page title, both locale files
- [x] 2.3 Commands with feedback (30 s; a start of the Deebot 4 min, cancelled by the switch)
- [x] 2.4 Tile on the overview with its state line; type `ROBOT_VACUUM` in `overmindUtils.ts`

## 3. Checks

- [x] 3.1 Puppeteer tests with mocked states and blocked writes for every scenario
- [x] 3.2 Overview at 1024 px with the debug mode on and off: one row, every label readable (nine tiles in debug
      mode: labels at 12 px)
- [x] 3.3 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as required by `CLAUDE.md`
- [x] 3.4 Update `ai/memory/kiosk-mode.md` and `views-and-components.md`

## 4. Live check (with Gerald)

- [x] 4.1 Every button once on a wall panel: left out (Gerald, 2026-12-27); he reports if something does not work
