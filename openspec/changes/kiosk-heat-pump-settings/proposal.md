## Why

The Viessmann heat pump with its ventilation unit (appliance 178) can now be controlled from Overmind (server change `viessmann-vcontrold-repair`, follow-up `viessmann-brake-and-room-temperature` in java-overmind-server). Gerald switches operating program, ventilation and hot water by hand at the control panel in the basement today. He wants these heating settings on the "Fenster / Klima" kiosk page, next to the air conditioners, and needs to see and release the write brake that stops a faulty automation.

## What Changes

- A heat pump card on the "Fenster / Klima" floor plan at the appliance's plan position: operating program, room temperature and set point, ventilation level, and a clear warning style while the write brake is engaged or the bridge is unhealthy.
- A detail dialog with the controls: operating program (heating + hot water / hot water only), room set temperature (18–26 °C, whole degrees), ventilation program (basic / automatic / Boost / Quiet), ventilation set temperature (10–30 °C), one-time hot water start/stop; read-only information (ventilation level and air flow, compressor, hot water temperature, last command result); a banner with a release button while the brake is engaged; a warning while manual operation is active.
- Commands go through `/execute` (actor `heatPump`); the dialog shows the requested value as pending until the state reports it, like the climate dialog.

## Capabilities

### New Capabilities
- `kiosk-heat-pump-floorplan`: the heat pump card and its detail dialog on the "Fenster / Klima" kiosk plan.

### Modified Capabilities
<!-- none: kiosk-climate-floorplan keeps its requirements; the heat pump is added next to it -->

## Impact

- Code: `src/views/KioskContact.vue` (class filter), `src/components/floorplan/Floorplan.vue` (card rendering), `FloorplanDialogFactory.vue` (dispatch), new `FloorplanHeatPumpDialog.vue`, i18n strings, tests.
- Data: appliance 178 needs an `iconPos` on the plan (Technikraum, basement); Gerald places it.
- Depends on the server: brake state and `releaseBrake`/`roomTemperature` arrive with `viessmann-brake-and-room-temperature`; until then the dialog hides what the state does not carry. Source of the state fields and commands: `java-overmind-server/ai/draft-viessmann-heat-pump-for-frontend.md`.
