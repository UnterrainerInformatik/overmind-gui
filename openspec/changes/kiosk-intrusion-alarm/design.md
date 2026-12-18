## Context

The open-window check (`kiosk-away-window-check`) already runs on every kiosk device: a renderless
producer (`KioskWindowAlerts.vue`) polls the away plan (id 65) every 2 s, keeps the contacts live
with `LiveApplianceList` (REST every 60 s plus an SSE transport) and posts messages to the info bar
registry. `LiveApplianceList` handles one appliance type and only boolean/number values.

Live data (2026-12-18), as the tag rule below selects it:

| Trigger | Appliances (id) | State path |
|---|---|---|
| Staircase motion | 115 Stiege UG-EG – EG, 118 Stiege UG-EG – UG, 113 Stiege EG-OG – EG, 112 Stiege EG-OG – OG | `motions[0].motion` (boolean) |
| Basement motion | 68 UG Hauptraum, 92 Technikraum, 104 Workshop | `motions[0].motion` |
| Basement light | 116 Licht UG Hauptraum (RELAY), 96 Dimmer Technikraum, 102 Dimmer Workshop, 119 Licht Stiege UG-EG (RELAY), 117 Dimmer UG Atrium | `relays[0].state` (`"ON"`/`"OFF"`) |
| Window/door | every enabled `CONTACT_SENSOR` except 34 | `closures[0].open`, `closures[0].tilt` |

117 "Dimmer UG Atrium" was wrongly tagged `Erdgeschoss`; its tag was corrected to `Keller` on
2026-12-18. The two
occupancy test sensors (205, 206) and the BLE motion test device (194) are not motion sensors of
the rule. Most basement lights are switched by their motion sensors ("Schaltung Ein"), so a light
and its sensor usually trigger together; the light also catches someone using the switch.

## Goals / Non-Goals

**Goals:**
- Detection in the GUI that works now, on every device that has a kiosk page open.
- One away poll for both producers.

**Non-Goals:**
- A siren, or an alarm state shared between devices; confirming stays per device.
- Detection when no kiosk page is open: that is the server's part (D9).
- New settings UI for choosing sensors.

## Decisions

### D1 Shared away state
The away poll moves out of `KioskWindowAlerts.vue` into `src/utils/awayState.ts`: a
`Vue.observable({ away, since })` with a reference-counted poll (start on the first user, stop
after the last). `since` is the plan's `editedOn`, parsed as UTC. Both producers read it.
*Alternative*: each producer polls on its own. Rejected: twice the requests for the same answer.

### D2 Armed time from the server's switch time
Armed when `away && Date.now() >= since + 5 min`. Using the plan's `editedOn` makes the 5 minutes
survive a reload and count the same on every device, whether away was set on a kiosk or with the
switch at the entrance. *Alternative*: the moment this device first saw away. Rejected: a reload
during the 5 minutes would restart them, and a device switched on later would wait again.

### D3 Selection by tags, not by ids
A motion sensor counts if it is an enabled `MOTION_SENSOR` with the tag `Keller` or a tag starting
with `Stiege`; a light if it is an enabled appliance with `usageType` `LIGHT` and the tag `Keller`.
Swapping a device (as with the window contact 59 → 195) moves name and tags to the new id, so the
rule keeps working. *Alternative*: id constants like `ENTRANCE_DOOR_ID`. Rejected for the triggers:
the sensors are about to be replaced; ids stay for the entrance door and the away plan.

### D4 `LiveApplianceList` for several types and text values
Options grow from `type` to `types: string[]` plus an optional `filter(appliance)`. The REST load
asks once per type in parallel and keeps the existing timeout, merge and SSE-wins rules; one SSE
transport covers all selected ids. `isValue` also accepts strings, so `"ON"`/`"OFF"` are followed.
The flood alarm and the window check pass `types: [<their type>]`.

### D5 Triggers from changes only
A new producer `KioskIntrusionAlarm.vue` (renderless, mounted in `App.vue` in kiosk mode) has its
own `LiveApplianceList` over contacts, motion sensors, relays and dimmers, filtered by D3. Its
`onChange(app, path, value, previous)` raises a trigger only when armed and `previous` is known:
motion `false → true`; light `previous !== "ON" → "ON"`; contact state (via `contactState`) from
closed to open/tilted or tilted to open. Changes found by a REST reload count too, which catches a
missed SSE update. `LiveApplianceList` calls `onChange` only after all values of one load or live
update are written, so a window's `open` and `tilt` arriving together are judged as one state (found
in the Puppeteer test: written one by one, a tilted window was reported as opened). The rules are pure functions in `src/utils/intrusionAlarm.ts`, unit-tested in
plain node.

### D6 Entries, storage and message
Entries `{ id, kind, name, time }`, one per appliance, first time kept, in trigger order, stored in
`localStorage` (`kioskIntrusion`), because the page reloads itself after losing the server. The
message is `error`, `pulse: true`, icon `security` (or `notifications_active`), route
`/app/kioskmovement`, priority `PRIORITY_INTRUSION = 75` (above `PRIORITY_HIGH` 50 of the
open-window message, below `PRIORITY_ALARM` 100 of the water alarm). Confirming empties the list.
Texts: `page.kiosk.intrusion.{title, motion, light, open, tilted}`.

### D7 Tone with Web Audio
A generated two-tone beep (oscillator, about 0.4 s every 2 s) while the list is not empty, so no
audio file is needed. If the `AudioContext` is suspended (autoplay rule), it is resumed on the first
`pointerdown`/`keydown`. Stops on confirm and when the producer is destroyed.
*Alternative*: an `<audio>` element with a file. Rejected: same autoplay limit, plus an asset.

### D8 Vibration removed
The vibration path, `vibrationStarted`, `addVibration`, the yellow messages, the texts and their
tests are removed. On start the producer deletes the old `kioskVibrations` key once.

### D9 Server part
A separate proposal for `java-overmind-server` (handed to the server session) makes the server
watch the same triggers and send a push, so an alarm also arrives when no kiosk page is open.
The GUI does not wait for it. *Alternative*: detect only in the server and let the GUI show its
alarm state, with confirmation shared between devices. Better long term, but it needs an API that
does not exist; it can replace D5 later without changing the specs' behaviour.

## Risks / Trade-offs

- [The robot vacuum reaches a staircase sensor on the ground floor (113, 115)] → The user confirmed
  it does not; if that changes, leave the EG sensors out (tag change, no code).
- [A plan switches a basement light on while away] → The user confirmed that no plan switches lights
  on; "Alle WEG" switches them off.
- [The tablet's clock is off] → The 5 minutes shift by the difference; minutes are tolerable.
- [No kiosk page open, or the tablet sleeps] → No alarm from the GUI; the server part covers it.
- [Sound blocked after a reload until someone touches the screen] → Accepted (browser rule); the
  red message is there regardless.
- [Replacement motion sensors (BLE) report `motion` in another place in their state] → Like the
  contacts, the server must map them to `motions[0].motion` before they are swapped in.
- [A missed SSE update while the REST load also misses the short change] → A light or window stays
  changed and the next load finds it; a short motion pulse can be lost.

## Migration Plan

Deploy with the push to master. Rollback: revert the commit; the stored `kioskIntrusion` key is
then ignored.
