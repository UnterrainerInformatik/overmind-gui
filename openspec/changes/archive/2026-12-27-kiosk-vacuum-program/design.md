## Context

- The page "Saugroboter" (spec `kiosk-vacuum-page`) has one tab per vacuum; the chosen tab shows `KioskVacuumPanel`:
  state, the switch tile, "Eingangsbereich", "Pause". At 1024x600 the panel fills the page (460 px between the
  header and the audio bar), so there is no free row.
- `vacuumLive.ts` shares one live list of the vacuums (`activity`, `paused`, `connected`, `lastTimeOnline`), reloaded
  every minute and on `visibilitychange`.
- The wake alarm page has what an editor of weekly times needs: `AlarmTimeWheel.vue`, seven round weekday buttons in
  `AlarmEditor.vue`, rows with a time and its days in `AlarmList.vue`, `daysLabel` / `leftText` in `alarmText.js`,
  `parseDays` / `formatDays` in `wakeAlarm.ts`, and the rule "every change is written at once, the row shows it and is
  locked until the server answered".
- Mock: `ai/mocks/kiosk-vacuum-program.html`.

### The server's contract (live since 2026-12-27; `ai/draft-robot-vacuum-for-frontend.md` in `java-overmind-server`, section "Programs")

Compared on 2026-12-27 (task 1.1): the final contract is what was planned, and it answers what was open. Read
live the same day: 221 has no slots and no `programEnabled`, 222 has the start values and `programEnabled: true`.

- `GET /vacuumprograms`: one entry per robot vacuum, also without a program:
  `{"applianceId":222,"enabled":true,"slots":[{"time":"09:00","days":"MON,TUE,WED,THU,FRI"}],"suspended":false,"nextStart":<epoch ms or null>}`.
  Days in the format of `/wakealarms`, at least one per slot, up to 14 slots. `time` is local time in Vienna.
- `PUT /vacuumprograms/:applianceId` with `enabled`, `slots` or both; a missing field stays unchanged. It creates the
  program if there is none and answers with the stored entry. A new program is off until `enabled` is sent; `slots`
  and `enabled` in one body are fine. `[]` removes the times. No `/execute` command.
- Refusals change nothing and carry `{"reason":"…"}`: 400 `body must be a JSON object`, `enabled or slots is needed`,
  `enabled must be true or false`, `slots must be a list of at most 14 times`, `time must be HH:mm`,
  `days must be a list of at least one of MON, TUE, WED, THU, FRI, SAT and SUN`; 404 `[<applianceId>] is no robot
  vacuum`. 503 `the vacuum programs are busy` or `interrupted` means the outcome is not known: read again.
- The server keeps the order of `slots` as sent and only orders `days` by the week. Two slots with the same time and
  overlapping days are allowed and stored as sent; the vacuum starts once.
- A time is skipped without a message to the client while the vacuum is `active` or paused. If only the times change
  on another kiosk, nothing tells this one.
- State field `programEnabled` (boolean) on both vacuums, missing while the program has no times. It follows right
  after the `PUT`. To be added to `COMPACT_PATHS`.
- The times are not in the state: read them by route, again when `programEnabled` changes or the editor opens.
- Off never touches a running job; the existing commands stay.
- Every `PUT` makes the server treat times up to now as handled: switching on at 09:05 does not start the 09:00 time.
- Vacation (Gerald, 2026-12-27): while plan 102 is enabled, the plan the kiosk's "Urlaub" button reads, no program
  starts. Each entry then has `suspended: true` and `nextStart: null`; `enabled` and `programEnabled` do not change,
  so the program goes on by itself afterwards. The away plan (65) does not stop the programs.
- Start values: 222 Monday to Friday 09:00, Saturday and Sunday 10:00; 221 none.

### What depends on the final contract

| Part of the GUI | Depends on |
| --- | --- |
| Switch shown or hidden | `programEnabled` missing without times; that the field is in the list's state and comes over SSE |
| Next start line | `nextStart` in epoch ms, `null` when off, suspended or without slots |
| Vacation line | the field `suspended`; that it is not in the state (D6 exists only because of this) |
| One `PUT` for a list change | the whole `slots` array replaces the stored one; a missing `enabled` stays |
| First time switches on | `PUT` with `slots` and `enabled: true` in one body creates the program |
| Limits in the editor | 14 slots, at least one day; two slots may share a time and a day |
| Refusal message | the fixed English `reason` texts listed above; 503 means "not known, read again" |
| Order of the list | the server keeps the order sent; the GUI sorts by time for display and sends that order |

## Goals / Non-Goals

**Goals:** "Programm aus/ein" with one tap on the tablet; the next start readable in passing; the times edited with the
controls people know from the wake alarm; the page still without scrolling at 1024x600 and 390x844.

