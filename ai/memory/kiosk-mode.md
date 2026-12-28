---
name: kiosk-mode
description: What kiosk mode is, how it is toggled, and why there is a parallel Kiosk* set of views/components.
---

# Kiosk mode

## What it is

A full-screen "wall display" mode: no app bar, no nav drawer, only the
`<router-view>`. Intended for a tablet/TV permanently mounted somewhere
showing a dashboard.

## How it's toggled

Vuex state: `gui.kioskMode` (boolean, default `false`).

Entering:

- Any Kiosk view sets it in `mounted()`:
  ```js
  mounted () { this.kioskMode(true); this.reload() }
  ```
  where `kioskMode` is mapped from `gui/kioskMode` action.
- There is an exit button in the app bar pointing to `/app/kioskoverview` —
  so from a regular view you "enter" kiosk by clicking that icon.

Exiting:

- No explicit "exit kiosk" button. The pattern is that non-kiosk views do
  **not** re-set `kioskMode(false)` on mount, so switching to a regular
  route via URL keeps kiosk mode on. ⚠ This is a known rough edge —
  kiosk mode is sticky once entered.

## Template condition

`App.vue` hides the drawer and app bar behind `v-if="!kioskMode"`:

```html
<v-navigation-drawer v-if="!kioskMode" …>
<v-app-bar v-if="!kioskMode" …>
```

## Why parallel Kiosk* components

The regular-mode components (`SwitchPanel`, `AppliancePanel`) are designed
for dense dashboards on mobile/desktop. The kiosk variants are much larger,
use iconography + huge numbers, and often show computed/aggregated data
(e.g. `KioskPowerPanel` fuses multiple appliance readings into a single
gauge). They are not refactors of the regular panels — they are parallel
components with different layouts.

**Don't try to merge them** unless you understand both dashboards — the
designs serve different purposes.

## Global kiosk chrome

`App.vue` renders a small, frameless, icon-only gear button
(`settings` icon) fixed to the bottom-right corner whenever
`kioskMode` is true — the one exception to "no chrome around
`<router-view>`" in kiosk mode. It navigates to
`/app/kioskmigrations` (`KioskMigrations.vue`), a read-only page
listing backend field-reconciliation ("migration") progress. Unlike
the primary kiosk dashboards, `KioskMigrations.vue` does **not** call
`kioskMode(true)` on mount — it's only reachable *from* kiosk mode,
so the state is already sticky.

### Info bar at the top (`KioskInfoBar.vue`)

In kiosk mode `App.vue` always renders `KioskInfoBar.vue`, a 32 px
`v-system-bar app` (z-index 2000, above dialogs). It shows **one
message** from the registry in `src/utils/kioskInfoBar.ts`, or, when
there is none, nothing: an empty bar in the neutral idle colour (no
clock: the kiosk pages already show date and time). Because
the bar is always there, `--kiosk-top-inset` (set in `App.vue` from
`$vuetify.application.bar`) is a constant 32 px in kiosk mode, and 0
outside it. Everything fixed to the top edge or sized from the viewport
height takes it off: dialogs (`_kiosk.scss`), `KioskAudio.vue`,
`EventsTimeline.vue`, `KioskMigrations.vue`, `EventMediaDialog.vue`,
and `KioskPersonen.vue` (live video, via `$vuetify.application.bar`).

Message model: `{ severity: info|success|warning|error, pulse, icon,
text, route?, priority, onAcknowledge? }`. Severity sets the colour
(classes `kiosk-info-bar--<severity>`, plus `--idle`; colours and pulse
keyframes in `_kiosk.scss`). Pulsing is off under
`prefers-reduced-motion`. A tap opens `route` unless that page is
already open.

All active messages stay in the list; the bar shows the first and a
"+n" for those waiting. Order (`selectMessage`, unit-tested in
`tests/unit/kioskInfoBar.test.js`): severity, then `priority`, then the
**oldest**. An update under the same id keeps its place.

A message with `onAcknowledge` gets a confirm button at the far right.
Confirming only counts on that device. A text that does not fit scrolls
at a constant 120 px/s (`SCROLL_PX_PER_S` in `KioskInfoBar.vue`); with
reduced motion it ends in an ellipsis.

