## Why

Gerald, 2026-12-27: "ich will bei den Staubsaugern noch sagen können: Programm aus/ein". The cleaning programs of the
robot vacuums live in the vendors' apps today. He decided the same day, on the server side, that the server holds
the programs for both vacuums (the Deebot's own schedule can be read through ioBroker but not switched) and that the
GUI also edits the times with their days. Later that day he added: no program starts during vacation.

## What Changes

- The page "Saugroboter" shows, per tab, the program of that vacuum beside its controls (below them on the phone):
  a switch "Programm" with the words "ein" / "aus", the next start with the time left, and the program's times.
- While vacation is on, the page says that the program pauses because of vacation, in place of the next start. The
  switch keeps its state and stays usable.
- "Zeiten ändern" opens a popup with the list of times; each time is set with the wake alarm's wheels and weekday
  buttons, saved at once, and deleted after a confirmation. Up to 14 times, each with at least one day.
- A vacuum without times (221 today) shows no switch but offers "Zeit hinzufügen"; its first time switches the
  program on.
- Everything shown is the server's state. A refusal is shown with the floor's name and the server's reason.
- The existing controls (switch tile, "Eingangsbereich", "Pause") do not change. Switching the program off never
  touches a running job.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `kiosk-vacuum-page`: three new requirements (program switch, next start and vacation, times of the program).
- `kiosk-wake-alarm`: one new requirement for the shared time wheel ("−" above, "+" below, a held button repeats)
  and for the editor, which a tap beside it no longer closes (Gerald, 2026-12-27).

## Impact

- **Server:** `java-overmind-server`, change `vacuum-programs`, live since 2026-12-27: routes
  `GET /vacuumprograms` and `PUT /vacuumprograms/:applianceId`, state field `programEnabled`, `suspended` during
  vacation. The final contract is in the server's `ai/draft-robot-vacuum-for-frontend.md` and was compared on
  2026-12-27; `design.md` lists what depends on it.
- `src/views/KioskVacuum.vue`, `src/components/KioskVacuumPanel.vue` (unchanged inside, narrower on the tablet), a new
  program card and a new editor popup, `src/utils/vacuumLive.ts` (one more path, the programs), a new
  `vacuumProgram.ts` with tests, a new web service, `overmindUtils.ts` (`COMPACT_PATHS`), both locale files.
- Shared with the wake alarm: `AlarmTimeWheel.vue`, the weekday buttons (moved out of `AlarmEditor.vue` into a
  component of their own), the day texts of `alarmText.js` and `wakeAlarm.ts`.
- Mock: `ai/mocks/kiosk-vacuum-program.html` (plan page; with `?app` the tappable page at any size).
- The older draft `ai/draft-vacuum-program-switch-for-server.md` (commands `programOn` / `programOff`) is superseded by
  the server's routes.
