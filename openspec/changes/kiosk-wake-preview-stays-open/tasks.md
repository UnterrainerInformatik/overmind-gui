## 1. State

- [x] 1.1 `src/utils/wakeAlarm.ts`: a helper that tells what runs in a room (`'preview'`, `'alarm'` or `null`) from
      the normalized state; unit tests in `tests/unit/wakeAlarm.test.js`

## 2. Page and editor

- [x] 2.1 `KioskWakeAlarm.vue` `preview()`: do not close the editor and the list; pass what runs in `listRoom` to
      `AlarmEditor`; reload once when a preview has been listed for more than two minutes (design, risks)
- [x] 2.2 `AlarmEditor.vue`: the preview button is disabled while something runs in the room and reads
      "Vorschau läuft" during a preview, on the phone too; the greyed button keeps a readable contrast
- [x] 2.3 Texts in `de-AT.json` and `en-US.json`
- [x] 2.4 Update the comments that say the page closes for the room's "Stopp"

## 3. Checks

- [x] 3.1 Unit tests and `npm run lint`
- [x] 3.2 Puppeteer with all backend requests mocked and writes recorded: every scenario of the new requirement
      (the end and the start from elsewhere by a mocked `wake-alarm` event), and that one tap sends one POST
- [x] 3.3 The scenarios "Preview" of "Set an alarm", "Stop a running alarm" and "Wake with a song" still hold
- [x] 3.4 Screenshots at 1024x600, 390x844 and 1920x1080 with the greyed button, and the design detector, as
      `CLAUDE.md` requires
- [x] 3.5 Update `ai/memory` notes on the wake alarm page, if they describe the closing

## 4. Live check (with Gerald)

- [ ] 4.1 With his go: preview in a room from a wall panel; the editor stays, the button is grey until the end