Producer pattern (a new message source is one file): own your ids, call
`setMessage(id, message)` whenever the content changes,
`clearMessage(id)` when there is nothing to show **and** in
`beforeDestroy`. Use `PRIORITY_NORMAL` for hints, `PRIORITY_HIGH` for
things that must be noticed, `PRIORITY_INTRUSION` only for the intrusion
alarm, never `PRIORITY_ALARM`.

Producers today, all renderless, mounted next to the bar, with a
`LiveApplianceList` (`src/utils/liveApplianceList.ts`: REST every minute,
one request per type, + one SSE transport; values may be boolean, number
or text) as data source.

**House empty, armed, since when** come only from the server's intrusion
alarm state (`src/utils/intrusionAlarmState.ts`, SSE event + 10 s poll), for
"Weg" (`away`) and "Urlaub" (`vacation`) alike, never from plans 65 or 102.
Empty is `awaySince !== null`; it does not move when the second mode is
switched, so countdown and window confirmations are keyed by it. The red frame
follows `armed`: when the device's own countdown is up, it waits for the server.

- `KioskFloodAlarm.vue`: the `flood` message (error, pulsing, names of
  all wet sensors, route "Melder", `PRIORITY_ALARM`, not confirmable).
- `KioskWindowAlerts.vue` (rules in `src/utils/windowAlerts.ts`): red and
  pulsing while the house is empty and a contact other than the entrance door (id 34)
  is open or tilted, `PRIORITY_HIGH`. Confirmations in `localStorage`.
- `KioskIntrusionAlarm.vue` (rules in `src/utils/intrusionAlarm.ts`): the
  entries of the server's alarm state as error, pulsing,
  `PRIORITY_INTRUSION` (75: after the water alarm, before the open-window
  message), route "Melder", until confirmed on any device. What arms and
  triggers is the server's (java-overmind-server `ai/primer/endpoints.md`).
  While entries exist a Web Audio beep repeats every 2 s; a suspended
  `AudioContext` is resumed on the first `pointerdown`/`keydown`.

**Warnings light up the wall panel** (`KioskWakeOnWarning.vue`, renderless,
in `App.vue`; rules in `src/utils/kioskWake.ts`): the panels run Fully
Kiosk Browser, whose black screensaver covers the page after 30 s. Every
new warning or error in the registry, also one behind the message shown,
holds the display: without a limit from `PRIORITY_INTRUSION` up, otherwise
for 10 minutes from when it appeared (a new text does not count as new).
Producers do nothing for it. `src/utils/kioskDisplay.ts` is the only place
that calls `window.fully`: `hold(id)` / `release(id)` count holders and
repeat `turnScreenOn()` + `stopScreensaver()` every 5 s and on Fully's event
`onScreensaverStart` (`stopScreensaver()` alone did not keep the display lit);
without the interface nothing happens.

