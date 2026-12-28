---
name: views-and-components
description: Map of views/ and components/ — what each file is for, plus the kiosk/regular split and the floorplan dialog factory pattern.
---

# Views and components

## Views (one per route)

```
views/
├── About.vue            # /settings/about  — static info page
├── Appliances.vue       # /app/appliances  — list of configured appliances
├── ColorTest.vue        # /app/colortest   — palette/theme testbed
├── KioskCamera.vue      # /app/kioskcamera
├── KioskContact.vue     # /app/kioskcontact
├── KioskLights.vue      # /app/kiosklights
├── KioskMigrations.vue  # /app/kioskmigrations — backend field-reconciliation status
├── KioskMovement.vue    # /app/kioskmovement
├── KioskOverview.vue    # /app/kioskoverview  — the main kiosk dashboard
├── KioskPlugs.vue       # /app/kioskplugs
├── KioskVacuum.vue      # /app/kioskvacuum — the robot vacuums ("Saugroboter"), see below
├── KioskVideo.vue       # /app/kioskvideo
├── KioskWakeAlarm.vue   # /app/kioskalarm — the wake alarms ("Wecker"), see below
├── page404.vue          # /:catchAll(.*)
├── Plans.vue            # /app/plans
├── Switches.vue         # /app/switches       (default landing page)
├── System.vue           # /app/system
├── Test.vue             # /app/test
└── WindowContacts.vue   # /app/windowContacts
```

`/` redirects to `/app/switches`.

## Components

### Regular panels (used by non-kiosk views)

- **SwitchPanel** — menu-button + trigger events (from `Switches.vue`)
- **PlanPanel** — plan toggle/display (from `Plans.vue`)
- **AppliancePanel** — appliance status (from `Appliances.vue`)
- **WindowContactPanel** — window contact open/closed/tilted
- **BatteryIndicator**, **LastTimeOnlineDisplay** — status indicators

### Intrusion alarm at the kiosk

- **KioskAlarmPin** — the number pad, once in `App.vue`; **KioskVacationPaused**
  — the overview's tile with "Fortsetzen" and "Beenden" while a PIN paused the vacation;
  **KioskArmingCountdown** — countdown and red frame. See `kiosk-mode.md`.
- **KioskMultiStatePanel** configs may bring `state.isActive()`,
  `actionsFor(id, activeIds)` and `intercept()`; **KioskSwitchPanel** items
  `intercept()` (true: nothing is sent).

### Kiosk panels (big-screen, wall-mounted)

All prefixed `Kiosk*.vue`:

- **KioskClockPanel**, **KioskZamgPanel** (weather)
- **KioskWasteDisposalPanel**, **KioskWatermeterPanel**
- **KioskPowerPanel** — current draw/solar/battery with gradient bars
- **KioskSwitchPanel**, **KioskTogglePanel** — trigger buttons
- **KioskVideoStreamPanel**, **VideoStream** — RTSP/HLS feeds
- **KioskPanel**, **KioskLinkPanel** — layout primitives
- **KioskInfoBar** — the permanent top bar of every kiosk page (empty, or the first of its messages, with confirm button and scrolling text); **KioskFloodAlarm**, **KioskWindowAlerts**, **KioskIntrusionAlarm** — renderless producers of the water alarm, the open-window message and the intrusion alarm (with tone). See `kiosk-mode.md`.

### Wake alarm (`components/alarm/`, openspec change `kiosk-wake-alarm`)

`KioskWakeAlarm.vue` is the page; it alone writes (every change is a `PUT` of
the whole alarm) and reads the state again after each write. Its parts only
show and emit:

- **AlarmRoomMap.vue** — the pale house plan (`plan.png`, not `Floorplan`)
  with the rooms the server's state names, drawn from the Audio tool's room
  areas (`audioPlanGeometry.ts`). From 600 px on the whole plan fitted into
  the page, below that only the floors holding such a room. Rooms without an
  area become a row of named marks. A mark sits in the middle of the room's
  largest area (`geometry.centroid`), not of all areas together: a room may
  reach over a staircase into the next floor.
