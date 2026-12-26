## 1. Preconditions

- [ ] 1.1 `vacuum-commands` is live on the server and its commands were seen to work

## 2. Implementation

- [ ] 2.1 `vacuumState.ts`: shown state, offered buttons, tile text; unit tests
- [ ] 2.2 `KioskVacuumCard.vue` and `KioskVacuum.vue`, route, page title, both locale files
- [ ] 2.3 Commands with feedback (30 s)
- [ ] 2.4 Tile on the overview with its state line; type `ROBOT_VACUUM` in `overmindUtils.ts`

## 3. Checks

- [ ] 3.1 Puppeteer tests with mocked states and blocked writes for every scenario
- [ ] 3.2 Overview at 1024 px with the debug mode on and off: one row, every label readable
- [ ] 3.3 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as required by `CLAUDE.md`
- [ ] 3.4 Update `ai/memory/kiosk-mode.md` and `views-and-components.md`

## 4. Live check (with Gerald)

- [ ] 4.1 Every button once on a wall panel