**Non-Goals:** rooms, suction or water per time; one-time starts; a switch per time; anything about the program on the
overview's tile; showing why a start was skipped (the server only logs it).

## Decisions

### D1: The program stands beside the vacuum's controls, in the same tab

From 600 px on the tab's content is two columns: the unchanged `KioskVacuumPanel` (about 59 %) and a new card
`KioskVacuumProgram` (about 41 %), inside the existing 992 px. Below 600 px the card stands under the panel; the
phone has 704 px of height and uses about 580. Alternatives: a third tab "Programm" (one more tap for the switch, and
the next start hidden); a row inside the panel (no height left at 600 px).

### D2: The switch is a row with the alarm list's switch, not a second switch tile

One button `role="switch"`, 64 px high (56 on the phone), with a symbol, "Programm", the word "ein" or "aus" and the
56x32 switch of the alarm list drawn at its end. It is quieter than the switch tile on purpose: the tile sends the
vacuum off now, the program does not. The state is told by position, word and symbol (`event_repeat` /
`event_busy`).

It shows `state.programEnabled`. A tap sends `PUT {enabled}`; the row shows the tapped value and "gesendet" at once
and takes no tap until the answer; then it shows the answer's `enabled`. On a refusal it falls back and a message
names the floor. It is hidden while `programEnabled` is missing. It does not depend on the vacuum being reachable:
the program is the server's.

### D3: Next start, or why there is none

One line under the switch, symbol and words:

| Case | Symbol | Text |
| --- | --- | --- |
| on, `nextStart` set | `schedule` | "Nächster Start in 14 Std 20 Min" above "morgen 09:00" (24 px) |
| on, `suspended` | `luggage`, warning colour | "Urlaub: Programm pausiert" / "geht danach von selbst weiter" |
| off | `event_busy` | "Programm aus" / "Startet nicht von selbst" |
| on, no `nextStart`, not suspended | `schedule` | "Kein Start geplant" |
| no times | `event_busy` | "Keine Zeiten eingestellt" / "Startet nicht von selbst" |

The day is "heute", "morgen" or the short weekday; the time left uses the wake alarm's `leftText`. `luggage` is the
symbol of the overview's "Urlaub" button. Off wins over vacation: an off program is not "paused".

### D4: Times are read on the page and edited in a popup

The card lists the times sorted by clock time, "09:00  Mo bis Fr", up to four lines; with more, three and
"+ n weitere". So the page never scrolls, also with 14 times. "Zeiten ändern" (64 px, in line with the panel's
buttons) opens one dialog with two views, as `AlarmEditor` does with its song search:

- **List:** a row per time as in `AlarmList` (time in 28 px, the days, a chevron; delete at the end, on the phone in
  the time view instead), "Zeit hinzufügen" and "2 von 14" in the foot; at 14 the button is disabled and the text
  reads "Höchstens 14 Zeiten". The list scrolls inside the popup.
- **Time:** the two wheels on the left, "Tage" with the seven round buttons on the right, one sentence below them
  ("Saugt Mo bis Fr um 09:00 das ganze Erdgeschoß." or "Mindestens einen Tag wählen."), "Speichern" in the foot. The
  back arrow returns to the list without saving.

Without times the card's button reads "Zeit hinzufügen" and opens the time view directly.

### D5: Every change is written at once

"Speichern" of a time and a confirmed "Löschen" each send `PUT {slots}` with the whole list, sorted by time. There is
no unsaved draft of the list and no second "Speichern". The first time of a vacuum is sent with `enabled: true`: who
sets a time wants it to run (as saving a wake alarm switches it on). Deleting the last time sends an empty list; the
switch then disappears with `programEnabled`. After a save the message reads "Gespeichert · nächster Start morgen
09:00". A refusal shows "<floor>: Das Programm wurde nicht geändert." with a German sentence for the reasons the GUI
knows and the server's `reason` otherwise, and the editor keeps its values. The reasons a user can cause get a German
sentence (too many times, no day, wrong time, no robot vacuum); the others show the server's text. After a 503 or a
failed request the outcome is not known: the GUI reads `GET /vacuumprograms` again, shows what is stored, and the
message says that the change may not have been saved.

### D6: When the route is read

The programs live in `vacuumLive.ts` beside the vacuums (`programs`: appliance id → entry), so the page and any later
consumer share them. `GET /vacuumprograms` is read:

- when the first consumer mounts, and with every reload of the vacuum list (once a minute, and on
  `visibilitychange`);
