## Context

See proposal.md for the motivation. Facts the design rests on (code, and a read-only look at the
live data on 2026-12-18):

- `kioskInfoBar.ts` already keeps a map of messages by producer id. The selection orders by
  priority, severity, then newest. `setMessage` with a known id counts as newest.
- "Alle WEG" is active while plan 65 is enabled. The kiosk tile triggers the event of appliance 22
  ("Schalter Eingang"), the same one the physical switch at the door sends. Plans are not part of
  the SSE stream.
- There are 16 real contacts (`CONTACT_SENSOR`, ids 34 = entrance door, 35 = terrace door, the rest
  windows). Names start with "Kontakt ".
- Since 2026-12-18 the window "UG Computer" has a BLE contact (id 195, the former test device; the old
  id 59 is disabled). It reports `closures` like the others (since the backend change of the
  same day) and no vibration. When tilted, `open` arrives first and `tilt` about 1 s later. Tested at the window: open, tilted (rotation 33.5) and closed all arrive correctly.
- `overmindUtils.opened/tilted` define open (`open` and `tilt < 2`) and tilted (`open` and
  `tilt >= 2`). A closed window can have any `tilt` (id 84: 178).
- The contacts are battery driven and sleep. They report changes by themselves.
- `KioskFloodAlarm.vue` has the proven data source: REST list every minute, SSE transport, timeouts,
  and a window in which SSE wins over REST.

## Goals / Non-Goals

**Goals:**
- The bar stays ignorant of where messages come from; producers decide everything.
- The check works on every kiosk page and for the physical switch, not only for a tap on the tile.

**Non-Goals:**
- Confirming on one device for all devices (needs a backend store).
- Push notifications to a phone, or blocking "Alle WEG" while a window is open.
- A check for "schlafen" or the holiday plan.
- Judging whether a contact that reports closed is still alive.

## Decisions

### D1: Order is severity, then priority, then oldest
Severity decides first, as requested. `priority` stays as the tie-breaker within a colour, so the
water alarm (error, `PRIORITY_ALARM`) still wins over the window message (error, `PRIORITY_HIGH`).
Last comes the lower `seq`: a message being shown is not displaced by an equal one. `setMessage`
with a known id keeps its `seq`, so an update does not move it in the list.
*Alternative:* newest first, as today – a second vibration would hide the first unread one.

### D2: Confirming is an optional callback on the message
`KioskInfoMessage` gets `onAcknowledge?: () => void`. The bar shows the button only if it is set. A
new `acknowledge(id)` removes the message and calls the callback, so the producer can remember it.
The water alarm does not set it. The button stops the click, so the tap target of the bar does not
open as well.

### D3: Scrolling text with a CSS transform
The bar measures text and available width (`ResizeObserver`, and on text change). If the text is
wider, it is rendered twice with a gap and moved by exactly one copy, linear and endless, so there
is no jump. Duration = distance / **120 px/s** (about 15 characters per second at 15 px), so the
speed is the same for every length; it starts after 1 s of standing still. The speed is one
constant, to be tuned on the tablet. Only `transform` is animated. The second copy is `aria-hidden`.
Icon, counter and button do not move. With `prefers-reduced-motion` the ellipsis stays.
*Alternative:* `<marquee>` – deprecated, and its speed cannot be controlled reliably.

### D4: One shared live list, extracted from the flood alarm
The loading, SSE and merge code of `KioskFloodAlarm.vue` moves to
`src/utils/liveApplianceList.ts` (type filter, paths, minimum interval, change callback), used by
the flood alarm and the new producer.
*Alternative:* copy about 150 lines – the next fix would have to be made twice.

### D5: One producer for both window messages
`KioskWindowAlerts.vue`, renderless, next to `KioskFloodAlarm` in `App.vue`. Both messages need the
same contacts, so one list serves both, on `closures[0].open`, `closures[0].tilt` and
`vibrations[0].vibration`. The transport uses `minInterval: 0`, because a short vibration pulse
(true, then false) could otherwise be merged away. The decisions (which contacts are open, which
text, what is confirmed) are pure functions in `src/utils/windowAlerts.ts` with unit tests. The
entrance door (34) and the away plan (65) are named constants there.

