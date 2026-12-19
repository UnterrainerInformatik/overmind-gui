Depends on java-overmind-server: commands and state of `viessmann-vcontrold-repair` (live), brake and `roomTemperature` of `viessmann-brake-and-room-temperature`.

## 1. Card

- [x] 1.1 Add `ViessmannAppliance` to the class filter of `KioskContact.vue`
- [x] 1.2 Heat pump card in `Floorplan.vue`: icon, operating program, room temperature → set point, ventilation level, error style for brake / bridge failed / stale, "–" for missing values

## 2. Dialog

- [x] 2.1 `FloorplanHeatPumpDialog.vue` and the dispatch in `FloorplanDialogFactory.vue`
- [x] 2.2 Operating program and ventilation program toggles with pending state
- [x] 2.3 Room set temperature (18–26) and ventilation set temperature (10–30) steppers, debounced, pending state, limits disable the buttons, room control hidden without `tempInsideTargetNormal`
- [x] 2.4 One-time hot water start/stop
- [x] 2.5 Information block (effective program, level, air flow, compressor, hot water temperature, bridge health, last command result) and manual-operation warning
- [x] 2.6 Brake banner with "Sperre lösen" (confirm dialog, `releaseBrake`), controls disabled while engaged
- [x] 2.7 i18n strings (German texts as in the spec)

## 3. Tests

- [x] 3.1 Card: normal, brake engaged, bridge failed, missing values, no `iconPos`
- [x] 3.2 Dialog: each control executes the right command and value once, pending cleared by state and by timeout, error on a refused command, limits, no "off"/manual value offered, manual-operation warning, brake banner and release with confirm/cancel, controls disabled while engaged
- [x] 3.3 Build and full test run green

## 4. Rollout

- [x] 4.1 Gerald places appliance 178 on the plan (`iconPos`, Technikraum)
- [ ] 4.2 Deploy; check the card and one command each with Gerald (Boost and back, room set temperature unchanged at 24)
