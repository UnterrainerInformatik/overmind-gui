## Context

See proposal.md for the motivation. What shapes the approach:

- `kioskMode` is a flag in `store/gui`, set to `true` in `mounted()` of ten kiosk views and never
  set back. `KioskPersonenEvents`, `KioskPersonenArchiv`, `KioskPersonenVerwaltung` and
  `KioskMigrations` rely on it being "sticky", which fails on a reload. `App.vue` switches the
  whole frame on it (info bar, alarm producers, drawer, app bar, gear, audio bar).
- The back control is a `KioskLinkPanel` in every view: in the page flow (floor plan pages), in a
  column (`KioskPersonen`), in a row (`KioskAudio`) or `position: fixed` over the bottom left
  corner (cameras, events, archive, management, migrations), where the pages pad their content to
  keep clear of it.
- The user's rules for all proposals: the tablet with 1024x600 comes first; info bar (32 px) and
  audio bar (60 px) are always there and never change height, which leaves 1024x508 px; the
  frequent switches stay one tap on the overview; the power panel keeps all values.
- The overview today, below the status panels: two rows of 78 px action tiles and two rows of
  60 px link tiles, about 308 px with margins.
- Later proposals build on this frame: G puts a mini map into the header as the back button, F
  turns the five plan pages into one page with a tool bar in the header and removes the audio
  page. The header must therefore be one component of the frame, not a part of each page.

## Goals / Non-Goals

**Goals:**

- One source for "is this a kiosk page", known before the first render.
- One header component, owned by the frame, that later changes can extend.
- The overview gains headings and inline multi-state tiles without growing.

**Non-Goals:**

- Touch sizes, names and contrast of the existing controls inside the pages (proposal C).
- Phone layout of overview and header beyond "nothing breaks" (proposal B).
- Outside temperature in the idle info bar: the weather data lives inside `KioskZamgPanel`; a
  shared weather source is a change of its own.
- Language switch in the settings menu.
- Hiding the pages in development from direct links; the debug mode only hides their tiles.

## Decisions

### 1. Kiosk mode from route `meta`, read in `App.vue`

Every kiosk route gets `meta: { kiosk: true, back?: <route name> }`. `App.vue` computes
`kioskMode` as `$route.meta.kiosk === true`; the store's `kioskMode` state, mutation, action and
getter and all `kioskMode(true)` calls are removed. To avoid the classic frame while the first
(lazy) route resolves, `main.ts` mounts the app in `router.onReady`.

- *Alternative: keep the store flag and set it in a `beforeEach` guard.* Two sources for one fact;
  rejected.
- *Alternative: derive it from the path prefix `/app/kiosk`.* Works today, but ties the frame to a
  naming habit; `meta` also carries the back target.

Consequence: a classic page opened after a kiosk page now gets the classic frame. Today that
cannot happen by tapping (the kiosk has no link to a classic page); the settings menu adds one.

### 2. Header as a second Vuetify app layer, rendered by `App.vue`

`KioskPageHeader.vue` is a `v-app-bar app dense flat` (48 px), rendered by `App.vue` when the route
is a kiosk route other than `kioskOverview`. Vuetify then moves `v-main` down by itself
(`application.top`). It shows the back button (`router.push({ name: meta.back || 'kioskOverview' })`),
an `h1` with `$t('pageTitle.' + $route.name)` and the settings button.

- `--kiosk-top-inset` stays the info bar's height, because dialogs are laid out below it and
  should cover the header. A second variable `--kiosk-header-height` (48 px with header, 0 px on
  the overview and outside the kiosk) is added; everything sized from the viewport height
  (`EventsTimeline`, `KioskMigrations`, `KioskAudio`, the Personen video) subtracts both.
- *Alternative: back and title inside the info bar.* Costs no height, but a 32 px bar gives no
  44 px target and an alarm would compete with the back button for the same strip; rejected.
- *Alternative: a header component placed by each page.* Repeats the current problem.
- Height: on the floor plan pages the 60 px back tile goes and the 48 px header comes; the details
  toggle tile stays in the row below the plan. The sub pages lose the bottom padding that kept
  clear of the fixed back tile.

The back target is fixed per route rather than `router.back()`: after a reload or a direct link
there is no history to go back to.

### 3. Titles and `document.title`

The empty `pageTitle.kiosk*` entries in `de-AT.json` and `en-US.json` are filled and the missing
ones added (`kioskCamera`, `kioskCameras`, `kioskAudio`, `kioskPersonen`, `kioskPersonenArchiv`).
`App.vue` watches route name and locale and sets `document.title`; a route without a title entry
gets "Overmind". The classic app bar keeps reading the same keys.

### 4. Settings menu

`KioskSettingsMenu.vue`: a 44x44 px icon button with `aria-label`, opening a `v-menu` with three
`v-list-item`s (`min-height: 48px`): migrations, cameras, classic view (`/app/switches`). It is
used in the header and, on the overview, as the last element of the "Haus und Garten" row. The
fixed `.kiosk-migrations-btn` in `App.vue` and its tooltip are removed. The menu's z-index must be
above the header and below the info bar (2000).

- *Alternative: keep one floating button on all pages.* It lies over content on every page, which
  is the fault item A.2 removes for the back button.

### 5. Overview layout

