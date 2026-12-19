## Context

See proposal.md. The "Fenster / Klima" page (`src/views/KioskContact.vue`) renders `Floorplan.vue` with a `classFqnFilter`; `Floorplan.vue` draws icons at `iconPos` and `FloorplanDialogFactory.vue` picks the detail dialog by `classFqn`. The climate unit (`FloorplanClimateDialog.vue`, spec `kiosk-climate-floorplan`) is the closest pattern: card with main value, dialog with +/- stepper, pending value until the state confirms, offline handling, commands via `appliancesService` → `/execute`. State fields and commands of the heat pump: `java-overmind-server/ai/draft-viessmann-heat-pump-for-frontend.md` and spec `viessmann-heat-pump` there.

## Goals / Non-Goals

**Goals:**
- Every heat pump setting Gerald changes at the panel today, reachable from the kiosk in two taps.
- A faulty automation is obvious on the plan and can be stopped/released from the same place.

**Non-Goals:**
- Time programs, air flows per level, minimum bypass temperature (not writable).
- History charts.
- Showing the brake on other kiosk pages (the server push covers being away from the page).

## Decisions

### D1 — Card in `Floorplan.vue`, dialog `FloorplanHeatPumpDialog.vue`
Add the class to the page's filter and a card branch next to the climate card, a new dialog dispatched in `FloorplanDialogFactory.vue`. Mirrors the climate unit, so styling, offline handling and live updates come for free.

### D2 — Controls
Operating program and ventilation program as button toggles (`v-btn-toggle`), the two temperatures as +/- steppers like the climate dialog (debounced: the command goes out 1 s after the last tap), one-time hot water as a start/stop button reflecting `hotWaterOnce`. Pending values per control, cleared when the state matches or after 90 s (the bridge confirms after about 60 s).

### D3 — Brake
Banner + "Sperre lösen" with the existing `ConfirmDialog.vue`. Controls disabled while engaged, so no command is sent that the gateway would reject anyway.

### D4 — Ranges as constants
The ranges (18–26, 10–30) are constants in the dialog matching the server actor; the server rejects anything else, so a mismatch only disables a step, never sends a wrong value.

## Risks / Trade-offs

- [Server fields not yet deployed (`writeBrake`, `roomTemperature`)] → the banner and the room set temperature control are shown only when the state carries the field; `roomTemperature` failures are shown like any refused command.
- [`0A7E` reads "off" for up to 20 s after a ventilation write] → the level shows 0 briefly; the dialog shows the ventilation program as pending meanwhile, so it does not look like a fault.
- [Appliance 178 has no `iconPos`] → nothing is drawn until Gerald places it; a rollout task.
