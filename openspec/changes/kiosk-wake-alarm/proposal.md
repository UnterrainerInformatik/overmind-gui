## Why

The server gets wake alarms with a sunrise and natural sounds (java-overmind-server change `wake-alarm`). They have to be
seen and set on the panels and on the phone in bed.

## What Changes

- A tile "Wecker" on the overview, with the next ring on it, opens a page of its own.
- The page shows the map of the rooms. A room with an alarm shows its next wake time in its centre and the time left
  until it rings.
- A tap on a room opens its alarms, at most five: change, switch on and off, mute (light only), delete, add.
- Theme, weekdays, volume and lead time of the light can be set, and a theme can be previewed.
- A running alarm can be stopped.

## Capabilities

### New Capabilities

- `kiosk-wake-alarm`: the page with the room map, the alarms dialog, preview and stop.

### Modified Capabilities

- `kiosk-overview-tiles`: the tile "Wecker" and its state line.
- `kiosk-frame`: the page title.

## Impact

- New `src/views/KioskWakeAlarm.vue`, `src/components/alarm/` (room map, dialog, editor), `src/utils/wakeAlarm.ts`,
  `src/utils/webservices/wakeAlarmService.ts`; route `/app/kioskalarm`.
- The room areas come from `audioPlanGeometry.ts`, as in the Audio tool.
- Implement after `kiosk-vacuum-page`; both change the row of navigation tiles, and the spec texts here build on it.
