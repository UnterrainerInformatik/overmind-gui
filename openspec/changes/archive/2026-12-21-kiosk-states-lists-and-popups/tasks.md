## 1. Helpers and tests

- [x] 1.1 `src/utils/loadError.ts` (kinds timeout / offline / server / cancelled / unknown, text key, server message) and set the kind on the errors `axiosUtils` rejects with; unit test `tests/unit/loadError.test.js`
- [x] 1.2 `src/utils/freshness.ts` (`asOfText`, `ageState`) with unit test, including "not from today" and a time in the future
- [x] 1.3 `src/utils/cronText.ts` for the forms of design D8 with fallback to the stored expression; unit test with every expression the live plans use (list in design, Context)
- [x] 1.4 `src/utils/applianceFilter.ts` (`matches`, `stateOf`, `groupByType`) with unit test
- [x] 1.5 Locale texts in `de-AT.json` and `en-US.json`: reasons, "Erneut versuchen", "Stand", "Kein Treffer", filter and group names, schedule words, System popup, popup titles; keep `localeTerms.test.js` green

## 2. Shared kiosk parts

- [x] 2.1 Screenshot queue, radio, audiobooks (list, cover grid, detail) and playlist editor at 1024x600 and 390x844 as the reference (backend answered locally)
- [x] 2.2 `src/components/kiosk/KioskListRow.vue` from `AudioListRow` (slots `leading` / `trailing`, `to`, `compact`); move the audio callers to it and delete `AudioListRow`
- [x] 2.3 `src/components/kiosk/KioskCoverTile.vue` from `AudioCoverTile`; move the callers and delete `AudioCoverTile`
- [x] 2.4 `src/components/kiosk/KioskDialogHead.vue` (back, title as heading, slot, X 48x48 "Schließen") and use it in the audio dialogs
- [x] 2.5 Compare with the reference of 2.1: no visible difference in the audio popups
- [x] 2.6 `KioskDialogHead` in the remaining dialogs (`EventMediaDialog`, `CameraNodeDialog`, `CameraRecordingJobDialog`, `CameraSetupAssistant`, `CameraStreamSettings`, `DateTimeField`, `FloorplanDialogFactory`, `KioskMultiStatePanel`, `AudioNamePrompt`); `ConfirmDialog` without X
- [x] 2.7 `src/components/kiosk/KioskListState.vue` (design D1) with placeholder rows and tiles, reduced motion, `aria-busy`
- [x] 2.8 Remove `ModalLoading.vue`, its use in `App.vue` and `modalLoading` from the `gui` store

## 3. Popups

- [x] 3.1 `src/utils/kioskPopup.ts` (table, `openPopup`, `closePopup`) and `KioskPopupHost.vue` in `App.vue`: `v-dialog` sized as design D5, `KioskDialogHead`, lazy content, focus back to the opener
- [x] 3.2 Router: `popup` query kept on kiosk pages, unknown names dropped, dropped on a page change; redirects for `/app/kioskcameras`, `/app/kioskmigrations`, `/app/kioskpersonenverwaltung`
- [x] 3.3 Camera management as popup content (`KioskCameras.vue` moved to `src/components/`): remove its page container, check its four dialogs above the popup
- [x] 3.4 Migrations as popup content: node lists sized from the popup body instead of `100vh`; equal columns at 1024x600
- [x] 3.5 Personen management as popup content; people as `KioskListRow` / `KioskCoverTile` with the first reference picture
- [x] 3.6 `KioskSettingsMenu`: entries of design D6 (popups through `openPopup`); `KioskPageHeader` and `planTools.ts`: titles and back targets without the three former pages
- [x] 3.7 Personen page: column of `KioskListRow` links ("Personen" opens the popup); "Kameras" hint of Personen, events and archive opens the popup; `KioskLinkPanel` reduced to the overview tile
- [x] 3.8 Puppeteer at 1024x600 and 390x844, backend answered locally: open and close each popup from overview, plan and Personen page (X, Esc, tap beside, history back); reload with a popup; the three old addresses; alarm in the info bar with a popup open; page state unchanged after closing

## 4. System

- [x] 4.1 `src/components/kiosk/SystemPanel.vue`: versions, server answer with 10 s check, live connection, language, "Geräte neu laden" behind `ConfirmDialog` with a result sentence
- [x] 4.2 System popup entry and `System.vue` showing `SystemPanel`
- [x] 4.3 Puppeteer with a local backend: all good; health failing; SSE not connected; language change kept after reload; reload action cancelled, succeeded, failed (never against the live server)

## 5. List states on every list

- [x] 5.1 Cameras and nodes: `KioskListState`, reachability by age in `cameraDisplay.js` (design D3)
- [x] 5.2 Migrations: first-load error with retry, "Stand" on a failed refresh
- [x] 5.3 People and reference pictures
- [x] 5.4 Events and archive: first load, and the "load more" line with reason and retry; existing refresh rules of `kiosk-personen-events-page` unchanged
- [x] 5.5 Queue, radio, audiobooks (tabs, book and podcast detail), playlist editor (lists, tracks, search): placeholders in place of the progress bar, reason and retry
- [x] 5.6 Switches and WindowContacts: loading, empty, error with retry
- [x] 5.7 Puppeteer with a local backend per list: slow answer (placeholders, page usable), empty, time-out, status 500, retry to success, failed refresh with content ("Stand"), cancelled call shows no error

## 6. Device list

- [x] 6.1 `Appliances.vue`: sticky bar with search, type select and the three state chips with counts; states of `KioskListState`
- [x] 6.2 Groups by type with heading (name, count, not reachable), folded by default, "alle öffnen", search and state filter unfold; kept in `localStorage`
- [x] 6.3 Check that SSE values still reach rows in unfolded groups and that no subscription is lost when groups fold
- [x] 6.4 Puppeteer with the recorded appliance list answered locally at 1920x1080 and 1024x600: first view height, each filter, search by name / number / tag, remembered state, axe without new failures

## 7. Plans list

- [x] 7.1 `PlanPanel` as `KioskListRow`: switch control, name, number in 12 px, schedule sentence for on and off, rank with the stored number as hint; active told by more than colour
- [x] 7.2 `Plans.vue`: search field beside "aktiv / alle", rank computed over the full list, states of `KioskListState`, "Stand" after two failed polls
- [x] 7.3 Puppeteer with the recorded plans answered locally: ranks, sentences in German and English, search, no-match state; toggling a plan sends the same request as before (request captured, not sent)

## 8. Finish

- [x] 8.1 `npm run lint` (with `check-tokens`), `npm run test:unit`, `npm run build`
- [x] 8.2 axe on overview, plan, Personen, events, archive, each popup, device list, plans list and System at 1024x600: no new failures
- [x] 8.3 Screenshots of the four popups, the device list, the plans list and one of each list state at 1024x600 for the user
