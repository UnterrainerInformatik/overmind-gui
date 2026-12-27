## Why

The server has wake alarms with a sunrise and natural sounds (java-overmind-server change `wake-alarm`, deployed
2026-12-27). They have to be seen and set on the panels and on the phone in bed.

## What Changes

- A tile "Wecker" on the overview, with the next ring on it, opens a page of its own.
- The page shows the map of the rooms. A room with an alarm shows its next wake time in its centre and the time left
  until it rings.
- A tap on a room opens its alarms, at most five: change, switch on and off, mute (light only), delete, add.
- Theme, weekdays, volume and lead time of the light can be set, and a theme can be previewed.
- A running alarm or preview can be stopped.
- On the phone the page shows the floor with the alarm rooms and the room's list below it, without a tap.
- The type scale gets a step of 48 px for the digits of a time entry.

## Capabilities

### New Capabilities

- `kiosk-wake-alarm`: the page with the room map, the alarms list, the editor, preview and stop.

### Modified Capabilities

- `kiosk-overview-tiles`: the tile "Wecker" and its state line.
- `kiosk-frame`: the page title.
- `design-tokens`: the type scale.

## Impact

- New `src/views/KioskWakeAlarm.vue`, `src/components/alarm/` (room map, list, editor), `src/utils/wakeAlarm.ts`,
  `src/utils/webservices/wakeAlarmService.ts`; route `/app/kioskalarm`.
- The room areas come from `audioPlanGeometry.ts`, as in the Audio tool.
- `src/styles/tokens/_type.scss` and the lint rule for font sizes, `DESIGN.md`.
- Implemented before `kiosk-vacuum-page` (Gerald, 2026-12-27): its server part is ready, the vacuum's is not. The
  spec texts of `kiosk-vacuum-page` build on this change.
- Mock: `ai/mocks/kiosk-vacuum-wake.html`.