- when `programEnabled` of a vacuum changes over SSE;
- when `nextStart` has passed (checked with the store's 30 s tick);
- when the editor opens;
- after a `PUT` its answer replaces the entry of that vacuum; no extra read.

`suspended` is in neither the state nor an SSE event, and the GUI does not follow plan 102 live (the overview's
"Urlaub" tile asks `plansService.isPlanEnabled(102)` on its own). So the vacation line follows the "Urlaub" button
after at most one minute. Until the first read, or when it fails, the switch still works from `programEnabled`; the
line reads "Zeiten nicht geladen" and the button "Neu laden".

### D7: Shared parts with the wake alarm

- `AlarmTimeWheel.vue` is used as it is (plus D8).
- The seven weekday buttons move from `AlarmEditor.vue` into `components/kiosk/KioskWeekdays.vue` (`v-model` on the
  `MON,TUE,…` string); both editors use it. Looks and names do not change.
- `daysLabel` (alarmText.js), `leftText`, `parseDays`, `formatDays`, `DAYS` are imported, not copied.
- The row, switch, button and popup styles of the alarm page (`.alarm-row`, `.alarm-switch`, `.alarm-button`,
  `.alarm-popup`) are global but ship with the alarm components. They move into a shared partial
  (`styles/_time-list.scss`) that both pages load, rather than being copied.
- New pure logic in `src/utils/vacuumProgram.ts` with unit tests: normalising an entry, sorting, the card's lines,
  the next-start text, the limits, the refusal key.

### D8: What is not taken over from the wake alarm editor

Found by clicking through the wake alarm editor on 2026-12-27:

1. "+" stands above the wheel, right beside the *smaller* neighbour, "−" below beside the larger one.
2. A held "+" or "−" counts once; from 05 to 23 it takes 18 taps (the swipe is the fast way, but nothing says so).
3. A tap beside the popup, and Escape, drop a changed time without a question.
4. The sentence "Kein Tag gewählt: läutet einmal" appears between the rows and pushes the rows below down by 32 px.

The mock therefore has "−" above and "+" below, a held button that goes on counting (after 450 ms, every 150 ms), a
time view that a tap beside it does not close (the list view still closes), and a sentence under the days that is
always there. 1 and 2 are properties of the shared `AlarmTimeWheel`, so they would change the wake alarm editor too;
see "Own choices".

## Own choices, confirmed by Gerald on 2026-12-27

Gerald saw the mock and this list on 2026-12-27: "die Entscheidungen passen. das rad gemeinsam." So all twelve
stand, and the wheel changes for both editors: "−" above, "+" below, a held button repeats, also in the wake alarm
editor.
Asked afterwards, the same day: the wake alarm editor also stops closing on a tap beside it ("ja, beim wecker
auch"; task 5.2).

1. Place: beside the controls on the tablet and PC, below them on the phone (D1).
2. The switch as a quiet row with the words "ein" / "aus" (his words), not a second switch tile (D2).
3. Times read-only on the page, edited in a popup; four lines at most on the page (D4).
4. Every change written at once; the first time switches the program on (D5).
5. Vacation: `luggage`, "Urlaub: Programm pausiert", "geht danach von selbst weiter"; off wins over vacation (D3).
6. The route is read once a minute with the vacuum list, so the vacation line follows "Urlaub" after at most a minute;
   plan 102 is not watched (D6).
7. The program stays usable while the vacuum is unreachable or read-only (D2).
8. A new time starts with 09:00, Monday to Friday.
9. The times are shown and sent sorted by clock time.
10. The wheel's "−" above and "+" below, hold to repeat, and no closing by a tap outside (D8). The first two would
    also change the wake alarm editor, which Gerald did not ask for: tasks 5.x are only done with his go.
11. A chevron at the end of a time's row to show that it opens (the alarm list has none).
12. The mock's refusal text and its reason are invented.

## Risks / Trade-offs

- [The contract changes before it is built] → task 1.1 compares everything in the table above first.
- [The vacation line is up to a minute late] → accepted; faster would need `suspended` in the state or an SSE event
  from the server (asked for in the report, not required).
- [Two columns make the switch tile narrower: 538 px instead of 950] → "Erdgeschoß saugen" in 28 px still fits with
  room (measured in the mock); the two buttons keep 20 px type.
- [Two kiosks edit the list at once] → the last `PUT` wins, since it carries the whole list; the other kiosk reads
  the result when `programEnabled` changes or within a minute. Accepted for one household.
- [The same time twice in the list] → the server allows it and starts once; the GUI lets it through.
- [Moving styles and the weekday buttons breaks the alarm page] → its Puppeteer checks and screenshots are repeated.

## Open Questions

None for the server any more (answered by the final contract, 2026-12-27): the `reason` texts are fixed and listed,
two slots may share a time and a day, and `suspended` stays in the route only, so the vacation line follows after at
most one minute. The "Urlaub" button is on the overview, so the vacuum page reads the route anyway when it is opened
after vacation was switched.
