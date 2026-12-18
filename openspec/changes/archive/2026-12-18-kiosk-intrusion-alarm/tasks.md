## 1. Check the live data (read-only)

- [x] 1.1 Confirm with an SSE transport (`minInterval: 0`) that `motions[0].motion` of a staircase sensor and `relays[0].state` of a basement light and dimmer arrive, and that `relays[0].state` comes as `"ON"`/`"OFF"`
- [x] 1.2 Check that the tag rule selects exactly the appliances in the design table (117 "Dimmer UG Atrium" tag corrected to `Keller` on 2026-12-18)
- [x] 1.3 Check the plans for anything that switches a basement light on while the house is away (user: none does; "Alle WEG" switches lights off)
- [x] 1.4 Check that the away plan's `editedOn` changes when away is set with the switch at the entrance (the kiosk tile fires the same switch event on appliance 22; editedOn moved to the switch time in the live test 2026-12-18)

## 2. Shared helpers

- [x] 2.1 `src/utils/awayState.ts`: reactive away state (away, since) with a reference-counted 2 s poll of plan 65; `KioskWindowAlerts.vue` uses it instead of its own poll
- [x] 2.2 `LiveApplianceList`: `types` and `filter`, one REST request per type, text values; update `KioskFloodAlarm.vue` and `KioskWindowAlerts.vue`
- [x] 2.3 `src/utils/intrusionAlarm.ts`: selection rule, armed check, trigger rules, add-entry rule; unit tests in `tests/unit/intrusionAlarm.test.js`

## 3. Intrusion alarm

- [x] 3.1 `PRIORITY_INTRUSION` in `kioskInfoBar.ts`
- [x] 3.2 `src/components/KioskIntrusionAlarm.vue`: live list, triggers, stored entries, red message with confirm, mounted in `App.vue` in kiosk mode
- [x] 3.3 Alarm tone with Web Audio, resumed on the first touch, stopped on confirm
- [x] 3.4 Texts in `de-AT.json` and `en-US.json`

## 4. Remove the vibration warning

- [x] 4.1 Remove the vibration code from `KioskWindowAlerts.vue` and `windowAlerts.ts`, its texts and tests; delete the old `kioskVibrations` key once
- [x] 4.2 Update `ai/memory/kiosk-mode.md` and `ai/memory/views-and-components.md`

## 5. Verify

- [x] 5.1 Lint, unit tests, build
- [x] 5.2 Puppeteer against the mock server: not armed in the first 5 minutes; staircase motion, basement light and window raise it; entrance door, ground-floor motion, a light left on and an open window do not; order and times; stays after away ends and after a reload; confirm and new trigger; water alarm before it, open-window message after it; tone plays and stops (AudioContext checked in the page)
- [x] 5.3 With the user, once: set away, wait 5 minutes, walk down the stairs, check the alarm and tone on the tablet (done 2026-12-18: works)

## 6. Server proposal

- [x] 6.1 Write the backend proposal (same triggers, arming from the plan's switch time, push to the phone) and hand it to the server session (draft: `ai/draft-intrusion-alarm-for-server.md`, sent to the server session 2026-12-18)
