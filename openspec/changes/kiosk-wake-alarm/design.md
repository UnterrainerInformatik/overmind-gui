## Context

`audioPlanGeometry.ts` derives a room's area from its lights and gives its centre; an alarm's room is such an audio room.
`Floorplan` offers the slot `house-layer` for drawings over the plan. The server sends the alarms with their next ring as
absolute times, the rooms that accept alarms, and the running alarm, by route and as a live event.

## Goals / Non-Goals

**Goals:** see at a glance when it rings next; change the time in bed on a phone with one hand.

**Non-Goals:** snooze, alarms outside the house, designing themes in the GUI.

## Decisions

- **A page of its own**, not a tool of the plan: its tool bar is full at 1024 px, and alarms need only the house.
- **In the room's centre** stands the time of the next ring, large (at least 24 px), below it "in 7 Std 12 Min", and "+2"
  when there are more alarms. A muted one has a crossed bell beside its time. All switched off: the earliest time, struck
  through. None: a plus sign.
- **Rooms that cannot have alarms** are shown dimmed and do not react. Today only the bedroom can.
- **A tap always opens the list** of the room, also with one alarm, so the same tap never does two things. Each row has
  time, days, theme, an on/off switch as in Google's clock, a bell button that takes away the sound only, and delete; a
  tap on the time opens the editor.
- **Weekdays** are seven round buttons, Monday first, as in Google's clock; none chosen means once.
- **Time entry** by two large wheels for hour and minute in steps of 5, with single steps by plus and minus. The panel has
  no keyboard.
- **The time left** is counted in the browser from the server's `nextRingAt` and redrawn every 30 s. Minutes are rounded
  up, so it never says 0 before it rings.
- **Deleting** asks once with the existing `ConfirmDialog`; switching off and muting do not.
- **After saving** a message says when it rings: "Läutet in 7 Std 12 Min". This catches a wrong day at once.
- **A running alarm** turns the room's mark into a large "Stopp" button; the page shows it without a further tap.

## Risks / Trade-offs

- [The bedroom is small on the plan at 390 px] → the floors are drawn apart there; time and rest have to stay readable,
  else the rest moves to the list below the map.
- [A preview wakes someone] → it is a separate button in the editor that names the room.
- [Clock of a panel is wrong] → only the time left is affected, the wake time comes from the server.
