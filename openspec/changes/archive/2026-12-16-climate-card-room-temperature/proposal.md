## Why

The climate card on the "Fenster / Klima" plan shows only the set point, right next to HT cards that show a measured temperature. The two look alike, so the set point is read as a measurement: on 2026-12-16 Klima Stefan showed 25 °C (set point, unit off) beside an HT sensor at 22 °C and looked like a 3 °C sensor error, while the unit actually measured 23 °C.

## What Changes

- The climate card shows the measured room temperature as its main value.
- While the unit is on, the card also shows the set point, smaller and after an arrow: "23,0 → 25,0 °C".
- While the unit is off, the card shows no set point.
- The detail dialog, the commands and the mode icon/colours stay as they are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `kiosk-climate-floorplan`: the card content changes from the set point to the room temperature, plus the set point while the unit is on; the live-update requirement is adjusted to match.

## Impact

- `src/components/floorplan/Floorplan.vue` (climate card template, value getters, card style) and possibly a small helper in `src/utils/overmindUtils.ts`.
- No backend change: `roomTemperature` is already in the appliance state and in the plan's live subscription.
- No new dependencies.
