## Why

The kiosk pages do not share one frame. Four of them lose the kiosk frame on a reload (which
`connectionRecovery` triggers in normal operation), the back button sits in four different places
and covers content on some pages, the floor plan pages have no title, all navigation tiles carry
the same icon, and the gear opens "Migrationen". This is proposal A of the UI review of 2026-12-20
(`ai/open-proposals.md`); it comes first because it fixes real errors and gives the later
proposals (G, F) one frame to build on.

## What Changes

- **Kiosk mode follows the route.** Every kiosk page shows the kiosk frame (info bar, alarms, audio
  bar) after a reload or a direct link; every classic page shows the classic frame. No page sets
  the mode itself any more.
- **One page header on every kiosk page except the overview:** 48 px, fixed below the info bar,
  with the back button on the left, the page title, and the settings button on the right. The
  "zurück" tiles of all pages go; nothing is covered by a back button any more.
- **Page titles:** each kiosk page has a title in the header, and each route sets `document.title`.
- **Settings button instead of the migrations gear:** 44x44 px, with an accessible name, opening a
  menu with "Migrationen", "Kameras" (the camera management) and "Klassische Ansicht". The "Kameras"
  link tile leaves the overview.
- **Overview in two sections** below the status panels: "Häufig" (the switch tiles) and "Haus und
  Garten" (the navigation tiles, then Sunblocker, then the settings button). The overview still
  fits 1024x600 without scrolling.
- **Multi-state tiles on the overview show their states side by side** ("Alle", "Rollos 1. Stock",
  "Rollos Elternschlafzimmer"): one tap switches, the picker dialog is not used there.
- **Navigation tiles show where they lead:** each has its own icon, and they look different from
  the switch tiles (neutral surface, icon above the label).
- **Sunblocker moves** from the switch row to the end of the "Haus und Garten" row. It is a summer
  function (it lowers the right shutters at the right time against the sun), not an everyday switch.
- **"Kinderzimmer kuscheln" is removed** (decided by the user on 2026-12-20): the tile, and on the
  server its plan (59) and the switch assignment that triggers it.
- **Idle info bar shows date and time** instead of an empty strip.
- **Debug mode by address** (`?debug=1` / `?debug=0`, remembered per device, no control in the UI):
  the tiles "Präsenz" and "Kamera" lead to pages still in development and are shown only in debug
  mode (decided by the user on 2026-12-20).

Not in this change: the audio page stays (it goes with F), the plan pages stay five pages (F, G),
touch sizes and contrast of everything else (C), the phone layout (B).

## Capabilities

### New Capabilities
- `kiosk-frame`: which pages get the kiosk frame, the page header with back button, title and
  settings button, the document title per page, and the debug mode.

### Modified Capabilities
- `kiosk-overview-tiles`: sections, navigation row with own icons, inline multi-state tiles,
  "Kinderzimmer kuscheln" removed.
- `multi-state-button`: new inline display with all states side by side.
- `kiosk-plan-button`: position of the Sunblocker tile.
- `kiosk-info-bar`: idle content is date and time.
- `kiosk-audio-bar`: the settings button no longer floats above the bar; link tile height on the
  overview.
- `kiosk-migrations-overview`: reached through the settings menu; no fixed back button over the
  node columns.
- `kiosk-personen-page`: back button in the page header instead of the left column.
- `kiosk-audio-page`: back control is the page header.
- `camera-connections-page`: reached through the settings menu instead of an overview tile.

## Impact

- `src/router/index.ts` (route meta, document title), `src/App.vue` (frame from the route, header,
  settings menu), `src/store/gui` (kiosk mode no longer set by pages).
- New: `KioskPageHeader.vue`, `KioskSettingsMenu.vue`; changed: `KioskLinkPanel.vue`,
  `KioskMultiStatePanel.vue`, `KioskInfoBar.vue`, `styles/_kiosk.scss`.
- All 14 `Kiosk*.vue` views: `kioskMode(true)` and the back tile removed, heights that reserved
  room for a fixed back button adjusted.
- `KioskOverview.vue`: new layout, one tile removed.
- `src/locales/de-AT.json`, `en-US.json`: page titles, section headings, settings menu.
- Server (live system, only with the user's go at that step): plan 59 and its switch assignment
  removed.
- No API change, no new dependency.
