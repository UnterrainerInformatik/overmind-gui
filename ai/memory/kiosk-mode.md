---
name: kiosk-mode
description: What kiosk mode is, how it is toggled, and why there is a parallel Kiosk* set of views/components.
---

# Kiosk mode

## What it is

A full-screen "wall display" mode: no app bar, no nav drawer, only the
`<router-view>`. Intended for a tablet/TV permanently mounted somewhere
showing a dashboard.

## How it's toggled

Vuex state: `gui.kioskMode` (boolean, default `false`).

Entering:

- Any Kiosk view sets it in `mounted()`:
  ```js
  mounted () { this.kioskMode(true); this.reload() }
  ```
  where `kioskMode` is mapped from `gui/kioskMode` action.
- There is an exit button in the app bar pointing to `/app/kioskoverview` —
  so from a regular view you "enter" kiosk by clicking that icon.

Exiting:

- No explicit "exit kiosk" button. The pattern is that non-kiosk views do
  **not** re-set `kioskMode(false)` on mount, so switching to a regular
  route via URL keeps kiosk mode on. ⚠ This is a known rough edge —
  kiosk mode is sticky once entered.

## Template condition

`App.vue` hides the drawer and app bar behind `v-if="!kioskMode"`:

```html
<v-navigation-drawer v-if="!kioskMode" …>
<v-app-bar v-if="!kioskMode" …>
```

## Why parallel Kiosk* components

The regular-mode components (`SwitchPanel`, `AppliancePanel`) are designed
for dense dashboards on mobile/desktop. The kiosk variants are much larger,
use iconography + huge numbers, and often show computed/aggregated data
(e.g. `KioskPowerPanel` fuses multiple appliance readings into a single
gauge). They are not refactors of the regular panels — they are parallel
components with different layouts.

**Don't try to merge them** unless you understand both dashboards — the
designs serve different purposes.

## Global kiosk chrome

`App.vue` renders a small, frameless, icon-only gear button
(`settings` icon) fixed to the bottom-right corner whenever
`kioskMode` is true — the one exception to "no chrome around
`<router-view>`" in kiosk mode. It navigates to
`/app/kioskmigrations` (`KioskMigrations.vue`), a read-only page
listing backend field-reconciliation ("migration") progress. Unlike
the primary kiosk dashboards, `KioskMigrations.vue` does **not** call
`kioskMode(true)` on mount — it's only reachable *from* kiosk mode,
so the state is already sticky.

### Info bar at the top (`KioskInfoBar.vue`)

In kiosk mode `App.vue` always renders `KioskInfoBar.vue`, a 32 px
`v-system-bar app` (z-index 2000, above dialogs). It shows **one
message** from the registry in `src/utils/kioskInfoBar.ts`, or, when
there is none, nothing: an empty bar in the neutral idle colour (no
clock: the kiosk pages already show date and time). Because
the bar is always there, `--kiosk-top-inset` (set in `App.vue` from
`$vuetify.application.bar`) is a constant 32 px in kiosk mode, and 0
outside it. Everything fixed to the top edge or sized from the viewport
height takes it off: dialogs (`_kiosk.scss`), `KioskAudio.vue`,
`EventsTimeline.vue`, `KioskMigrations.vue`, `EventMediaDialog.vue`,
and `KioskPersonen.vue` (live video, via `$vuetify.application.bar`).

Message model: `{ severity: info|success|warning|error, pulse, icon,
text, route?, priority, onAcknowledge? }`. Severity sets the colour
(classes `kiosk-info-bar--<severity>`, plus `--idle`; colours and pulse
keyframes in `_kiosk.scss`). Pulsing is off under
`prefers-reduced-motion`. A tap opens `route` unless that page is
already open.

All active messages stay in the list; the bar shows the first and a
"+n" for those waiting. Order (`selectMessage`, unit-tested in
`tests/unit/kioskInfoBar.test.js`): severity, then `priority`, then the
**oldest**. An update under the same id keeps its place.

A message with `onAcknowledge` gets a confirm button at the far right.
Confirming only counts on that device. A text that does not fit scrolls
at a constant 120 px/s (`SCROLL_PX_PER_S` in `KioskInfoBar.vue`); with
reduced motion it ends in an ellipsis.

Producer pattern (a new message source is one file): own your ids, call
`setMessage(id, message)` whenever the content changes,
`clearMessage(id)` when there is nothing to show **and** in
`beforeDestroy`. Use `PRIORITY_NORMAL` for hints, `PRIORITY_HIGH` for
things that must be noticed, never `PRIORITY_ALARM`.

Producers today, both renderless, mounted next to the bar, with a
`LiveApplianceList` (`src/utils/liveApplianceList.ts`: REST every minute
+ SSE) as data source:

- `KioskFloodAlarm.vue`: the `flood` message (error, pulsing, names of
  all wet sensors, route "Melder", `PRIORITY_ALARM`, not confirmable).
- `KioskWindowAlerts.vue` (rules in `src/utils/windowAlerts.ts`):
  - red and pulsing while the house is away ("Alle WEG" = plan 65
    enabled, polled every 2 s, so the switch at the entrance counts) and
    a contact other than the entrance door (id 34) is open or tilted;
  - yellow per contact that reported a vibration, until confirmed. BLE
    contacts report none.
  Confirmations and waiting vibrations are in `localStorage`, so they
  survive a page reload.

Open/tilted is defined once, in `src/utils/contactState.ts`.

## Kiosk data sources

- `KioskOverview.vue` has **hardcoded appliance IDs inline** (ids 12, 22,
  72, 73, 129, 131, 142, 145, …) — see `known-issues.md`. If you need to
  change which appliances show up, edit this file.
- `KioskPowerPanel` receives an enormous inline `:data="[…]"` prop from
  `KioskOverview.vue` defining gradients, icons, and appliance bindings
  per column/row.
