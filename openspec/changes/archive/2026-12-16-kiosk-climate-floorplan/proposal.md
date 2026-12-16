## Why

The server now offers the Daikin air conditioners (RevK Faikout module, MQTT) as `CLIMATE` appliances. The first unit, KlimaStefan, has been live since 2026-12-14, and four more `Klima<Room>` units will follow. The GUI cannot show or switch them yet. They belong in the existing "Fenster / Klima" kiosk floor plan, which already shows room temperature and humidity per room, so the units appear where they really hang and can be switched there.

## What Changes

- The "Fenster / Klima" floor plan (`KioskContact`) also loads the Faikout climate appliances (`FaikoutClimateAppliance`, type `CLIMATE`).
- Each unit is drawn at its `iconPos` as a small air-conditioner card. The card shows on/off (by colour and icon), the mode, and the set temperature. The unit has no polygon of its own; the room polygon keeps its HT temperature colour.
- An offline unit (stale `lastTimeOnline`, or `state.online === false`) is shown in the existing error style.
- Tapping the card opens a new climate detail dialog with:
  - on/off
  - set temperature −/+ in 0.5 °C steps (10–32 °C)
  - mode: heat / cool / auto / fan / dry
  - fan: auto / quiet / 1–5
  - read-only: room temperature, humidity, and a "compressor running" hint when `compressorFrequency > 0`
- All commands go to the appliance's `climate` actor through the existing `/execute` endpoint. The display changes only when the device confirms the new value over SSE.
- The floor plan's SSE transport streams the climate state fields (`power`, `mode`, `fan`, `setTemperature`, `roomTemperature`, `humidity`, `compressorFrequency`, `online`) for `CLIMATE` appliances.
- Not included: outside temperature (it already comes from Viessmann), swing/louvre control, automatic on/off and PV-yield coupling. These may follow later.

## Capabilities

### New Capabilities
- `kiosk-climate-floorplan`: showing and operating air conditioners on the "Fenster / Klima" kiosk floor plan (plan card, offline state, detail dialog, commands, live updates).

### Modified Capabilities
<!-- none: the floorplan detail dialog and live-update specs stay valid; climate is added beside them -->

## Impact

- **Code:**
  - `src/views/KioskContact.vue` (filter)
  - `src/components/floorplan/Floorplan.vue` (climate card)
  - `src/components/floorplan/dialogs/FloorplanDialogFactory.vue` (mapping, actor path)
  - new `FloorplanClimateDialog.vue`
  - `src/utils/overmindUtils.ts` (`CLIMATE` paths and icon)
  - `src/utils/webservices/appliancesService.ts` (climate commands)
  - locales `de-AT` / `en`
- **Data:** every climate appliance row needs an `iconPos` (plan coordinates). This is a write to the production DB, done together with the user.
- **Server:** no change; it uses the existing `climate` actor and the `FaikoutStateJson` fields.
- **Devices:** commands reach the real unit in Stefan's room. Live tests are done only with the user.
