## 1. Preconditions

- [x] 1.1 Backend (part of the same backend proposal as 1.4): fix the string comparison in `ShellyDoorWindow2Appliance.java:104`, with a test
- [x] 1.4 Backend (proposal `unify-window-contact-state` in `java-overmind-server`, deployed before this change): BLE contacts deliver `closures[0].open/tilt`; `guiwindowcontacts` entry 3 points to 195
- [x] 1.2 With the user, at every window: open, tilt and close it, and confirm that `closures[0]` arrives correctly over SSE and REST each time; on every window with a reinforced magnet also check that tilted and slightly open are not reported as closed — confirmed by Gerald, 2026-12-28
- [x] 1.3 In the same session: record `vibrations[0].vibration` over SSE with `minInterval: 0` while knocking on, opening and closing the window and moving a shutter; note how long the value stays true; tell the user what ordinary use triggers; if it is a nuisance, lower the sensitivity on the contacts with the user — confirmed by Gerald, 2026-12-28

## 2. Message list

- [x] 2.1 `kioskInfoBar.ts`: order by severity, priority, then oldest; an update keeps its place; `onAcknowledge`, `acknowledge(id)` and the number of waiting messages; update the header comment
- [x] 2.2 Extend `tests/unit/kioskInfoBar.test.js`: new order, update keeps place, confirming shows the next one and calls the callback, the water alarm beats another red message

## 3. Bar

- [x] 3.1 `KioskInfoBar.vue`: waiting counter and confirm button at the far right (icon only on narrow screens), click does not open the route; button label in both locales
- [x] 3.2 Scrolling text: measure on text change and resize, two copies, constant speed, 1 s start delay, ellipsis with `prefers-reduced-motion`

## 4. Shared live list

- [x] 4.1 Extract load, SSE transport and merge code from `KioskFloodAlarm.vue` to `src/utils/liveApplianceList.ts` and move the flood alarm onto it without a change in behaviour

## 5. Window messages

- [x] 5.1 `src/utils/windowAlerts.ts`: constants (away plan 65, entrance door 34), open/tilted list, display name without "Kontakt ", text, confirmed pairs, vibration changes; unit tests for each
- [x] 5.2 `KioskWindowAlerts.vue`: contacts through the shared list, away plan every 2 s, red blinking message with route to the contacts page, confirmation kept in `localStorage`
- [x] 5.3 Vibration messages in the same component: one per window, with time, kept in `localStorage` until confirmed
- [x] 5.4 Texts in `de-AT.json` and `en-US.json`; mount in `App.vue` in kiosk mode only
- [x] 5.6 `overmindUtils.opened/tilted`: use the absolute tilt (one definition, `src/utils/contactState.ts`); unit tests with 0, -1, 34, -34 and missing values
- [x] 5.5 Show the BLE contact class on the contacts page (`KioskContact.vue`) and in `FloorplanDialogFactory.vue`

## 6. Verify

- [x] 6.1 `npm run lint`, `npm run build` and `npm run test:unit` pass
- [x] 6.2 Headless Puppeteer with all backend requests mocked, at 1020 × 590, 360 × 740 and 1920 × 1080: away with none, one and many open windows, vibration, water alarm on top, confirming through the list, page reload; screenshots reviewed
- [x] 6.3 Same setup: scrolling only when needed, measured speed, no sideways page scroll, no layout shift, reduced motion, button usable above an open dialog
- [x] 6.4 Water alarm scenarios of `kiosk-flood-alarm` re-checked after the extraction
- [x] 6.5 Update `ai/memory/kiosk-mode.md` and `ai/memory/views-and-components.md`
