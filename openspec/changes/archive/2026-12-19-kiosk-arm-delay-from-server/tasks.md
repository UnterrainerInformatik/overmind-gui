## 1. State and countdown logic

- [x] 1.1 `src/utils/intrusionAlarm.ts`: add `armDelayMs: number | null` to `IntrusionAlarmState`; `normalizeAlarmState` sets it from a finite `armDelaySeconds > 0` (× 1000), otherwise `null`; update the contract comment in `src/utils/webservices/intrusionAlarmService.ts`
- [x] 1.2 `src/utils/arming.ts`: rename `ARM_DELAY_MS` to `DEFAULT_ARM_DELAY_MS`, add `armDelayOf(state)`, give `armingRemaining` a `delayMs` parameter (cap at that delay); update the header comment (no more "keep both in step")
- [x] 1.3 `src/components/KioskArmingCountdown.vue`: acquire/release the intrusion alarm store and count with `armDelayOf(intrusionAlarmStore.state)`; fix the "5 minutes" in the component comment

## 2. Tests

- [x] 2.1 `tests/unit/arming.test.js`: countdown with a passed delay (e.g. 60 s), cap at the passed delay, `armDelayOf` fallback for `null` state / `null` delay
- [x] 2.2 Intrusion alarm normalisation test: `armDelaySeconds` 300 → 300000, missing/0/negative/string → `null`

## 3. Verification

- [x] 3.1 `npm run lint`, unit tests and `npm run build` are green
- [x] 3.2 Headless Puppeteer against `npm run serve` with all backend requests mocked (away plan enabled a few seconds ago, alarm state with `armDelaySeconds: 60`): the info bar shows a countdown below 1:00 and the red frame appears when it ends; without the field it starts at about 5:00