**Entry delay** (`entryDelayUntil` in the server's intrusion alarm state):
while the server sends a valid time, `KioskArmingCountdown.vue` draws the red
frame 12 px wide and pulsing on every kiosk page and holds the display
(`hold('entry-delay')`), and "Weg" on the overview, or the tile "Urlaub", pulses red. The top edge
of the frame stays 4 px, so it does not cover the info bar. On purpose
no message, tone or remaining time. Only the field decides
(`entryDelayRuns()`), never the device clock. Keyframes in `_kiosk.scss`.

**PIN pad** (`KioskAlarmPin.vue`, once in `App.vue`; rules in
`src/utils/alarmPin.ts`; change `kiosk-intrusion-alarm-vacation-and-pin`):
only while the server says `pinRequired` (armed and a PIN is set in its
database). Opens by itself on a wall panel (page start, armed, every
`onScreensaverStart`, so it is there when the panel is woken) and on every
device when an entry delay starts. The tiles "Alle" and "Urlaub" then open it
and send nothing (`askForPin()`). One "OK" is one request, never repeated:
each counts. Three wrong PINs lock (`pinLocked`); "Entsperren" in the settings
menu takes the second PIN, closes after every attempt and tells the result in
the info bar (`PRIORITY_PIN`, severity error, or the red alarm would hide it).
The locked pad names no way out on purpose. The digits live only in the
component. A PIN given during a vacation pauses it: `KioskVacationPaused.vue`
stands in place of the tile "Urlaub".

The tile "Alle" sends toggling events: `allStateActions()`
(`src/utils/allState.ts`) makes the list once from what is on now, before the
first event goes out.

The vibration warning is gone (BLE contacts report no vibration); the
dialogs still show the raw value.

Open/tilted is defined once, in `src/utils/contactState.ts`.

## Wake alarm page (`/app/kioskalarm`, openspec change `kiosk-wake-alarm`)

A page of its own, not a tool of the plan, opened by the overview's tile
"Wecker" (after "Melder"; its state line is the next ring of all rooms,
"läutet", "pausiert" or "aus"). It shows the house with the rooms the server
says accept alarms (never a list in the GUI). Since change
`kiosk-wake-alarm-rooms-and-own-music` these are all rooms with a speaker and
a light, eleven on 2026-12-27; the server names per room whether its light
shows colours, only gets brighter (dimmer) or is switched on at the wake time,
and the editor says so. An alarm wakes with a theme or with a song of the
library ("Eigene Musik"), which starts quietly and repeats until "Stopp" or
the alarm's end.

- Tablet and PC: a tap on a room always opens its list as a popup; a tap on a
  row opens the editor over it.
- Phone (below 600 px): only the floors with alarm rooms and, below, the list
  of the room with the next ring, without a tap; delete is in the editor.
- A running alarm or preview turns the room's mark into "Stopp" as soon as the
  server lists it in `running`. A preview leaves the editor and the list
  open with their unsaved values (change `kiosk-wake-preview-stays-open`); the
  editor's preview button is greyed out while the server lists a preview
  ("Vorschau läuft") or an alarm in that room, also one started from another
  panel. Its end comes from the state, never from a timer of the page; only a
  preview listed for more than two minutes is asked after once
  (`PREVIEW_RECHECK_MS`), in case the event of its end was lost. While the house is away (`suspended`) the page
  says "Alle weg: Wecker pausiert" and shows no time left.
- Saving in the editor switches the alarm on and answers with "Läutet in …",
  taken from the state read after the write.
- Messages of the page (saved, refused) are a `v-snackbar` moved to the
  application element in `mounted()`: inside the page it would be drawn below
  the scrim of the page's own popups.
- With "Wecker" the row "Haus und Garten" has eight tiles in debug mode, 109 px
  each at 1024 px; `KioskLinkPanel` has 1 px side padding so "Fenster / Klima"
  stays on one line (two lines plus the state line do not fit 78 px). The ninth
  tile is "Saugroboter", see below.

Parts and rules: `views-and-components.md`, "Wake alarm"; the server contract:
`webservices-layer.md`, "Wake alarms".

## Vacuum page (`/app/kioskvacuum`, openspec change `kiosk-vacuum-page`)

A page of its own, opened by the overview's tile "Saugroboter" (after
"Melder", before "Wecker"; its state line is "fährt", "steht", "in Station" or
empty while a vacuum's state is missing). One tab per enabled appliance of
type `ROBOT_VACUUM`, named by the floor in its tag, the ground floor first and
chosen when the page opens. Nothing is listed in the GUI: 222 "Saugroboter EG"
(Deebot) and 221 "Saugroboter OG" (Dreame) come from the server.

- Every tab shows symbol and state of its vacuum, chosen or not. The chosen
  one is filled and underlined like the active tool of the plan's tool bar.
- The main control is a switch tile: off = in the station, on = out of it
  (on its way, paused or standing). Off → `clean`, on → `dock`. The server has
  no on/off; the GUI draws it over the commands.
- Two smaller buttons that never move: "Eingangsbereich" (only for a vacuum
  with `entranceRoom` in its config, usable in the station) and "Pause", which
  reads "Weiter" while paused or standing. A vacuum without `commandTopic` is
  read-only: its controls are disabled.
- Not reachable (`connected` not true, no `activity`, or silent past its
  offline threshold): offline grey with `link_off`, never red.
- **Sent is not obeyed:** `POST /execute` answers 204 for a lost command too.
  The page waits for the state to follow and says "… hat nicht reagiert" when
  it does not: 30 s; **4 minutes for a start of the Deebot** (it fills its mop
  for about 2 minutes and reads `docked` until it leaves) **and for the way
  home of both** (nothing in the state tells that a vacuum turned home). While
  a command is waited for the vacuum's controls take no tap, except the
  switch during a Deebot start: a tap there sends `dock` and cancels it.
- The Deebot reports no pause of its own: `paused` is true only for a pause
  sent by overmind. Paused in the Ecovacs app, lifted or stuck it reads
  "Unterwegs" with the switch on; off still sends it home.
- With "Saugroboter" the row "Haus und Garten" has nine tiles in debug mode,
  96 px each at 1024 px: the labels then step down to 12 px
  (`.kiosk-overview-nav--dense`), because "Fenster / Klima" needs 102 px at
  14 px. Normal operation has seven tiles and keeps 14 px.

Parts and rules: `views-and-components.md`, "Vacuum"; the server contract:
`ai/draft-robot-vacuum-for-frontend.md` in java-overmind-server.

### The program (openspec change `kiosk-vacuum-program`)

Each tab also shows the weekly cleaning program of its vacuum: beside the
controls from 600 px on (two columns, about 59 % and 41 % of the 992 px),
below them on the phone. The page still does not scroll at 1024x600 and
390x844. The server holds and starts the programs (`GET /vacuumprograms`,
`PUT /vacuumprograms/:id`); nothing of it goes to the vacuum, and it works
while the vacuum is not reachable.

- **Switch "Programm"**: a quiet row (`role="switch"`) with the alarm list's
  switch drawn at its end, the word "ein" or "aus" and a symbol. It shows
  `state.programEnabled`; a tap sends `PUT {enabled}`, the row shows the
  tapped value and "gesendet" at once and takes no tap until the answer.
  **No `programEnabled` = no times = no switch**; the button then reads
  "Zeit hinzufügen".
- **The line under it** (`programLine()`): "Nächster Start in 14 Std 20 Min /
  morgen 09:00" (day and clock time in the house's time zone: "heute",
  "morgen" or the short weekday), "Urlaub: Programm pausiert" with the
  `luggage` symbol while the entry is `suspended`, "Programm aus", "Kein Start
  geplant", "Keine Zeiten eingestellt", or "Zeiten nicht geladen" with the
  button "Neu laden". Off wins over vacation.
