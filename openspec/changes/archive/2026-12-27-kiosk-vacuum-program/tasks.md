## 1. Preconditions

- [x] 1.1 Compare with the final contract in the server's `ai/draft-robot-vacuum-for-frontend.md`: every row of the
      table "What depends on the final contract" in `design.md`; change proposal, design, spec and mock where it
      differs, before anything is built
- [x] 1.2 Gerald has seen the mock `ai/mocks/kiosk-vacuum-program.html` and the list "Own choices, not confirmed by
      Gerald"; his answers are worked into design and spec
- [x] 1.3 The server's `vacuum-programs` is live and `GET /vacuumprograms` answers (read only; no `PUT` without
      Gerald's go)

## 2. Data

- [x] 2.1 `vacuumProgramService.ts`: `GET /vacuumprograms`, `PUT /vacuumprograms/:id` with the refusal's `reason` on
      the error; a 503 or a failed request counts as "outcome not known" and is followed by a read
- [x] 2.2 `src/utils/vacuumProgram.ts`: normalise an entry, sort slots, lines of the card (four, or three and
      "+ n"), next-start text ("heute" / "morgen" / weekday), which line is shown (design D3), limits, refusal key;
      unit tests
- [x] 2.3 `vacuumLive.ts`: `programEnabled` in `PATHS`, the programs in the store, the reads of design D6 (mount,
      list reload, `programEnabled` change, passed `nextStart`), a failed read; `ROBOT_VACUUM` in `COMPACT_PATHS`

## 3. Shared parts

- [x] 3.1 `components/kiosk/KioskWeekdays.vue` out of `AlarmEditor.vue`; the alarm editor uses it, unchanged in look
      and names
- [x] 3.2 The alarm page's row, switch, button and popup styles into a shared partial that both pages load

## 4. Page

- [x] 4.1 `KioskVacuumProgram.vue`: switch row, next start / vacation / off / no times / not loaded, the times, the
      button; two columns from 600 px in `KioskVacuum.vue`, below the panel on the phone
- [x] 4.2 Switching: `PUT {enabled}`, shown at once, locked until the answer, refusal message with the floor
- [x] 4.3 `KioskVacuumProgramEditor.vue`: list view and time view in one dialog, add, change, delete with
      confirmation, limit of 14, no save without a day, first time with `enabled: true`, message after saving
- [x] 4.4 Texts in `de-AT.json` and `en-US.json`

## 5. Time wheel (Gerald's go 2026-12-27: "das rad gemeinsam"; see design D8 and own choice 10)

- [x] 5.1 `AlarmTimeWheel.vue`: "−" above and "+" below, a held button repeats; both editors
- [x] 5.2 A tap beside the popup does not close a time that is being set, in the vacuum editor and in the wake alarm
      editor (Gerald, 2026-12-27: "ja, beim wecker auch"); the X and Escape still close

## 6. Checks

- [x] 6.1 Unit tests and `npm run lint` (tokens, font sizes)
- [x] 6.2 Puppeteer with all backend requests mocked and writes recorded, for every scenario of the three new
      requirements, and that the body of each `PUT` is what was shown
- [x] 6.3 The wake alarm page again after 3.1 and 3.2 (and 5.x): editor and list unchanged, same checks as before
- [x] 6.4 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as `CLAUDE.md` requires; no
      scrolling of the page, every button at least 44 px high
- [x] 6.5 Update `ai/memory/kiosk-mode.md` and `views-and-components.md`

## 7. Live check (with Gerald)

- [x] 7.1 With his go: program of 222 off and on again from a wall panel; a second kiosk follows
- [x] 7.2 With his go: add a time for 221, change it, delete it; the program is as before afterwards
- [x] 7.3 With his go: "Urlaub" on, the page reads "Urlaub: Programm pausiert" within a minute, "Urlaub" off again — confirmed by Gerald, 2026-12-28
