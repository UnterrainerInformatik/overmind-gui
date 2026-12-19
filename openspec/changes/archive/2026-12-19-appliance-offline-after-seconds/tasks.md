## 1. Helper

- [x] 1.1 Add `src/utils/applianceOffline.ts` with `DEFAULT_OFFLINE_SECONDS_MAINS` (120), `DEFAULT_OFFLINE_SECONDS_BATTERY` (86400), `offlineThresholdSeconds(app, fallbackSeconds?)` and `isApplianceOffline(app, now?, fallbackSeconds?)` as in design.md (whole number ≥ 0 wins, `0` = never offline, invalid → default, `lastTimeOnline` parsed with `+ 'Z'`, `Math.abs` age)
- [x] 1.2 Add `tests/unit/applianceOffline.test.js` covering every scenario of the appliance-offline-threshold spec (absent mains/battery, 0 with old/missing time, 7776000, 3600 on a battery device, invalid values -5 / "abc" / 1.5 / null, fallbackSeconds override)

## 2. Call sites

- [x] 2.1 `overmindUtils.addOnOffStateTo`: replace the inline 2 min / 24 h check with `isApplianceOffline(item)`; keep the flood check before it
- [x] 2.2 `heatPump.heatPumpAlarm`: replace `STALE_MS` with `isApplianceOffline(app, now, DEFAULT_OFFLINE_SECONDS_MAINS)`; keep brake → bridge → stale order
- [x] 2.3 Extend `tests/unit/heatPump.test.js` with the "Heartbeat missed" and "Own offline threshold" scenarios; existing tests stay green
- [x] 2.4 Grep once more for other `lastTimeOnline` age checks (`60000`, `staleMinutes`, `STALE`) and confirm none is left outside the helper

## 3. Verification

- [x] 3.1 `npm run test:unit`, `npm run lint`, `npm run build` pass
- [x] 3.2 Headless Puppeteer against `npm run serve` with all backend requests mocked: on the window-contact floor plan an old contact without the field is red, the same contact with `offlineAfterSeconds: 0` shows its open/closed colour, and a mains appliance with a fresh heartbeat stays normal
