## Context

Two places decide "offline" from `lastTimeOnline` today:

- `overmindUtils.addOnOffStateTo` (`src/utils/overmindUtils.ts`, staleness gate before the type switch): `batteryDriven` → 24 h, otherwise 2 min; sets `onOffState = 'error'`. Every floor plan uses it (window contacts, switches, sensors, air conditioners), and the dialogs and `DebouncedOnOffButton` read the resulting `onOffState`.
- `heatPump.heatPumpAlarm` (`src/utils/heatPump.ts`): a fixed `STALE_MS` of 2 min → `'stale'`.

No other view derives offline from `lastTimeOnline` (`AppliancePanel`, `WindowContactPanel` and `KioskMigrations` only display the time). The GUI has no appliance editor that PUTs rows, so nothing has to send the field back.

The field arrives on the REST rows (`appliancesService.getList()` / `getById()`), which the Floorplan keeps as its appliance objects; transport updates only touch `lastTimeOnline` and `state.*`, so the field stays on the object for the session.

## Goals / Non-Goals

**Goals:**
- One pure, unit-tested helper for the offline decision, used by both places.
- Identical behaviour while the server does not deliver the field.

**Non-Goals:**
- Editing `offlineAfterSeconds` in the GUI.
- Changing how groups aggregate `lastTimeOnline`.
- Changing the non-`lastTimeOnline` error reasons (AC `online: false`, heat pump bridge/brake, flood alarm before the staleness gate).

## Decisions

1. **New module `src/utils/applianceOffline.ts`** with
   - `DEFAULT_OFFLINE_SECONDS_MAINS = 120`, `DEFAULT_OFFLINE_SECONDS_BATTERY = 86400`;
   - `offlineThresholdSeconds(app, fallbackSeconds?)`: the appliance's `offlineAfterSeconds` when it is a finite whole number ≥ 0, otherwise `fallbackSeconds` if given, otherwise the battery/mains default by `batteryDriven`;
   - `isApplianceOffline(app, now = Date.now(), fallbackSeconds?)`: threshold `0` → `false`; otherwise `true` when `lastTimeOnline` is missing/unparsable (`new Date(str + 'Z')`) or `Math.abs(now - t) > threshold * 1000`.
   Pure functions, no Vue, so `tests/unit` can load them like `heatPump.ts`. `Math.abs` keeps today's behaviour for clock skew into the future.
   Alternative considered: inline the rule at both call sites. Rejected: two copies drift, as the 2 min / 24 h numbers already did.

2. **Invalid values fall back silently.** The server refuses negatives, but a non-integer or string would otherwise produce an odd threshold; treating it as absent is the least surprising display.

3. **`addOnOffStateTo`** replaces its two staleness lines with `if (isApplianceOffline(item)) { 'error'; return }`. The flood check stays before it.

4. **`heatPumpAlarm`** passes `fallbackSeconds = 120` so the heat pump keeps its fixed mains threshold even if its row ever says `batteryDriven`; `STALE_MS` goes away. Order (brake, bridge, stale) stays.

5. **Groups** use the group row's own `offlineAfterSeconds` (normally absent → default). The Floorplan copies type/state/classFqn from the first child, but copying the threshold would make a mixed group's behaviour depend on child order; groups are online when any child is, which the existing freshest-child mirror already covers.

## Risks / Trade-offs

- [The server ships later or never] → nothing changes visibly; the helper is a pure refactor until the field appears.
- [`0` hides a dead sensor] → intended by the server contract; the last-seen time is still shown in the panels, and battery level still comes with each event.
- [Spec text in `floorplan-live-updates` names `overmindUtils.ts` line numbers] → the modified requirement now names the rule instead of lines.
