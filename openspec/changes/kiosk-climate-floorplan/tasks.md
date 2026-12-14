## 1. Data and utilities

- [x] 1.1 Check the live KlimaStefan row read-only (REST): type, classFqn, state fields, `iconPos`, and the `lastTimeOnline` gaps while the unit is off (design risk 1)
- [x] 1.2 `overmindUtils.ts`:
  - add `CLIMATE` to `ApplianceType`
  - add `COMPACT_PATHS.CLIMATE` (design D4)
  - add a `getIconFor` entry
  - add an `addOnOffStateTo` branch (`power`)
  - add the offline check `state.online === false`
- [x] 1.3 `appliancesService.ts`: add `climateMode`, `climateTemperature` and `climateFan` (actor `climate`)

## 2. Plan card

- [x] 2.1 `KioskContact.vue`: add the Faikout classFqn to `classFqnFilter`
- [x] 2.2 `Floorplan.vue`: add `isClimate(area)` and the climate card at `iconPos` (icon, mode icon/colour, set temperature with "–" fallback, off style), clickable like the HT card
- [x] 2.3 Check that an area without coords and without `iconPos` is skipped without errors

## 3. Detail dialog

- [x] 3.1 `FloorplanDialogFactory.vue`: add the `mapFqn()` mapping for the Faikout class, and `getActorPathOf` → `'climate'` for `CLIMATE`
- [x] 3.2 New `FloorplanClimateDialog.vue`:
  - on/off (`DebouncedOnOffButton`)
  - set point −/+ (0.5 °C steps, 10–32, debounce, pending/timeout/error back to the reported value)
  - mode and fan toggles
  - room temperature, humidity, compressor hint
  - offline notice with the controls disabled
  - `**` SSE subscription without `minValueDelta`
- [x] 3.3 Locale strings in `de-AT` and `en` (mode/fan labels, compressor running, offline, error hint)

## 4. Verification

- [x] 4.1 Run `npm run lint` and `npm run build` clean
- [x] 4.2 Headless Puppeteer against `npm run serve` with writes blocked:
  - the card is drawn (or skipped while `iconPos` is missing)
  - the dialog opens and shows the live values
  - the −/+ debounce produces one intercepted `/execute` body with the right payload
  - the limits are respected
- [ ] 4.3 With the user: pick and write the `iconPos` for KlimaStefan in the production DB, then do one live round-trip (on/off and set point)

## 5. Rollout

- [x] 5.1 Ask the user before the deploy-triggering push, then commit and push
