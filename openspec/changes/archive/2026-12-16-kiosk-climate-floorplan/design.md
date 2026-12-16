## Context

- **Server:** `FaikoutClimateAppliance` (java-overmind-server, change `faikout-daikin-climate`) has the state DTO `FaikoutStateJson`. Its fields are `online`, `rssi`, `power`, `mode` (heat/cool/auto/dry/fan/humidify), `fan` (auto/quiet/1–5), `swingH`, `swingV`, `econo`, `powerful`, `quiet`, `setTemperature`, `roomTemperature`, `outsideTemperature`, `liquidTemperature`, `humidity`, `compressorFrequency`, `fanReported` and `swingReported`.
  - The actor is `climate`, with `on`, `off`, `toggle`, `mode(String)`, `temperature(Double)` (10–32), `fan(auto|quiet|1–5)`, `swing(Boolean)`, `econo` and `powerful`.
  - Commands do not write the state; only the device's report does.
  - Measured echo latency: power 1–2 s, temperature about 2 s, fan about 4 s, mode about 7 s.
- **GUI view:** `KioskContact.vue` is a `<Floorplan>` filtered by `classFqnFilter` (the window contact and HT classes) with `displayEnhancedDialog`.
  - `Floorplan.vue` builds its areas from the appliance fields `iconPos` and `imgMapCoords`.
  - It draws HT cards at `iconPos` and fills polygons on a canvas.
  - It opens `FloorplanDialogFactory`, which picks the dialog body by classFqn in `mapFqn()`.
- **Live state:** one SSE transport for the plan carries the paths from `pathsForApplianceType(type, 'compact')` in `overmindUtils.ts`. An unknown type only gets `lastTimeOnline`. The plan transport and the dialogs use `minValueDelta: 1.0`.
- **Commands:** they go through `appliancesService` → `POST /execute {applianceId, actorPath, commands:[{name, params}]}`.

## Goals / Non-Goals

**Goals:** see the [spec](specs/kiosk-climate-floorplan/spec.md). The climate code is added beside the existing floor plan code without changing how the other floor plan views behave.

**Non-Goals:**
- swing, econo or powerful controls
- automation
- the outside temperature
- a climate entry in the non-kiosk `Appliances` list
- the `humidify` mode (FTXA20E does not offer it; the server accepts no such command)

## Decisions

- **D1 – Which appliances load.** Add the Faikout classFqn to `KioskContact`'s `classFqnFilter`, which stays classFqn-based like its other entries. Do not switch the view to `applianceTypeFilter`.
  - *Alternative considered:* filtering by `type: 'CLIMATE'`. It would mix two filter styles in one view.
  - The climate checks in Floorplan and dialogs still go by `type === 'CLIMATE'`, so later climate vendors fit in without new code.
- **D2 – The card.** Add a new `v-card` block in `Floorplan.vue` next to the HT card, using `isClimate(area)`.
  - Content: the `ac_unit` icon (or `hvac`), the set temperature, and while on a mode icon: `local_fire_department` for heat, `ac_unit` for cool, `autorenew` for auto, `air` for fan, `water_drop` for dry.
  - Colours: heat orange, cool blue, other modes teal; off is grey.
  - Click: `areaClicked($event, area, true)`, the same as the HT card.
  - `addOnOffStateTo` gets a `CLIMATE` branch (`power` → on/off) so that the generic on/off logic (`isOn`, quick actions) works.
  - There is no polygon (`imgMapCoords` stays empty), so the canvas ignores the unit.
- **D3 – Offline.** `isError` already covers a stale `lastTimeOnline` (2 min, since the unit is not battery-driven). Add `state.online === false` for `CLIMATE`.
  - An error area is drawn by the existing error avatar (`bolt`), as with all other appliances.
  - That avatar is clickable, so the dialog opens and shows "offline".
- **D4 – Live paths.** `COMPACT_PATHS.CLIMATE = ['power','mode','fan','setTemperature','roomTemperature','humidity','compressorFrequency','online','lastTimeOnline']`.
  - The plan transport sets `minValueDelta: 1.0`, and the server drops numeric changes below it, so a 0.5 °C step would never reach the plan. The `CLIMATE` appliances therefore get a second transport of their own without `minValueDelta`, feeding the same update callback. The other appliances keep the 1.0 threshold.
  - The dialog subscribes with `['**']` like `FloorplanHTDialog`, but without a `minValueDelta` (its 1.0 would swallow 0.5 °C changes).
- **D5 – The dialog.** Add a new `FloorplanClimateDialog.vue`, mapped in `mapFqn()` to the Faikout classFqn. `getActorPathOf` returns `'climate'` for `CLIMATE`.
  - On/off uses the existing `DebouncedOnOffButton`, which sends `on`/`off` to the actor path. It read `relays[0].state` directly, so it learns `CLIMATE` (on from `state.power`, actor path `climate`, a `disabled` prop, a 10 s unlock when no echo comes).
  - The set temperature is −/+ buttons around a large value. A local value counts up or down, and a debounce of about 800 ms sends `temperature` with the final value.
  - The local value is shown as pending until the device reports it. If there is no echo within 10 s, or the call fails, the reported value comes back with a hint.
  - Mode and fan are `v-btn-toggle` groups. A click sends at once. The active button follows the reported state, and the clicked one is marked as pending.
  - Read-only row: room temperature, humidity, and the compressor hint (`compressorFrequency > 0`).
- **D6 – Service.** `appliancesService` gets `climateMode(id, mode)`, `climateTemperature(id, value)` and `climateFan(id, fan)`. They follow the `setBrightness` pattern with actor path `climate`.
- **D7 – Position data.** The unit's `iconPos` is set in the appliance row (the same mechanism as every plan icon). There is no hard-coded position in the GUI.
  - The coordinates for KlimaStefan (Zimmer Stefan, near the HT card but not on top of it) are picked from `plan.png` and agreed with the user before they are written to the production DB.

## Risks / Trade-offs

- [The heartbeat is sparse while the unit is off, so a 2-min staleness could flag a healthy unit] → Check `lastTimeOnline` gaps over the REST/SSE state of KlimaStefan while it is off before relying on it. If the gaps are larger, give `CLIMATE` its own threshold. That is a small extra decision for the user, and it does not change the rest of the plan.
- [Tests on the dev server reach production and the real unit in Stefan's room] → Do read-only checks in headless Puppeteer with writes blocked. Do the on/off and set-point round-trip only together with the user.
- [Mode echo takes up to about 7 s, so the user may tap again] → Pending marker on the clicked button. Repeating the same command is harmless.
- [The firmware updates itself, so field names could change] → The GUI reads only the server DTO, so changes stay on the server side.

## Migration Plan

1. Implement and build the code, then check it with Puppeteer (read-only).
2. With the user: write `iconPos` for KlimaStefan, then do one live round-trip.
3. Deploy (git push to master) only after the user says so.
4. Rollback: revert the commit. Without the filter entry, the plan looks as before.
