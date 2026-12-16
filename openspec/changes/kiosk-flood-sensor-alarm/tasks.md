## 1. Data and utilities

- [x] 1.1 Read row 202 from the live backend (read-only) and compare `type`, `batteryDriven`, `iconPos` and the state shape with the design. If the backend is not deployed yet, go on with simulated data
- [x] 1.2 New `src/utils/floodState.ts` with `isFlooded` and `floodedAppliances` (design D1), and `tests/unit/floodState.test.js`: wet, dry, missing state, empty `floods`, disabled, other type, old `lastTimeOnline`
- [x] 1.3 `overmindUtils.ts`: add `FLOOD_SENSOR` to `ApplianceType`, `COMPACT_PATHS`, `DETAIL_PATHS`, `getIconFor` (`water_drop`) and `addOnOffStateTo`, with wet before the staleness check (design D2)
- [x] 1.4 `AppliancePanel.vue`: add a `FLOOD_SENSOR` colour: wet `warning`, dry `off`, no value `error`
- [x] 1.5 Both locale files: type label ("Wassersensor" / "Water sensor"), `page.kiosk.linkMovement` ("Melder" / "Detectors"), and the texts for the alarm bar, the card and the dialog

## 2. "Melder" page

- [x] 2.1 `KioskMovement.vue`: add the Shelly Flood class to `classFqnFilter`
- [x] 2.2 `Floorplan.vue`: add `isFlood(area)` and the flood card (dry, wet, battery with "–" fallback), and skip the `BatteryIndicator` for it (design D6)
- [x] 2.3 New `FloorplanFloodDialog.vue` (wet or dry, last report, battery, temperature, live, no commands) and its mapping in `FloorplanDialogFactory.vue`

## 3. Alarm bar

- [x] 3.1 New `KioskFloodAlarm.vue`: load by type, reload every 60 s, 30 s retry, one transport, cleanup on destroy (design D4)
- [x] 3.2 Its bar: `v-system-bar` with `app`, pulsing red, names of the wet sensors, above dialogs, reduced motion, tap opens "Melder" without an error when already there (design D5)
- [x] 3.3 Mount it in `App.vue` while kiosk mode is active

## 4. Verification

- [x] 4.1 Run `npm run lint`, `npm run build` and `npm run test:unit` clean
- [x] 4.2 Headless Puppeteer against `npm run serve`, with writes blocked and the appliance responses and SSE updates simulated: dry to wet to dry, wet at load, wet with a 30 h old report, failed first load, live connection blocked from the start, connection lost during an alarm, page reload during an alarm, no flood value
- [x] 4.3 In the same setup, take screenshots of every kiosk page with the alarm at tablet, mobile and PC width: nothing covered, audio bar and settings gear usable, bar visible above a dialog
- [x] 4.4 Compare the kiosk pages without an alarm to the state before: same layout, motion sensors unchanged

## 5. Rollout

- [x] 5.1 Ask Gerald before the push that triggers the deployment, then commit and push
- [ ] 5.2 Once the backend is deployed too, check on the live system that the card of appliance 202 is at the right place
- [ ] 5.3 With Gerald: put the real sensor in water, see the alarm on the panel, dry it and see the alarm end. Tell the backend session the result, because it switches off the emails only after this test
