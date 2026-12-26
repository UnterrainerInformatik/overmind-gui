## 1. Preconditions

- [ ] 1.1 `kiosk-vacuum-page` implemented and archived; `wake-alarm` live on the server
- [ ] 1.2 Mock of map and editor at 1024x600 and 390x844 in `ai/mocks/`; approved by Gerald

## 2. Implementation

- [ ] 2.1 `wakeAlarmService.ts` and the live state (event, reload after a reconnect)
- [ ] 2.2 `wakeAlarm.ts`: next alarm of a room, time left, days as text; unit tests, also across a clock change
- [ ] 2.3 Page with room map, route, title, both locale files
- [ ] 2.4 List dialog: on/off, mute, delete, limit of five
- [ ] 2.5 Editor: time wheels, days, theme, volume, lead time, preview
- [ ] 2.6 Stop button; notice while away
- [ ] 2.7 Tile on the overview with the next ring

## 3. Checks

- [ ] 3.1 Puppeteer tests with mocked states and blocked writes for every scenario
- [ ] 3.2 Overview at 1024 px with the debug mode on and off: one row, every label readable
- [ ] 3.3 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as required by `CLAUDE.md`
- [ ] 3.4 Update `ai/memory/kiosk-mode.md`, `views-and-components.md` and `webservices-layer.md`

## 4. Live check (with Gerald)

- [ ] 4.1 Set, mute, switch off, change and delete an alarm on a panel and on the phone; stop a running one
