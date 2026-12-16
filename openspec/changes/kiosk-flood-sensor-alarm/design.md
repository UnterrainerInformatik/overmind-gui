## Context

See proposal.md for the motivation. Facts that shape the approach, checked in the code and read-only against the live backend on 2026-12-16:

- Appliance 202 has no `type` and no `iconPos` yet, and `batteryDriven` is false. Its `state.floods[0].flood` is live. The class is `info.unterrainer.server.overmindserver.vendors.shelly.appliances.ShellyFloodAppliance`.
- The device sleeps and reports a few times a day. Nobody has seen a real `flood: true` message yet.
- The plan draws a battery device as a `BatteryIndicator` only. A motion sensor shows its state through its coloured room polygon (`imgMapCoords`). The water sensor gets no polygon, so without a drawing of its own a wet sensor would look the same as a dry one.
- `addOnOffStateTo` checks staleness before it looks at the type, so an old `flood: true` would become `error`.
- The plan only lives on the plan pages. The alarm needs its own data source.

## Goals / Non-Goals

**Goals:**
- One definition of "wet", used by the bar, the plan, the dialog and the appliances page.
- No layout change on any page while there is no alarm.

**Non-Goals:**
- A general alarm system for other device types.
- Changes to the SSE client or to the backend contract.

## Decisions

### D1: "Wet" is one pure function
A new `src/utils/floodState.ts` without imports exports `isFlooded(app)`, true only for `state.floods[0].flood === true`, and `floodedAppliances(apps)`, which keeps the enabled `FLOOD_SENSOR` appliances that are flooded. It is free of imports so that `tests/unit/run.js` can load it, like `planPosition.ts`. Neither function looks at `lastTimeOnline`.

### D2: Wet wins over stale
In `addOnOffStateTo`, a `FLOOD_SENSOR` that is flooded becomes `on` before the staleness check. Otherwise the normal order holds: stale or without a value becomes `error`, dry becomes `off`.

### D3: The alarm is a component in `App.vue`
`KioskFloodAlarm.vue` is mounted in `App.vue` while kiosk mode is active, so it survives page changes like the audio bar. It selects sensors by type, not by the id 202, so a second sensor needs no GUI change.

Alternative: a panel on each page. Rejected, because every new page could forget it.

### D4: Data source: REST for the list, SSE for changes
On mount the component loads `/setup/appliances?type=FLOOD_SENSOR`, keeps the enabled ones of that type, and registers one transport for `floods[0].flood` of those ids, without `minValueDelta`. It repeats the load every 60 s, or after 30 s if a load failed, and registers the transport again only if the set of ids changed. A failed load keeps the last known state and shows no error message, also while the backend does not know the type yet. A failed transport registration is tried again at the next load and does not stop the loads. A load result must not overwrite a flood value that arrived over SSE while the request was running or up to 5 s before it, because the server sends a change over SSE before it is in the database. It also must not replace a known value by a missing one. A request without an answer counts as failed after 20 s. Values are written with `setPathValue`. The timer and the transport are released on destroy.

Alternative: SSE only. Rejected, because the ids come from REST anyway and the repeated load covers missed updates and sensors added later. The type filter keeps the answer small, while the full list is about 160 KB. The server answers an unknown type with the full list, so the type is checked again in the GUI.

### D5: The bar is a `v-system-bar` with `app`
Vuetify then moves the page content below the bar and gives the space back when it goes. Parts fixed to the top edge (audio page, events timeline) and dialogs do not follow by themselves: they use `--kiosk-top-inset`, which `App.vue` sets to the height of the bar. The dialogs of the audio bar close on a page change, so that they do not cover "Melder" after a tap. Its z-index is raised above that of dialogs. The height is 48 px, so it is easy to tap. With `prefers-reduced-motion` the bar is solid red instead of pulsing.

Alternative: a `position: fixed` element. Rejected, because it would cover the top tiles.

### D6: A plan card of its own
`Floorplan.vue` gets `isFlood(area)` and a flood card built like the climate card (`plan-card`, `placementStyle`, so the anchor works). The `BatteryIndicator` is skipped for flood sensors, and the card carries the battery level. The existing error icon covers the error state.

Alternative: ask for `imgMapCoords` and colour the room. Rejected, because the Technikraum polygon already belongs to motion sensor 92 and the two colours would mix.

### D7: The page filters by class
`KioskMovement.vue` filters by `classFqn` today. The flood class is added to that list. `COMPACT_PATHS.FLOOD_SENSOR` holds `floods[0].flood`, `batteries[0].batteryLevel` and `lastTimeOnline`, and `DETAIL_PATHS.FLOOD_SENSOR` holds `**`.

## Risks / Trade-offs

- [A real `flood: true` was never seen, so its shape is an assumption] → Simulate it in the GUI test, and test once with the real sensor in water after both deployments.
- [Once the emails are off, nobody is warned away from a panel, and a dark or unwatched screen warns nobody] → Accepted by Gerald for the emails on 2026-12-16 (backend design). The emails go off only after the live test in task 5.3. Sound or push messages can follow as a change of their own.
- [While the server is unreachable, new water goes unnoticed] → The existing dark red page background shows a lost live connection. A running alarm stays.
- [If the sensor dies while wet, the alarm stays for good] → Wanted. Disabling the appliance ends the alarm at the next load, after about a minute.
- [A dead dry sensor raises no alarm, although it can no longer warn] → "Melder" shows it as an error after 24 hours, but only there. Accepted by Gerald for now on 2026-12-16.
- [The overview exactly fills the tablet, so it scrolls during an alarm] → Accepted for the time of the alarm.
- [Pages that use the full viewport height, such as the audio page, may overflow by the height of the bar] → Check every kiosk page with a simulated alarm.
- [Persons, events, archive and migrations do not switch kiosk mode on themselves, so opened directly or reloaded they show the desktop layout, without an alarm bar] → Existing behaviour, matches "Outside kiosk mode the bar SHALL NOT be shown". Reached from a kiosk page they show the bar.
- [On narrow screens the card may touch the Technikraum motion sensor at "115,150", because cards do not shrink with the plan] → Check at mobile width. The position is data and can be changed without a deployment.

## Migration Plan

1. The backend deploys `FLOOD_SENSOR` and changes row 202.
2. The GUI deploys. The reverse order also works: without the type there is no alarm, and without `iconPos` no card.
3. Reload the open kiosk pages once, so that they run the new version.
4. Test with the real sensor: wet, then dry.
5. Only then does the backend change switch off the emails.

Rollback: revert the GUI commit. The backend data can stay.