Status panels as today. Below them a CSS grid of 12 columns with 8 px gap per section; headings
are 12 px uppercase lines of about 20 px.

- "Häufig", two rows of 78 px: `Alle` (4), `Rollos EG runter` (2), `TV` (2), `Rollos 1. Stock` (4)
  / `Rollos Elternschlafzimmer` (4), `Urlaub` (2), `Biomüll auf` (2), `Terrassentüre auf` (2).
  Two columns stay free after the removal of "Kinderzimmer kuscheln".
- "Haus und Garten", one row of 78 px, a flex row: the navigation tiles share the width equally,
  then Sunblocker with its 280 px, then the settings button (56 px).

Height: 2 × 20 + 2 × 78 + 8 + 78 + gaps ≈ 290 px against about 308 px today, so the 78 px tile
height of `kiosk-overview-tiles` stays. Width of the lower row at 1008 px: with 8 navigation tiles
(debug mode) about 75 px each, with 6 about 100 px. "Steckdosen" needs about 68 px at 13 px type;
"Fenster / Klima" wraps to two lines. If 75 px proves too tight in the browser, Sunblocker's
`maxWidth` goes down to 240 px before any label is cut; its hint line must still fit (spec).

`KioskLinkPanel` gets an `icon` prop (default `chevron_right`) and a `stacked` variant (icon above
label, neutral surface, accent icon) used by the overview. The remaining link tiles on other pages
(Personen column, "Kameras" link in empty states) keep the 60 px row layout with an icon of their
own.

Icons: `lightbulb`, `power`, `sensor_window`, `sensors`, `person_pin_circle`, `videocam`, `face`,
`speaker`.

### 6. Inline multi-state tile

`KioskMultiStatePanel` gets a prop `inline`. In inline mode it renders its own tile (label line of
16 px, then a flex row of state buttons, 48 px high) instead of `KioskPanel` + dialog, and reuses
`resolveActiveState` and `selectState` unchanged. It polls with the same 500 ms cadence
`KioskPanel` uses for `isEnabled`; if `KioskPanel`'s loop cannot be reused without its markup, the
panel runs its own interval and clears it in `beforeDestroy`. A `busy` flag set around
`selectState` ignores further taps. State buttons are real `<button>`s with `aria-pressed`.

- *Alternative: a new component.* Would duplicate resolver and transition flow; the spec treats
  inline as a display of the same button.

### 7. Idle info bar

`KioskInfoBar` shows a formatted date and time while `currentMessage()` is `null`, from a
`setInterval` of 5 s that only updates a `now` data field (cleared in `beforeDestroy`). The format
uses `Intl.DateTimeFormat` with the i18n locale: short weekday, 2-digit day and month, hours and
minutes. No centre text: the bar does not know whether everything is in order (e.g. without SSE),
so it does not say so, other than the mock.

### 8. Debug mode

`src/utils/debugMode.ts`: a `Vue.observable({ on })` initialised from
`localStorage['overmind.debug']`, and `applyDebugQuery(query)`, called in a router `beforeEach`,
that reads `query.debug` (`'1'` → on, `'0'` → off), writes the choice to `localStorage` and leaves
the address as it is. Pure parsing and storing gets a unit test with a fake storage. The overview
filters its navigation tiles by a `dev: true` mark.

- *Alternative: strip `debug` from the address after reading.* Not needed; a remembered choice
  already survives navigation, and the parameter in the address does no harm.

### 9. Removal of "Kinderzimmer kuscheln"

GUI: the `snuggling` item and its tile go. Server: plan 59 and the event assignment of appliance
12 (`switch1`, `on.click`) that triggers it. That is a write to the live system; the dev server
talks to production. The apply step shows the plan and the assignment as read from the server,
names what will be deleted, and waits for the user's go before it deletes and reloads the setup
(`GET /setup/reload`). Whether the switch gets another function afterwards is the user's call at
that point; the default is none.

## Risks / Trade-offs

- [Header costs 48 px on pages that had the back tile fixed over the content] → those pages give
  back their bottom padding; each kiosk page is checked at 1024x600 for no page-level scroll where
  it had none before.
- [Lower overview row too narrow with 8 tiles in debug mode] → Sunblocker width as the valve
  (decision 5); checked in the browser with debug on and off.
- [Mounting in `router.onReady` delays the first paint until the first chunk is there] → the page
  is blank a little longer instead of showing the wrong frame; chunk load errors are still caught
  by `router.onError` and connection recovery, which must be checked.
- [One tap on "WEG" without a dialog is easier to hit by accident] → wanted by the user ("Alle weg"
  is one tap); the arming countdown and the away window check already give a way out.
- [A classic page now ends the kiosk frame] → wanted; the only tap that leads there is the new
  menu entry.
- [Info bar spec tests assume an empty idle bar] → `tests/unit/kioskInfoBar.test.js` covers the
  registry only and is not affected; the Puppeteer checks of the idle bar are redone.

## Migration Plan

GUI only, deployed by push to master after archive. The server-side removal (decision 9) is done
before the GUI is pushed or after it; neither order breaks anything, because the tile only
triggers the switch event. Rollback: revert the commit; the removed plan would have to be
recreated by hand, so its definition is saved to the change directory before deletion.

## Open Questions

- Should the switch on appliance 12 get another function once "Kinderzimmer kuscheln" is gone?
  Asked at the removal step; does not change this design.
