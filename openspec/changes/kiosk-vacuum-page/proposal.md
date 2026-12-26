## Why

The two robot vacuums can only be started, paused or sent home in two vendor apps. The server gets these commands
(java-overmind-server change `vacuum-commands`); the panels need the buttons.

## What Changes

- A tile "Saugroboter" on the overview, with the state of the vacuums on it, opens a page of its own.
- The page shows one card per vacuum: name, floor, state, and its own buttons to pause or resume and to cancel and
  return to the station.
- Three start buttons: the whole ground floor, the entrance area, the whole upper floor. The ground floor is cleaned
  more often, so its buttons come first.
- A command that has no visible effect is reported.

## Capabilities

### New Capabilities

- `kiosk-vacuum-page`: the page, its cards and its commands.

### Modified Capabilities

- `kiosk-overview-tiles`: the tile "Saugroboter" and its state line.
- `kiosk-frame`: the page title.

## Impact

- New `src/views/KioskVacuum.vue`, `src/components/KioskVacuumCard.vue`, `src/utils/vacuumState.ts`; route
  `/app/kioskvacuum`.
- `KioskOverview.vue`, `src/utils/overmindUtils.ts` (type `ROBOT_VACUUM`), both locale files.
- Needs `vacuum-commands` on the server.
