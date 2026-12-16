## Why

The Technikraum in the basement has a Shelly Flood water sensor (appliance 202), but the GUI shows it nowhere. Today only an email announces water. Gerald wants those emails switched off once the panel alarm has been seen working, so the panel becomes the only water alarm and has to be reliable on whatever kiosk page is open.

## What Changes

- The kiosk page "Bewegungsmelder" is called "Melder" ("Detectors" in English). Its route stays `/app/kioskmovement`.
- The "Melder" plan also shows the water sensor, as a card of its own: dry, wet or no data, plus the battery level. Tapping it opens a detail dialog.
- While a water sensor reports water, every kiosk page shows a pulsing red bar at the top with the sensor's name. Tapping the bar opens "Melder".
- The alarm stays until the sensor reports dry. An old last report does not end it, and it comes back after a page reload. A missed live update is caught up within about a minute.
- The appliances page knows the new type `FLOOD_SENSOR` (label, icon, colour).

Decided by Gerald on 2026-12-16: the alarm is on all kiosk pages, it is a red bar and not a full-screen alarm, it cannot be acknowledged, and it makes no sound (confirmed knowing that the emails go away). A sensor that stops reporting is only shown as an error on "Melder" for now.

Not part of this change: sound, push messages to phones, an alarm outside kiosk mode, and an alarm for a sensor that stops reporting.

## Capabilities

### New Capabilities
- `kiosk-flood-alarm`: the alarm bar on all kiosk pages while a water sensor is wet
- `kiosk-detectors-page`: the "Melder" page, with the motion sensors and the water sensor on one plan

### Modified Capabilities

None. The plan's anchor, detail dialog and SSE requirements stay as they are.

## Impact

- **Code**: `App.vue`, a new alarm component, `KioskMovement.vue`, `Floorplan.vue`, `FloorplanDialogFactory.vue`, a new flood dialog, `overmindUtils.ts`, `AppliancePanel.vue`, both locale files.
- **Backend (java-overmind-server, change `shelly-flood-sensor`, not implemented yet)**: for appliance 202, `type` becomes `FLOOD_SENSOR`, `batteryDriven` becomes true and `iconPos` becomes "124,57,T". No new endpoint. It switches the emails off last, after the live test of this change. Until the type is set, the GUI change has no visible effect apart from the page name.
- **Dependencies**: none.
