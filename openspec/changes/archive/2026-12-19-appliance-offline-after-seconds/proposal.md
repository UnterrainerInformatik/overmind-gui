## Why

Event-only devices such as the Shelly BLU Door/Window (appliance 195, "Kontakt UG Fenster Computer") only send when the contact changes and have no heartbeat. The GUI shows them as offline once `lastTimeOnline` is older than 24 h, so a window that stays shut is shown offline permanently, although the sensor works. The server now offers a per-appliance hint (`offlineAfterSeconds`, java-overmind-server change `appliance-offline-after-seconds`) that tells the GUI when to show an appliance offline. The GUI must honour it.

## What Changes

- Read the new optional top-level field `offlineAfterSeconds` (whole seconds) from the appliances that `GET /setup/appliances` and `GET /setup/appliances/<id>` deliver.
- One helper decides whether an appliance is offline:
  - field absent (or not a whole number ≥ 0): today's default, 24 h for `batteryDriven`, otherwise 2 min, unchanged;
  - `0`: never offline, whatever `lastTimeOnline` says;
  - positive N: offline once `lastTimeOnline` is older than N seconds (or missing).
- The staleness gate in `overmindUtils.addOnOffStateTo` (floor plans, window contacts, switches) and the heat pump card's stale check (`heatPump.heatPumpAlarm`) use that helper instead of their own thresholds.
- While the server does not deliver the field yet, everything behaves exactly as today.
- The field is not pushed over SSE; the normal appliance list load is enough. `lastTimeOnline` keeps arriving live as before.
- The GUI has no appliance setup editor that PUTs full rows, so nothing has to carry the field back to the server.

## Capabilities

### New Capabilities
- `appliance-offline-threshold`: when the GUI shows an appliance as offline, driven by `offlineAfterSeconds` with today's thresholds as the fallback.

### Modified Capabilities
- `floorplan-live-updates`: the staleness threshold in "Transport selection includes the staleness keep-alive path" is no longer fixed at 2 min / 24 h; it comes from the appliance-offline-threshold rule.
- `kiosk-heat-pump-floorplan`: the heat pump card's stale check follows the appliance-offline-threshold rule instead of a fixed mains threshold.

## Impact

- Code: `src/utils/overmindUtils.ts` (`addOnOffStateTo`), `src/utils/heatPump.ts` (`heatPumpAlarm`), a new small helper module in `src/utils/`, unit tests for it.
- API: reads one new optional field; no new requests, no writes.
- Depends on the server change for the visible effect (appliance 195 stops showing offline once the server delivers `0`); until then no visible change.
