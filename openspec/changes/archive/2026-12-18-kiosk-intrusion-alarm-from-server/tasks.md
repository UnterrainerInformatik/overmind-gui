## 1. Server access

- [x] 1.1 Add the endpoints `intrusionAlarm: '/intrusionalarm'` and `intrusionAlarmConfirm: '/intrusionalarm/confirm'` to `src/store/rest.ts` (design D8)
- [x] 1.2 Add `src/utils/webservices/intrusionAlarmService.ts` with `getState()` and `confirm(revision)` over `axiosUtils` (server `uinf`), with a header comment naming the server contract
- [x] 1.3 Check read-only against the live server that `GET /intrusionalarm` answers the documented shape (no confirm against production)

## 2. Pure state handling

- [x] 2.1 In `src/utils/intrusionAlarm.ts` remove the detection rules (`ARM_DELAY_MS`, paths, types, `isAlarm*`, `isArmed`, `triggerOf`, `entryName`, `addEntry`, `validEntries`) and add `normalizeAlarmState(raw)` (design D4: UTC times via `+ 'Z'`, drop invalid entries, keep unknown kinds, `active` from the entry count)
- [x] 2.2 Add `acceptState(current, next, afterReconnect)` (design D3: never go back in revision, except on the first read after a reconnect)
- [x] 2.3 Replace `tests/unit/intrusionAlarm.test.js` with tests for `normalizeAlarmState` (valid state, garbage, invalid entries, unknown kind, time with and without offset) and `acceptState` (newer, older, equal, older after reconnect, first state); run `npm run test:unit`

## 3. Shared store

- [x] 3.1 Add `src/utils/intrusionAlarmState.ts` like `audioState.ts`: `Vue.observable` store, `acquire()`/`release()`, SSE listener `intrusion-alarm`, reload on `connected` (as after-reconnect read) and on `visibilitychange`, poll every 10 s (design D1, D2)
- [x] 3.2 Add `confirm()` to the store: post the shown revision; on 200 take the answer, on 409 or failure reload with `GET` and report that the alarm stays (design D5)

## 4. Component

- [x] 4.1 Rewrite `src/components/KioskIntrusionAlarm.vue` to show the store's entries: same message (severity, pulse, icon, route, `PRIORITY_INTRUSION`), same texts, same tone; drop `LiveApplianceList`, `awayState`, the trigger handling and `localStorage` (remove the `kioskIntrusion` key once on mount)
- [x] 4.2 `onAcknowledge`: stop the tone, call the store's `confirm()`; when it reports that the alarm stays, set the message again and restart the tone (design D5)
- [x] 4.3 Add the fallback text `page.kiosk.intrusion.other` (`{name} ({time})`) to `de-AT.json` and `en-US.json` and use it for unknown kinds
- [x] 4.4 Update the header comments (component, `intrusionAlarm.ts`, `awayState.ts` no longer mentions the intrusion alarm)

## 5. Verify

- [x] 5.1 `npm run lint` and `npm run build` pass
- [x] 5.2 Headless Puppeteer against `npm run serve` with every backend request mocked (no write reaches production): alarm appears from `GET`, a new entry arrives over the SSE event, confirm posts the shown revision and the message and tone go, a 409 brings the message back with the new entry, a failed post brings it back, an older poll answer does not overwrite a newer event, the water alarm still wins
- [x] 5.3 Check that no code references `kioskIntrusion`, `triggerOf` or the alarm's `LiveApplianceList` any more

## 6. Wrap-up

- [x] 6.1 Update the Purpose of `openspec/specs/kiosk-intrusion-alarm/spec.md` (the alarm is the server's, shared by every device) when archiving
- [x] 6.2 Remove the entry "Kiosk intrusion alarm from the server" from `ai/open-proposals.md`
