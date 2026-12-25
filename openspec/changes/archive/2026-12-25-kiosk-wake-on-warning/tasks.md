## 1. Implementation

- [x] 1.1 `src/utils/kioskDisplay.ts`: guarded calls to `window.fully`, holders by id, repeat every 10 s while anyone holds
- [x] 1.2 Pure function that decides from the messages and the time who holds the display; unit tests
- [x] 1.3 Renderless watcher in `App.vue`, only in kiosk mode, releasing everything on destroy

## 2. Checks

- [x] 2.1 Puppeteer test with a fake `window.fully`: warning, error, green message, limit of 10 minutes, second warning, confirm, missing and throwing interface
- [x] 2.2 `npm run lint` and unit tests green
- [x] 2.3 Update `ai/memory/kiosk-mode.md`

## 3. Live check (deploy only after asking Gerald)

- [x] 3.1 First, on one panel under the black screensaver: check that the page still receives events and that `stopScreensaver()` from the page works; otherwise take the REST fallback of the design
- [x] 3.2 "Alle weg" on a phone: all four panels light up with the countdown and go dark after it
