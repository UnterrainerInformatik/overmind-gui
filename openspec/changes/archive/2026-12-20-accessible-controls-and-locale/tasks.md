## 1. Shared styles

- [x] 1.1 Add `src/styles/_controls.scss` and include it in `_index.scss`: 44x44 px hit area for icon and fab buttons below 44 px by a centred `::after`, `min-height: 44px` for small text buttons, and the class `control-destructive` with the 8 px distance
- [x] 1.2 Same file: the one `:focus-visible` ring for buttons, tiles, list items, chips, links and plan elements, with Vuetify's `:focus::before` overlay hidden for them; negative offset inside clipping containers
- [x] 1.3 Same file: the `prefers-reduced-motion: reduce` rule for all animations and transitions; keep the existing pulse and info-bar rules
- [x] 1.4 Remove the 14 `.noFocus:focus::before` blocks and the class `noFocus` from all templates

## 2. Touch targets and destructive actions

- [x] 2.1 `KioskCameras`: gaps between the row actions, delete last with `control-destructive` (camera rows and node rows)
- [x] 2.2 `KioskPersonenVerwaltung` and `CameraStreamSettings`: delete controls apart, small icon buttons with the hit area
- [x] 2.3 `KioskMigrations` (retry), `KioskPersonenEvents` and `KioskPersonenArchiv` (filter controls 44 px high, clear buttons), `CopyButton`, `BatteryIndicator`, `AudioPlaylistTracks`
- [x] 2.4 Classic pages (`AppliancePanel`, `SwitchPanel`, `PlanPanel`, `WindowContactPanel`, `AppBarMenu`, `Snackbar`): check every row for overlapping hit areas and widen gaps
- [x] 2.5 Small text buttons in `CameraSetupAssistant`, `CameraStreamSettings`, `CameraNodeDialog`, `CameraRecordingJobDialog`, `AudioEqPanel`: 44 px height without moving the dialogs' layout at 1024x600

## 3. Accessible names and tooltips

- [x] 3.1 Add the translation keys for all unnamed controls to `de-AT.json` and `en-US.json`
- [x] 3.2 `aria-label` on the 26 unnamed icon buttons (heat-pump and climate dialogs, `KioskPersonenVerwaltung`, `AppliancePanel`, `SwitchPanel`, events and archive filters, `App.vue`, `KioskMigrations`, `PlanPanel`, `CopyButton`, `BatteryIndicator`, `WindowContactPanel`, `AppBarMenu`, `Snackbar`) and on unnamed links
- [x] 3.3 Sliders (5 unnamed), switches and selects (2 each) get their names
- [x] 3.4 Progress indicators: `aria-hidden` where the value is text beside them (overview bars), a name where not, "Loading" on spinners
- [x] 3.5 `title` on the Music Assistant iframe in `KioskAudio`
- [x] 3.6 Tooltips in `App.vue`, `AppBarMenu`, `NavDrawer`, `AppliancePanel`, `WindowContactPanel`: plain text instead of `v-html`, same key as the control's name; remove markup from the affected translations
- [x] 3.7 Unit test: every `v-btn` with `icon` or `fab` in `src/**/*.vue` has `aria-label` or `title`

## 4. Language and headings

- [x] 4.1 `setLanguage(lang)` in `src/locales/`: i18n locale, Vuetify language, `<html lang>`, storage; called in `main.ts` before mount, in `App.vue` and by the language menu
- [x] 4.2 Register Vuetify's `de` and `en` locales in `src/plugins/vuetify`; `lang="de"` in `public/index.html`
- [x] 4.3 Classic frame: the app bar title is the `h1` of the page; check that kiosk pages keep exactly one `h1`

## 5. Terms

- [x] 5.1 Apply the term table of design.md decision 7 to `de-AT.json` (Ereignisse, Archiv, Knoten, Gerät) in menus, page titles, link tiles, fields and messages
- [x] 5.2 German texts for the remaining English ones (Dark Theme, Help Tooltips, Language, Relay, Flat, Boost, Quiet, Live); check `en-US.json` for German texts
- [x] 5.3 Unit test: the list of keys with the same text in both files equals an allow-list of proper names and units

## 6. Date, time and numbers

- [x] 6.1 Register `VDatePicker` and `VTimePicker`; add `DateTimeField.vue` (read-only field in the GUI format, clear button, dialog with date and time picker in 24-hour, same `YYYY-MM-DDTHH:mm` value as the browser input)
- [x] 6.2 Use it for the from/to filters of `KioskPersonenEvents` and `KioskPersonenArchiv` and in `CameraRecordingJobDialog`; remove the separate clear buttons
- [x] 6.3 `overmindUtils.formatNumber` with locale and string result, `formatClimateTemperature` on top of it; unit tests for `de` and `en`
- [x] 6.4 Route the displayed `toFixed` values through it: `KioskZamgPanel`, `KioskWatermeterPanel`, value cards of the plan, `formatPower`; one decimal for temperatures; fix callers that calculate with the result

## 7. Verification

- [x] 7.1 `npm run lint`, `npm run build` and `npm run test:unit` pass
- [x] 7.2 Headless Puppeteer against `npm run serve`, all backend requests mocked, at 1024x600: every page and dialog; each icon button reacts 10 px outside its drawn edge, no two hit areas overlap (`elementFromPoint` grid), delete controls have the 8 px distance, info bar and audio bar have their former height and nothing scrolls that did not before
- [x] 7.3 axe-core on every page (kiosk and classic): no finding of the rules `button-name`, `link-name`, `aria-progressbar-name`, `aria-input-field-name`, `label`, `frame-title`, `html-has-lang`, `html-lang-valid`, `page-has-heading-one`
- [x] 7.4 Keyboard: Tab through overview, plan, cameras and a classic page shows the ring on every stop; a tap with touch emulation leaves no ring and no grey overlay
- [x] 7.5 `prefers-reduced-motion: reduce` emulated: every page and dialog opens and works, flip card and dialogs change at once; without it animations run as before
- [x] 7.6 Language: `<html lang>` is `de` at first paint and follows the switch; browser set to `en-US` with the German GUI shows the filter values as `20.12.2026, 14:05`; picker in German and 24-hour; filter results and a recording job (request mocked) carry the same instants as before
- [x] 7.7 Numbers: plan, weather panel and water meter show decimal commas in German and points in English, temperatures with one decimal
- [x] 7.8 Phone 390x844 and desktop 1920x1080: date-time dialog stacked and usable, rows with wider gaps do not overflow
- [x] 7.9 `openspec validate accessible-controls-and-locale --strict`
