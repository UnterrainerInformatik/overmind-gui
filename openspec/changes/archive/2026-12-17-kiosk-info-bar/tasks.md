## 1. Message registry

- [x] 1.1 Create `src/utils/kioskInfoBar.ts`: message interface (severity, pulse, icon, text, optional route, priority), `Vue.observable` map by producer id, `setMessage`, `clearMessage`, priority constants (`PRIORITY_ALARM` highest)
- [x] 1.2 Add the selection function (priority, then severity, then most recent) and document the producer pattern (set on change, clear on destroy) in the module

## 2. Generic bar

- [x] 2.1 Create `src/components/KioskInfoBar.vue`: `v-system-bar app`, 32 px, one flex row with icon and ellipsised text, z-index above dialogs, tap opens the message's route unless already there
- [x] 2.2 Severity colour classes (info/idle neutral, success green, warning amber with dark text, error red) and per-severity pulse keyframes in `src/styles/_kiosk.scss`, with the `prefers-reduced-motion` fallback; keep `kiosk-water-pulse` for the floor plan card
- [x] 2.3 Idle content: weekday, date and `HH:mm` via `Intl.DateTimeFormat` in the current locale, minute-aligned timer only while idle, stopped on destroy; tap does nothing

## 3. Water alarm as producer

- [x] 3.1 Turn `KioskFloodAlarm.vue` into a renderless component: keep its data logic, remove template and bar styles, publish/clear the `flood` message (error, pulsing, `water_drop`, text with all names, route "Melder", `PRIORITY_ALARM`), clear on destroy
- [x] 3.2 Mount `KioskInfoBar` in `App.vue` next to `KioskFloodAlarm` (both only in kiosk mode); keep `--kiosk-top-inset` fed from `$vuetify.application.bar`, update the comments in `App.vue` and `_kiosk.scss`

## 4. Fit every kiosk page

- [x] 4.1 `KioskPersonen.vue`: subtract the bar height from `window.innerHeight` when sizing the live video
- [x] 4.2 `EventMediaDialog.vue`: subtract `--kiosk-top-inset` from the `100vh`-based max-heights
- [x] 4.3 Overview at 1020 × 590: check top tiles, last row and audio bar; adjust tile height variables if the page now overflows

## 5. Verify

- [x] 5.1 `npm run lint` and `npm run build` pass
- [x] 5.2 Headless Puppeteer against `npm run serve` with all backend requests mocked: every kiosk route at 1020 × 590, 360 × 740 and 1920 × 1080, bar idle and with a simulated wet sensor; nothing under the bar or below the bottom edge, no layout shift when the alarm comes and goes, screenshots reviewed
- [x] 5.3 Check registry ordering with a temporary second producer (success and warning) in the test page only: warning beats success, the alarm beats both, withdrawing shows the next one; remove the test producer
- [x] 5.4 Check tap on the alarm (overview → "Melder", on "Melder" no error), tap on idle bar does nothing, bar above an open dialog, reduced motion shows solid red
- [x] 5.5 Update `ai/memory/kiosk-mode.md` (and `views-and-components.md` if it lists the flood bar) for the info bar and its producer API
