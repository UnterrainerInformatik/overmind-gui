UI work (components, styles) is done by a Fable agent after the mock; state, services and tests are not.

## 1. State and services

- [x] 1.1 `intrusionAlarm.ts`: the new fields in `IntrusionAlarmState` and `normalizeAlarmState` (missing fields as in design D1); unit tests, also for a state without them
- [x] 1.2 `axiosUtils.ts`: option for statuses that are an answer (`{ status, data }`, no log entry, D5); check that no log line carries a request body; unit tests if the module can be loaded in node, else covered by 5.2
- [x] 1.3 `store/rest.ts`, `intrusionAlarmService.ts`: `disarm(pin)`, `unlock(pin)`, `resumeVacation()`, `endVacation()`; `intrusionAlarmState.ts`: take the state of every answer, read again after a failure
- [x] 1.4 `alarmPin.ts`: what the pad shows and when it opens and closes (D4, D5, D6) as pure functions with unit tests, and the shared open state

## 2. Alarm for both modes

- [x] 2.1 `arming.ts` and `KioskArmingCountdown.vue`: `awaySince`, `armed` and the mode from the state (D1); unit tests; texts in both locales
- [x] 2.2 `KioskWindowAlerts.vue`: the state in place of `awayState`, keyed by `awaySince`; remove `awayState.ts`
- [x] 2.3 `KioskMultiStatePanel.vue`, `KioskSwitchPanel.vue`, `KioskOverview.vue`: `isActive` from the state, no marked state but "im Urlaub" during a vacation, "daheim" ends both modes, pulse on "Urlaub" (D2)
- [x] 2.4 `KioskArmingCountdown.vue`: the wide frame does not cover the info bar's text (D9)

## 3. Number pad

- [x] 3.1 `KioskAlarmPin.vue` after the mock, mounted in `App.vue` (D3): keys, keyboard, dots, all states of D5, clearing after 30 s; the size exception in `check-tokens.js` (D8)
- [x] 3.2 Opening by itself (D4): `kioskDisplay.ts` tells other modules of the screensaver start; page start; entry delay
- [x] 3.3 The tiles "Alle" and "Urlaub" open the pad while a PIN is required and send nothing
- [x] 3.4 "Entsperren" in `KioskSettingsMenu.vue` and the unlock variant of the pad (D6)

## 4. Paused vacation

- [x] 4.1 The tile "Urlaub pausiert" after the mock (D7), both buttons in the tile and the failure message in the info bar

## 5. Checks

- [x] 5.1 Unit tests and `npm run lint`
- [x] 5.2 Puppeteer with all backend requests mocked and writes recorded: every scenario of the four specs, with `window.fully` mocked for the wall panel; one request per "OK"; the PIN in no console line, storage or address
- [x] 5.3 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as `CLAUDE.md` requires; the overview does not scroll at 1024x600 and no tile moves when the paused tile appears
- [x] 5.4 Update `ai/memory/kiosk-mode.md`, `utils-modules.md`, `views-and-components.md` and `webservices-layer.md`

## 6. Live, with Gerald (each step with his go)

- [x] 6.1 After the deploy, no PIN set: "Weg" and back on a panel as before; "Urlaub" shows the countdown and "daheim" ends it. Note: "Urlaub" stops the music and can switch the kitchen light off — confirmed by Gerald, 2026-12-28
- [x] 6.2 All wall panels run the new version; then the PINs are set in the database (java-overmind-server `intrusion-alarm-pin`, 7.2): "Weg", armed after 300 s, a woken panel shows the pad, a wrong PIN, then the right one — confirmed by Gerald, 2026-12-28
- [x] 6.3 Together with `intrusion-alarm-pin` 7.3: three wrong PINs lock, "Entsperren" disarms; "Urlaub", the PIN pauses it, "Fortsetzen", the PIN again and "Urlaub beenden" — confirmed by Gerald, 2026-12-28
