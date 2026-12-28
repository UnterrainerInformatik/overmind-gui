UI work (components, styles) is done by a Fable agent after the mock; the function and its tests are not.

## 1. Logic and texts

- [x] 1.1 `wakeAlarm.ts`: pure function for a tap on "Nur einmal" (D3); unit tests: days chosen, none chosen with and without remembered days
- [x] 1.2 `de-AT.json`, `en-US.json`: text of the button ("Nur einmal" / "Once only") and the new `onceSentence` ("Läutet einmal und schaltet sich dann aus" / "Rings once and then switches itself off")

## 2. Editor

- [x] 2.1 `AlarmEditor.vue`: the button after the mock (D1, D2, D4, D5), the note in the label's line (D6), the remembered days (D3), reset when the editor opens; `KioskWeekdays.vue` unchanged

## 3. Checks

- [x] 3.1 `npm run test:unit`, `npm run lint`, `npm run build`
- [x] 3.2 Puppeteer with all backend requests mocked and writes recorded: every scenario of the spec, the saved body has `days: ""`, and the vacuum editor has no such button
- [x] 3.3 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as `CLAUDE.md` requires; the bedroom's editor with a song does not scroll at 1024x600 while "Nur einmal" is chosen
- [x] 3.4 Update `ai/memory/` where it describes the alarm editor

## 4. Live, with Gerald

- [x] 4.1 After the deploy: an alarm with "Nur einmal" rings at its time and is then switched off in the list
  (2026-12-28, Gerald: ran in Keller/Hauptraum and Keller/Vorraum, stopped by hand before the wake time, then switched off)
