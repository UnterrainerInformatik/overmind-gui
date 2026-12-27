## 1. Preconditions

- [x] 1.1 `wake-alarm` live on the server (its session, 2026-12-27: deployed, routes answer)
- [x] 1.2 Mock of map, list and editor at 1024x600 and 390x844: `ai/mocks/kiosk-vacuum-wake.html`; approved by Gerald
      2026-12-27

## 2. Implementation

- [ ] 2.1 Type scale: `--fs-48`, lint rule, `DESIGN.md`
- [ ] 2.2 `wakeAlarmService.ts` and the live state (event `wake-alarm`, read after every connect)
- [ ] 2.3 `wakeAlarm.ts`: next alarm of a room, time left, days as text, the three clock times of the lead; unit tests,
      also across a clock change
- [ ] 2.4 Page with room map, route, title, both locale files
- [ ] 2.5 List: on/off and mute as a `PUT` of the whole alarm, delete, limit of five, refusals
- [ ] 2.6 Editor: time wheels, days, theme with German names, volume, lead time, preview
- [ ] 2.7 Stop button for alarm and preview; notice while away
- [ ] 2.8 Phone: floors with alarm rooms, list below, delete in the editor
- [ ] 2.9 Tile on the overview with the next ring

## 3. Checks

- [ ] 3.1 Puppeteer tests with mocked states and blocked writes for every scenario
- [ ] 3.2 Overview at 1024 px with the debug mode on and off: one row, every label readable
- [ ] 3.3 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as required by `CLAUDE.md`
- [ ] 3.4 Update `ai/memory/kiosk-mode.md`, `views-and-components.md` and `webservices-layer.md`

## 4. Live check (with Gerald)

- [ ] 4.1 Set, mute, switch off, change and delete an alarm on a panel and on the phone; stop a running one and a
      preview