- **AlarmRoomMark.vue** — a room's centre: next wake time (28 px) with the
  time left and "+n", crossed bell, struck through "aus", plus sign, or the
  button "Stopp" (On colour, not red) while an alarm or preview runs.
- **AlarmList.vue** — a room's alarms: time/days/theme or the song's title (tap = editor), bell
  (light only), on/off switch, delete; `compact` (phone) has no delete.
- **AlarmEditor.vue** with **AlarmTimeWheel.vue** — time wheels (swipe = 5 min
  steps, plus/minus = single steps; "−" above, "+" below, a held one goes on
  counting), weekday buttons (`components/kiosk/KioskWeekdays.vue`, `v-model`
  on the `MON,TUE,…` text, shared with the vacuum's editor), themes, volume and
  lead-time sliders, preview (prop `running`: 'preview', 'alarm' or null from
  `runKindOf()`; the button is disabled while it is set and reads "Vorschau
  läuft" for a preview, on the phone in two lines). A tap beside the editor does not close it
  (`persistent`); the X and Escape do. The wheel's chosen digits are the only text in
  48 px (`--fs-48`; `scripts/check-tokens.js` allows it in that file only).
  Change `kiosk-wake-alarm-rooms-and-own-music`: the row "Ton" has the themes
  and "Eigene Musik"; that chip opens the song search in the editor's place
  (`picking`, **AudioLibrarySearch.vue** with `pick-only`: tracks only, a tap
  emits `pick`, nothing is added or played) and then carries the title, with
  a pencil to change it. With a song a room with a colour lamp gets the row
  "Farben" (the themes). `room.light` decides the light's part: `dimmer` adds
  a line that it only gets brighter, `switch` has no lead slider. The sentence
  with the clock times stands below the wheels; from 600 px on the sliders'
  labels stand before them, or the bedroom's editor with a song would scroll
  at 1024x600. On the phone it scrolls.
  Change `kiosk-wake-alarm-once-button`: "Nur einmal" stands with the weekdays
  (in the editor, not in `KioskWeekdays`: for the vacuum no day is invalid). It
  is chosen while `draft.days` is empty, without a state of its own; a second
  tap brings back `rememberedDays` (`toggleOnce()` in `wakeAlarm.ts`). The note
  that it rings once stands in the line of the label "Tage", whose height is
  fixed: on a line of its own the bedroom's editor with a song would scroll.
- **alarmText.js** — "in 7 Std 12 Min", "Mo bis Fr", theme names and icons.

Rules without Vue are in `src/utils/wakeAlarm.ts` (unit-tested), the shared
live state in `src/utils/wakeAlarmState.ts`. The overview's tile "Wecker"
reads the same state (`tileLine()`).

**`src/styles/_time-list.scss`** holds the global styles the alarm page shares
with the vacuum page: the list (`.alarm-list*`, `.alarm-row*`), the switch
(`.alarm-switch`), the buttons (`.alarm-button`), the popups (`.alarm-popup*`)
and the frame of an editor of one time (`.alarm-editor`, `-body`, `-time`,
`-fields`, `-label`, `-note`, `-foot`, and their phone form
`.alarm-editor--compact`). Each of the two **pages** imports it once
(`KioskWakeAlarm.vue`, `KioskVacuum.vue`); the parts keep only what is their
own. A paragraph or list inside `.v-application` needs two classes to lose
Vuetify's margin and padding.

### Vacuum (openspec change `kiosk-vacuum-page`)

`KioskVacuum.vue` is the page: the tabs (a `tablist`, arrow keys move between
them), the message, and the only place that sends
(`appliancesService.vacuumCommand(id, name)`, actor path `vacuum`). It checks
every second whether a sent command was followed.

- **KioskVacuumPanel.vue** — one vacuum's controls: state line, switch tile
  (`role="switch"`), "Eingangsbereich" and "Pause" / "Weiter". It sends
  nothing: a tap emits `command`, the page hands back `pending`.
- **`src/utils/vacuumState.ts`** — the rules without Vue (unit-tested): shown
  state, switch on/off/unknown, offered buttons, floor from the tag, how long
  a command is waited for and when it counts as followed, the tile's line.
- **`src/utils/vacuumLive.ts`** — the shared live state of the page and the
  overview's tile: a `LiveApplianceList` over the type `ROBOT_VACUUM` (list
  every minute, SSE for `activity`, `paused`, `connected`, `lastTimeOnline`)
  published as snapshots in `vacuumStore.vacuums`, and `vacuumStore.pending`
  (appliance id → the command waited for), which outlasts a change of tab
  and a visit to another page.

State classes carry the state's name (`kiosk-vacuum-tab--active` is a vacuum
on its way); the chosen tab is `kiosk-vacuum-tab--chosen`.