- **The times** are read on the page, sorted by clock time: up to four lines,
  with more three and "+ n weitere". "Zeiten ändern" opens one popup with two
  views: the list (tap a time to open it, delete after one question, "Zeit
  hinzufügen", "2 von 14", at 14 "Höchstens 14 Zeiten") and one time (the wake
  alarm's wheels and weekday buttons; at least one day, else "Speichern" is
  disabled and the sentence reads "Mindestens einen Tag wählen."). A new time
  starts with 09:00, Monday to Friday.
- **Every change is written at once**: "Speichern" and a confirmed "Löschen"
  each send `PUT {slots}` with the whole list, sorted. The first time of a
  vacuum goes with `enabled: true`; deleting the last sends `[]` and the
  switch disappears. There is no draft of the list.
- **Refused**: "<Stock>: Das Programm wurde nicht geändert." with a German
  sentence for what a user can cause (`refusalKey()`), the server's `reason`
  otherwise; the editor keeps its values. After a 503 or a request without an
  answer the outcome is not known: the route is read again and the message
  says that the change may not have been saved.
- **Vacation follows after at most a minute**: `suspended` is in no state and
  no event, so the route is read with every load of the vacuum list, when
  `programEnabled` changes over SSE, when a next start has passed, and when
  the editor opens. If only the times change on another kiosk, this one sees
  it with the next read.
- A tap beside the popup closes the list but not a time that is being set;
  the X and Escape close both.

### Time wheel and editors (changed with `kiosk-vacuum-program`, also for the wake alarm)

`AlarmTimeWheel.vue` is shared by both editors: "−" stands above the wheel
(beside the smaller neighbour), "+" below; a held "−" or "+" goes on counting
(after 450 ms, every 150 ms). The wake alarm's editor no longer closes on a
tap beside it (`persistent`, with its own Escape handling); the X and Escape
close it without saving.

## Kiosk data sources

- `KioskOverview.vue` has **hardcoded appliance IDs inline** (ids 12, 22,
  72, 73, 129, 131, 142, 145, …) — see `known-issues.md`. If you need to
  change which appliances show up, edit this file.
- `KioskPowerPanel` receives an enormous inline `:data="[…]"` prop from
  `KioskOverview.vue` defining gradients, icons, and appliance bindings
  per column/row.
