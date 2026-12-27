## Why

The two robot vacuums can only be started, paused or sent home in two vendor apps. The server gets these commands
(java-overmind-server change `vacuum-commands`, not built yet on 2026-12-27); the panels need the buttons.

## What Changes

- A tile "Saugroboter" on the overview, with the state of the vacuums on it, opens a page of its own.
- The page has one tab per floor, the ground floor first, because it is cleaned more often. Each tab shows the state of
  its vacuum.
- In a tab the main control is a switch: on sends the vacuum over its whole floor, off ends the job and sends it back
  to its station.
- Two smaller buttons: "Eingangsbereich" (ground floor only) and "Pause" or "Weiter".
- A command that has no visible effect is reported.

## Capabilities

### New Capabilities

- `kiosk-vacuum-page`: the page, its tabs, the switch and its commands.

### Modified Capabilities

- `kiosk-overview-tiles`: the tile "Saugroboter" and its state line.
- `kiosk-frame`: the page title.

## Impact

- New `src/views/KioskVacuum.vue`, `src/components/KioskVacuumPanel.vue`, `src/utils/vacuumState.ts`; route
  `/app/kioskvacuum`.
- `KioskOverview.vue`, `src/utils/overmindUtils.ts` (type `ROBOT_VACUUM`), both locale files.
- Needs `vacuum-commands` on the server; there the commands are first tried on the devices, which may still change
  them.
- Implemented after `kiosk-wake-alarm` (Gerald, 2026-12-27); both change the row of navigation tiles, and the spec
  texts here build on it.
- Mock: `ai/mocks/kiosk-vacuum-wake.html`.
