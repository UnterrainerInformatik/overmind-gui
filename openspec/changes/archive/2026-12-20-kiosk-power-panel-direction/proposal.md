## Why

The grid and battery tiles of the kiosk energy panel split into two halves with zero in the middle, so each direction only gets half the tile width and the reader has to know which half means what; the two tiles also use different colours for the same idea (battery discharge is yellow, grid import orange to red). The user decided on 2026-12-20 (UI/UX review, proposal H) that direction is shown by one full-width bar whose colour and growth direction say whether the house gains or loses energy.

## What Changes

- The grid tile and the battery tile each show **one bar over the whole tile width** instead of two half-width bars around a centre zero.
- Feed-in to the grid and charging the battery: green, growing from left to right.
- Grid import and battery discharge: orange, growing from right to left. Battery discharge is no longer yellow, grid import no longer shifts to red.
- The value on these two tiles is shown as a magnitude without a minus sign; the bar carries the direction (as in `ai/mocks/kiosk-mock.html`).
- The panel configuration states per tile which sign means "the house draws from this source", replacing `isNegativeEnabled`.
- The mapping from a reading to bar direction, colour and fill becomes a pure function with unit tests.
- Unchanged: all values, icons, maxima, the state-of-charge segments under the battery tile, the detail view on the back face, all other tiles, the panel size.

## Capabilities

### New Capabilities
- `kiosk-energy-panel-direction`: how the energy panel's two-directional tiles (grid, battery) show direction, colour and magnitude of the power flow.

### Modified Capabilities

None. `kiosk-energy-panel-details` (flip to details) keeps its requirements.

## Impact

- `src/components/KioskPowerPanel.vue`: template of the directional tiles, colour helpers.
- `src/views/KioskOverview.vue`: configuration of the grid tile (appliance 145) and the battery tile (appliance 177).
- New `src/utils/powerBar.ts` and `tests/unit/powerBar.test.js`.
- No backend change, no new dependency, no new i18n text.
