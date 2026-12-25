## 1. Implementation

- [ ] 1.1 `intrusionAlarm.ts`: read `entryDelayUntil` (invalid or missing: `null`); unit tests in `tests/unit/intrusionAlarm.test.js`
- [ ] 1.2 `_kiosk.scss`: pulse keyframes for frame and button, off with reduced motion
- [ ] 1.3 `KioskArmingCountdown.vue`: frame while armed or while the delay runs, pulsing and wider during the delay
- [ ] 1.4 `KioskMultiStatePanel.vue`: prop `pulseStateId`; `KioskOverview.vue` passes `'away'` during the delay
- [ ] 1.5 Hold the display with the helper of `kiosk-wake-on-warning` while the delay runs; release it with the delay and on destroy

## 2. Checks

- [ ] 2.1 Puppeteer test with a mocked state: delay on, delay off, delay with an entry, reduced motion, tap on "daheim" during the delay, `window.fully` present (calls at the start and every 10 s, none after the end), missing and throwing
- [ ] 2.2 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as required by `CLAUDE.md`
- [ ] 2.3 Update `ai/memory/kiosk-mode.md`

## 3. Live check (deploy only after asking Gerald)

- [ ] 3.1 `kiosk-wake-on-warning` has passed its live check
- [ ] 3.2 With the server change deployed: open the door while armed and look at the entrance panel from the door, in the dark
