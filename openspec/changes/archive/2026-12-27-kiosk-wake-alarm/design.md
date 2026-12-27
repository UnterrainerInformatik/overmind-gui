## Context

`audioPlanGeometry.ts` derives a room's area from its lights and gives its centre; an alarm's room is such an audio room.
`Floorplan` offers the slot `house-layer` for drawings over the plan.

The server (answer of its session, 2026-12-27; details in its `ai/draft-wake-alarm-for-frontend.md`):

- `GET /wakealarm/state` and the same object as the event `wake-alarm` on `GET /sse/appliances`, sent to every open
  connection without registration and not on connect: `suspended`, `rooms`, `alarms` (each with `nextRingAt` in UTC,
  null when disabled) and `running` (at most one per room; `alarmId` null for a preview; `phase` `light` or `sound`;
  `silent`).
- `GET/POST /wakealarms`, `GET/PUT/DELETE /wakealarms/<id>` with `audioRoomId`, `time` ("HH:mm", Europe/Vienna), `days`
  (text "MON,TUE,…", empty = once), `theme`, `volume` (0–100, default 30), `lightLeadMinutes` (1–45, default 2),
  `enabled`, `muted`. A refusal is 400 with `reason` in English. There are no routes for on/off and mute: the whole
  alarm is sent with `PUT`; left out, volume and lead time fall back to the defaults.
- `GET /wakealarm/themes`, `POST /wakealarm/rooms/<id>/stop` (ends an alarm or a preview),
  `POST /wakealarm/rooms/<id>/preview` (about 40 s; 409 while an alarm runs there).
- `time` is when light and sound are at full strength. The sound starts 2 min before, the light `lightLeadMinutes`
  before; the alarm ends by itself 8 min after `time`. A running alarm is listed from about 2 min before its first light.
- An alarm without days is disabled after it rang and stays in the list.

## Goals / Non-Goals

**Goals:** see at a glance when it rings next; change the time in bed on a phone with one hand.

**Non-Goals:** snooze, alarms outside the house, designing themes in the GUI.

## Decisions

- **A page of its own**, not a tool of the plan: its tool bar is full at 1024 px, and alarms need only the house.
- **The map stays** although only the bedroom accepts alarms today (Gerald, 2026-12-27): further rooms need no rebuild.
- **In the room's centre** stands the time of the next ring, 28 px, below it "in 7 Std 12 Min", and "+2" when there are
  more alarms. The sign may reach over the room's edge: the bedroom is about 100 px wide. A muted one has a crossed bell
  beside its time. All switched off: the earliest time, struck through, with "aus". None: a plus sign.
- **Rooms that cannot have alarms** are shown as pale map and do not react. The rooms come from the state's `rooms`,
  never from a list in the GUI.
- **A tap always opens the list** of the room, also with one alarm, so the same tap never does two things. Each row has
  time, days, theme, an on/off switch as in Google's clock, a bell button that takes away the sound only, and delete; a
  tap on the time opens the editor.
- **On the phone** the page shows only the floors that have alarm rooms and, below, the list of the room, at once
  (Gerald, 2026-12-27): one tap less in bed. A tap on another room changes the list. Delete moves from the row into the
  editor there, for width.
- **Every change is a `PUT` of the whole alarm**, also on/off and mute, so volume and lead time are never reset.
- **Weekdays** are seven round buttons, Monday first, as in Google's clock; none chosen means once.
- **Time entry** by two large wheels for hour and minute in steps of 5, with single steps by plus and minus. The panel has
  no keyboard. The chosen digits are 48 px, a new step of the type scale used for time entry only (Gerald, 2026-12-27).
- **Lead time of the light** is a slider like the volume, 1 to 45 min (Gerald, 2026-12-27). Below it a sentence gives
  the three clock times: "Licht ab 06:00, Ton ab 06:08, volle Stärke um 06:10".
- **Themes have German names** in the GUI (Gerald, 2026-12-27): `ocean-breeze` "Meer", `jungle` "Dschungel",
  `rainy-morning` "Regen". A theme the GUI does not know shows the server's name.
- **The time left** is counted in the browser from the server's `nextRingAt` and redrawn every 30 s. Minutes are rounded
  up, so it never says 0 before it rings.
- **Deleting** asks once with the existing `ConfirmDialog`; switching off and muting do not.
- **After saving** a message says when it rings: "Läutet in 7 Std 12 Min". This catches a wrong day at once.
- **A running alarm or preview** turns the room's mark into a large "Stopp" button, from the moment the server lists it
  in `running`; the page shows it without a further tap. It is filled in the On colour, not red: an alarm clock is no
  alarm.
- **A refusal** shows a German sentence for the known cases (five alarms, room cannot have alarms, alarm runs) and the
  server's `reason` otherwise.

## Risks / Trade-offs

- [A preview wakes someone] → it is a separate button in the editor that names the room.
- [Clock of a panel is wrong] → only the time left is affected, the wake time comes from the server.
- [The event is missed during a reconnect] → the state route is read after every connect.