The program (openspec change `kiosk-vacuum-program`); the page writes, the
parts only show and emit:

- **KioskVacuumProgram.vue** — the card beside the controls: the switch row
  (emits `toggle`), the line with the next start or why there is none, up to
  four lines of times, and one button (`edit`, `add` for a vacuum without
  times, `reload` when the times could not be read). `busy` is the change on
  its way.
- **KioskVacuumProgramEditor.vue** — one dialog with the views `list` and
  `slot`, built from the alarm page's classes, `AlarmTimeWheel` and
  `KioskWeekdays`. Emits `save` (`{ index, slot }`) and `remove` (index), both
  of the sorted list; the page calls `showList()` after a write went through.
  `persistent` only in the time view.
- **`src/utils/vacuumProgram.ts`** — the rules without Vue (unit-tested):
  `normalizeEntry` / `normalizePrograms`, `sortSlots`, `cardLines`,
  `startWhen` (day and clock time in the house's time zone), `programLine`,
  `saveBody` / `removeBody` (the whole list; the first time with
  `enabled: true`), `refusalKey`, `outcomeKnown`.
- **`vacuumLive.ts`** also holds `vacuumStore.programs` (appliance id → entry
  of the route), `programsTried` and `programBusy`; `loadPrograms()` reads the
  route, `writeProgram(id, body)` writes and puts the answer in. It keeps
  `state.programEnabled` of the list's objects in step with the route
  (`syncState`): `LiveApplianceList` never ends a value, and that is how the
  field goes away with the last time.

### Floorplan

`components/floorplan/`:

- **Floorplan.vue** — canvas + overlayed `v-icon`s positioned by `{x,y}` scaled
  to a background image. Uses a `FloorplanDialogFactory` that picks a dialog
  component based on area type.
- **dialogs/FloorplanDialogFactory.vue** — switch that renders the right
  dialog component per device type.
- **dialogs/Floorplan{Bulb,Contact,Dimmer,HT,Motion,Plug}Dialog.vue**

### Debounced input controls

`components/input/`:

- **DebouncedBrightnessSlider.vue**
- **DebouncedOnOffButton.vue**
- **DebouncedRgbwPicker.vue**
- **DebouncedBwPicker.vue**

They wrap Vuetify inputs with a `Debouncer` so that dragging a slider doesn't
hammer the REST API.

### App-chrome components

- **NavDrawer.vue** — menu tree, filters items by Keycloak role
  (`keycloakClientRoles.includes(subItem.role)`) — ⚠ undefined at runtime
- **AppBarMenu.vue** — language/theme/tooltips toggles
- **Snackbar.vue** — renders the queued snackbar messages
- **ModalLoading.vue** — full-screen spinner, shown when `gui/modalLoading` is true
- **CopyButton.vue**, **FlipCard.vue**, **TestFactory/TestLabel/TestTextField.vue**

## Conventions

- Most views/components are `<script lang="js">` or `type="js"` despite the
  project being nominally TypeScript. Services + router + store are `.ts`.
- Every list view holds: `raw: {}`, `filtered: {}`, `interval`, `debouncer`.
- Components receive data via props (`item`, `map`, `app`) and emit commands
  (`@reload`, `@click`) back up.
- Index-style SCSS: each views/ and components/ directory has an `_index.scss`
  that is imported with `@import 'index.scss'` from a `<style lang="scss">` block.