### D6: Away is detected from plan 65, not from the tap
The producer asks for plan 65 every 2 s, the next request only after the last one ended. This
covers the switch at the door and every kiosk page. When away starts, it also reloads the contacts
at once. A failed request keeps the last known state.
*Alternative:* hook into the tile's `selectState` – misses the physical switch and other pages.

### D7: The window message follows the windows while the house is away
The message is derived, not a one-time snapshot: closing a window removes it from the text, closing
the last one or ending away removes the message. Confirming stores the pairs `contact:open` /
`contact:tilted` it covered. The message returns only if a pair appears that was not confirmed, for
example a window opened while everybody is out. A pair that ends is forgotten. The confirmation is
kept in `localStorage` with the plan's `editedOn`, so that a page reload (the kiosk reloads itself
after connection trouble) does not bring a confirmed message back, and the next away starts fresh.

### D8: Vibration is an event, one message per window
A change of `vibration` to true after loading sets the message `vibration:<id>` (warning, not
blinking, confirmable) with the time. The sensor going back to false does not remove it. Another
vibration of the same window updates the time. A value already true on load only serves as the
starting point, since its age is unknown. Unconfirmed warnings are kept in `localStorage`, so a
reload does not lose them. The entrance door is left out here too, because it vibrates every time
someone comes or goes.

### D9: The backend gives BLE contacts the same `closures` as the others
Agreed with the server session (its proposal `unify-window-contact-state` in
`java-overmind-server`, live since 2026-12-18): `open` = `window == 1`, `tilt` = rounded
`rotation` with its sign. Without a stored `window` there is no `open`; such a contact is skipped.
Because `rotation` may be negative, the GUI takes a window as tilted from `|tilt| >= 2` (in
`overmindUtils.opened/tilted`, so every page agrees); the -1 of the entrance door stays "open". The
GUI then needs no second way to read a contact; it only has to accept the BLE class on the contacts page and
in its detail dialog.
*Alternative:* translate in the GUI – every reader, including the SSE paths, would need both forms.

## Risks / Trade-offs

- [BLE contacts report no vibration] → That window gets no vibration warning; told to the user.

- [The backend read every MQTT "open" of the Door/Window 2 contacts as closed] → Fixed and live
  (`unify-window-contact-state`); each real window is still tested before rollout (task 1.2).
- [Seen live on 2026-12-18 at id 59: the window was wide open and the contact awake (vibration,
  light and time updated), yet it was reported as closed, by the contact's own HTTP API too (read by
  the user). So the fault there is the contact or its magnet, not the backend] → The check would
  miss an open window and the GUI cannot notice it, so every contact is tested (task 1.2).
- [At id 59 `vibration` was still true 85 s after it was set. While it stays true, another vibration is no
  change and is not seen] → Task 1.3 also measures how long it stays true.
- [Opening or closing a window, or a moving shutter, may itself count as a vibration, so ordinary
  use could cause many yellow messages] → Measured on real sensors in task 1.3. If it is a nuisance,
  the sensitivity is lowered on the contacts (the user's choice), not filtered in the GUI.
- [A vibration while the live connection is down is missed] → Accepted; only the pulse is sent.
- [A contact reports open although the window is closed, as id 62 "UG Fenster Nähbereich" did on
  2026-12-18] → It raises the red message on every "Alle WEG" until it is fixed; no exception list in
  the GUI. A faulty contact is disabled in the backend (62 is, until it is replaced) and is then
  skipped, so its window is not checked.
- [A dead contact keeps its last value and counts as closed] → Accepted here; the contacts page
  shows the last report.
- [Moving the flood alarm's data code could break it] → Pure move, existing scenarios re-checked.

## Migration Plan

Backend fix first, then the frontend by push to master. Rollback: revert the frontend commit. The
`localStorage` entries are ignored by the old version.
