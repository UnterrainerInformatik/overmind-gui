## Context

`FloorplanClimateDialog.vue` already handles mode and fan with a shared `pickChoice(value, pendingField, timerField, reported, send)` flow: set a pending value, start a confirmation timer, send via `appliancesService.climateCommand`, clear the pending value when the SSE echo matches, or show the reported value plus a hint on timeout/error. The dialog subscribes to all of its appliance's paths (`**`), so `swingH` / `swingV` already arrive live. The server's swing echo takes about 1.5–1.8 s (server design D2 of `faikout-swing-horizontal`).

## Goals / Non-Goals

**Goals:**
- Two independent switches that reuse the existing pending/confirm flow.

**Non-Goals:**
- Showing swing on the plan card; no change to the plan's SSE selection.
- A louvre position, or the combined `swing` command.

## Decisions

### D1: Reuse `pickChoice` with boolean values

The switches go through `pickChoice` with `pendingSwingV` / `pendingSwingH` and their own timers. `pickChoice` compares with `String(reported) === value`, so the switch passes `'true'` / `'false'` as the choice value and the service call converts back to a boolean. Alternative: a separate boolean flow. Rejected: a second copy of the timer/hint logic for the same behaviour.

The confirm watcher for `app.state.swingV` / `swingH` compares `String(v)` with the pending value, like the fan watcher.

### D2: `v-switch` per direction, shown value = pending ?? reported

Each row is a Vuetify `v-switch` whose `input-value` is the pending value if set, else `swingV === true`. It shows `loading` while pending and is disabled while offline. A missing value (`null`/`undefined`) shows as off, per spec. Alternative: toggle buttons like mode/fan. Rejected: an on/off per direction is what a switch is for, and two buttons per direction would double the row.

The switch is placed after the fan choice, both on one row on wide screens and stacked below 420 px, matching the existing narrow-screen rule.

### D3: Two service helpers

`appliancesService.climateSwingV(id, on)` and `climateSwingH(id, on)` call the existing `climateCommand` with a boolean param; `climateCommand`'s value type widens to `number | string | boolean`.

### D4: Confirmation timeout

The swing switches use the existing choice timeout (15 s). The echo takes under 2 s, so this only matters when the device does not answer; a separate constant is not worth it.

## Risks / Trade-offs

- [`v-switch` flips its own visual state on click before the pending value is set] → bind `input-value` and handle `change`, so the shown value always comes from pending/reported.
- [Units 217–220 have no module yet] → they are offline, so the switches are disabled there; verification runs against 216 only, with the user's go for the live write.

## Migration Plan

Deploy by push to master as usual; rollback is reverting the commit. No server or DB change.
