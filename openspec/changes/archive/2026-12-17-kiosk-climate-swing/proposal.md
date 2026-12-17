## Why

The Daikin units swing their louvres vertically and horizontally, and the server can now switch each direction on its own (java-overmind-server change `faikout-swing-horizontal`, live since 2026-12-16). The plan's climate dialog cannot reach either yet, so the louvres can only be changed with the Daikin remote.

## What Changes

- The climate dialog on the "Fenster / Klima" plan gets two switches: "Schwenken vertikal" and "Schwenken horizontal".
- Each switch shows the device-reported `swingV` / `swingH` and sends `swingV(bool)` / `swingH(bool)` to the appliance's `climate` actor.
- Like mode and fan, a switch shows the requested value as pending until the device confirms it, and falls back to the reported value with a hint when no confirmation comes or the call fails.
- Not included: a fixed louvre position (Faikout has no such command, and swing has no reference point to time against), and the combined `swing` command.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `kiosk-climate-floorplan`: the climate detail dialog gains the two swing switches, and the climate commands gain `swingV` and `swingH`.

## Impact

- Code: `src/components/floorplan/dialogs/FloorplanClimateDialog.vue`, `src/utils/webservices/appliancesService.ts` (two command helpers), `src/locales/de-AT.json`, `src/locales/en-US.json`.
- REST: `/execute` on actor `climate` with the existing method names `swingV` / `swingH`; no server change.
- The plan card is unchanged: it does not show swing.
