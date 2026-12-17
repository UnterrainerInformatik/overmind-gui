## 1. Service

- [x] 1.1 Add `climateSwingV(id, on)` and `climateSwingH(id, on)` to `appliancesService.ts`; widen `climateCommand`'s value type to include boolean

## 2. Dialog

- [x] 2.1 Add `pendingSwingV` / `pendingSwingH` and their confirm timers to `FloorplanClimateDialog.vue` (data, `beforeDestroy` cleanup)
- [x] 2.2 Add `pickSwingV` / `pickSwingH` through `pickChoice` with `'true'`/`'false'` values (design D1), and watchers on `app.state.swingV` / `swingH` that clear the pending value on a matching echo
- [x] 2.3 Add the two `v-switch` rows after the fan choice: shown value = pending ?? reported (missing = off), `loading` while pending, disabled while offline (design D2)
- [x] 2.4 Add locale keys `page.kiosk.climate.swingV` / `swingH` to `de-AT.json` ("Schwenken vertikal" / "Schwenken horizontal") and `en-US.json` ("Swing vertically" / "Swing horizontally")

## 3. Verify

- [x] 3.1 `npm run lint` and `npm run build` pass
- [x] 3.2 Headless Puppeteer test with all backend requests mocked: switches show the reported state, a click sends only the matching `swingV`/`swingH` command, an SSE echo confirms it, timeout and failed call fall back with the hint, offline disables both, narrow width stacks the rows
- [x] 3.3 With the user's go: one live round-trip on appliance 216 (switch `swingH` on and back off), check the echo in the dialog
