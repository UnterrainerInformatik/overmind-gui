## Context

See proposal.md for the motivation. Today `KioskFloodAlarm.vue` (mounted once in `App.vue`,
`v-if="kioskMode"`) is both the data source of the water alarm (REST list of `FLOOD_SENSOR`s, SSE
transport on `floods[0].flood`, reload every minute) and its look: a `v-system-bar app` of 48 px,
`v-if` on "any sensor wet". `App.vue` sets `--kiosk-top-inset` to `$vuetify.application.bar`, and
`_kiosk.scss`, `KioskAudio.vue`, `EventsTimeline.vue` and `KioskMigrations.vue` subtract it. Dialogs
are moved below the bar in `_kiosk.scss`. `KioskPersonen.vue` sizes its live video from
`window.innerHeight` without the inset. The kiosk pages are used on tablet (1020 × 590), mobile and
PC.

## Goals / Non-Goals

**Goals:**
- One generic bar whose look depends only on the message it is given.
- A producer API small enough that a future energy-hint producer is one file.
- The water alarm's data logic stays as it is (it was hard-won: SSE-wins window, retries, timeouts).

**Non-Goals:**
- The energy-hint producer and any backend contract for it.
- Showing more than one message at once (no ticker, no rotation).
- Dismissing or acknowledging messages.

## Decisions

### D1: Shared message registry, not props from App.vue
A small module `src/utils/kioskInfoBar.ts` holds the active messages in a `Vue.observable` map keyed
by producer id, with `setMessage(id, message)` and `clearMessage(id)`. A message is
`{ severity, pulse, icon, text, route?, priority }`. The bar component reads the registry and picks
one message (D3).
*Alternatives:* props/slots from `App.vue` – would make `App.vue` know every producer and their
data; Vuex store module – heavier than needed for one piece of UI state, and producers outside
components would need the store. The registry is the same singleton idiom the services use.

### D2: `KioskFloodAlarm.vue` becomes a renderless producer
It keeps its whole script (load, SSE, timers) and replaces its template with a render function
that returns nothing. A watcher on `wetSensors`/`names` calls `setMessage('flood', …)` with
`severity: 'error', pulse: true, icon: 'water_drop', route: '/app/kioskmovement'` and the highest
priority (a named constant `PRIORITY_ALARM`), or `clearMessage('flood')` when no sensor is wet and
in `beforeDestroy`. This keeps the flood behaviour and its spec scenarios untouched apart from where
it is drawn.

### D3: Selection order
Highest `priority`, then severity (error > warning > success > info), then most recently set.
The flood alarm wins by priority alone, so a later producer cannot outrank it by choosing a severity.
Pure function in the registry module, so it can be reasoned about without the component.

### D4: New component `KioskInfoBar.vue`, a `v-system-bar app` of fixed 32 px, always rendered in kiosk mode
Keeping `v-system-bar` with `app` means Vuetify still pushes `v-main` down and
`$vuetify.application.bar` still feeds `--kiosk-top-inset`, so every existing consumer of the inset
keeps working; because the bar is now always there, the inset becomes a constant 32 px in kiosk
mode and the layout no longer jumps. 32 px is below the 48 px tap target the flood change chose;
the bar stays tappable because it spans the full width, and the only tap action today is the
alarm's (which also has the "Melder" tile). The bar keeps z-index 2000 (above dialogs).
*Alternative:* height 28 px – too tight for a 20 px icon plus padding on the tablet's font size.

### D5: Look
Font 15–16 px, weight 500, icon 20 px, 12 px horizontal padding, icon and text in one flex row,
`align-items: center`, text with ellipsis. Colours per severity as CSS classes
(`kiosk-info-bar--info|success|warning|error`): idle/info a dark neutral grey matching the kiosk's
dark theme, success green, warning amber (with dark text for contrast), error `#d50000`. Pulsing
reuses the existing `kiosk-water-pulse` keyframes pattern, generalised to one keyframe per severity
colour (bright → dark shade), and the existing `prefers-reduced-motion` rule. The flood card on the
floor plan keeps using `kiosk-water-pulse` unchanged.

### D6: Idle content
Weekday, day, month and `HH:mm` via `Intl.DateTimeFormat` with the current i18n locale (`de-AT` /
`en-US`), e.g. "Donnerstag, 17. Dezember · 14:05". A timer aligned to the next full minute updates a
`now` value; it is only running while no message is shown. Icon: a neutral `schedule`. No new
translation strings needed beyond what `Intl` produces; the separator is part of the template.

### D7: Fitting every page
Because the inset is now permanent, every place that computes its own height must subtract it:
- already done: dialogs (`_kiosk.scss`), `KioskAudio.vue`, `EventsTimeline.vue`,
  `KioskMigrations.vue`;
- to fix: `KioskPersonen.vue` (`window.innerHeight` → minus the bar height, read from the CSS
  variable or `$vuetify.application.bar`), `EventMediaDialog.vue` max-heights based on `100vh`;
- to check: overview tile heights at 1020 × 590 (the page lost 32 px for good; if the last row no
  longer fits as before, reduce `--kiosk-action-tile-height` or the gaps rather than let it scroll),
  every other kiosk route with the bar idle and with a simulated alarm.

## Risks / Trade-offs

- [The tablet loses 32 px of height permanently] → Checked page by page in the verification task;
  tile heights are CSS variables and can give a few pixels back.
- [A smaller tap area for the alarm] → Full-width bar; "Melder" also reachable from the overview.
- [Minute timer drifts or keeps running in the background] → Re-align to the next full minute on
  every tick; stop it while a message is shown and on destroy.
- [A future producer forgets to clear its message] → `clearMessage` on `beforeDestroy` is part of
  the producer pattern documented in the registry module.
- [Testing the alarm against production] → Simulate the wet state in headless Puppeteer with all
  backend requests mocked; no write to the live backend.

## Migration Plan

Pure frontend change, deployed by push to master. Rollback: revert the commit; the flood data
logic is unchanged, so the old bar comes back as it was.
