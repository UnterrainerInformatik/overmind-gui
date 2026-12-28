## Why

An alarm that rings only once is possible today, but only by deselecting every weekday: five taps for a new alarm,
which starts with Monday to Friday, and nothing in the editor says so before the last day is gone. Gerald asked for a
button "Nur einmal".

## What Changes

- The alarm editor gets a button "Nur einmal" with the weekdays. A tap clears all days; the button is shown as chosen
  as long as no day is.
- Choosing a day releases the button. A tap on the chosen button brings back the days chosen last in this dialog.
- The note for an alarm without days says what happens: "Läutet einmal und schaltet sich dann aus" instead of "Kein Tag
  gewählt: läutet einmal". It moves from below the days into the line of the label "Tage", so nothing jumps.
- Tablet and PC: right of the seven days. Phone: on its own line below them.

Not changed: the server, which already rings an alarm without days once and then switches it off, and the editor of the
vacuum program, where a time without a day cannot be saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `kiosk-wake-alarm`: a new requirement for choosing "once" in the editor

## Impact

- `src/components/alarm/AlarmEditor.vue`, `src/utils/wakeAlarm.ts`, `src/locales/de-AT.json`, `src/locales/en-US.json`
- `KioskWeekdays.vue`, shared with the vacuum program, stays as it is
- No API change and no new dependency
- Mock: `ai/mocks/kiosk-wake-alarm-once.html`
