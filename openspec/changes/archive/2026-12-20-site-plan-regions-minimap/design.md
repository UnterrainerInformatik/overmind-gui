## Context

See proposal.md for the motivation. `Floorplan.vue` (1415 lines, used by five kiosk pages) draws
the fixed `plan.png` over the full width: `scale = imgWidth / 1276`, and every element is placed
at `position * scale` (`placementStyle`, the area canvas, the image map, presence coverage and
target points, the page slot `:scale`). Positions come from `parsePlanPosition` (`"x,y[,ANCHOR]"`)
and `parseNumberArray(imgMapCoords)`. The kiosk frame (change `kiosk-frame-and-navigation`) gives
every page a 48 px header (`KioskPageHeader.vue`) below the info bar; with the audio bar the
content has 1024 x 508 px on the main tablet, so a plan page has 460 px below the header. The
house plan at 1024 px width is 372 px high.

Constraints: Vue 2 / Vuetify 2, Node 14 build; tablet 1024 x 600 first, then PC, phone is
emergency use; info bar, header and audio bar never change height; the local dev server talks to
the live backend, so checks run in headless Puppeteer with mocked requests and blocked writes.
No garden appliance exists yet.

## Goals / Non-Goals

**Goals:**

- One geometry module that every plan (and later the audio rooms) uses; no position stored twice.
- The region Haus stays pixel-identical on tablet and PC.
- No tap added to any existing use: a plan page still opens with the house.

**Non-Goals:**

- The tool bar and the merge of the five pages into one plan, audio as a tool, shared colour rule
  (proposal F). `AudioPlanMap` / `audioPlanGeometry.ts` are not touched here.
- An editor for garden positions: positions are entered as today (appliance setup).
- Presence coverage for a sensor placed on the site map (it needs px-per-metre of the site map);
  such a sensor is drawn as its icon only until a sensor is mounted outside.
- Any change to the start page, to the alarm components or to the backend.

## Decisions

### D1 Sheet mark as leading `G` in the position text

`"G,x,y[,ANCHOR]"` is a site map position; anything else a house plan position. Decided by the
user (2026-12-20) over a new backend field: no server change, and it fits `varchar(20)`
(`ApplianceSetupValidator.ICON_POS_MAX_LENGTH`; longest text 18 characters). `parsePlanPosition`
gets a `sheet: 'house' | 'site'` in its result. A leading mark, not a trailing one, so that a
position without anchor needs no empty part. Areas (`imgMapCoords*`, `varchar(500)`) carry no mark
and take the sheet of their position (spec `plan-site-coordinates`).

### D2 Geometry as pure data + functions: `src/utils/planGeometry.ts`

No imports, like `planPosition.ts`, so `tests/unit/run.js` loads it in plain node. It holds
`SHEETS`, `FLOORS` (the rectangle pairs), `REGIONS` (id, i18n key, sheet, rectangle, order) and
the functions `floorOf(point)`, `houseToSite(point)`, `toSheet(point, from, to)`,
`regionOf(point, sheet)`, `viewTransform(view, widthPx)` → `{ scale, offsetX, offsetY }` and
`toScreen(point, sheet, view, widthPx)`. Only house → site exists; site → house is never needed
(a garden element is never shown on the house plan). Alternative considered: regions from the
backend. Rejected: they belong to the two images shipped with the GUI and change with them.

### D3 A view replaces the fixed image in `Floorplan.vue`

A view is `{ id, sheet, rect, image, mode }` with `mode` = `control` (Haus, a floor, a garden) or
`dots` (site overview). `Floorplan` keeps a `view` and derives one transform from it; every place
that multiplies by `scale` today goes through one method `screenPoint(point, sheet)` and one
`viewScale`. For the view Haus the transform is `{ scale: width / 1276, offset 0 }`, i.e. exactly
today's numbers; this is the regression anchor. The image is drawn in a clipping box
(`overflow: hidden`), scaled and shifted by the transform, so a cut-out needs no image of its own.
The page slot keeps `:scale` and additionally gets `:view`.

Each area gets `sheet` and `region` once, when the areas are built (`getAppliances`), not per
render. Per view, `visibleAreas` (elements whose region is the view's; drawn as today) and
`dotAreas` (overview: all; garden: the house's) are computed properties.

Alternative considered: a wrapper component around an unchanged `Floorplan` using a CSS transform
on the whole plan. Rejected: icons, cards and text would scale with the map, and the anchor spec
requires elements of fixed size at a scaled point.

### D4 State of an element as one function

The dot colour, the region list's state text, the device tiles and "region off" all need "what
state is this element in". `Floorplan` already decides this for the area fill and icon colour. It
is pulled into one method `elementState(area)` → `on | off | error | none` (plus the existing
colour), used by all four; the existing drawing calls it too, so the two cannot drift apart.

### D5 Navigation state in a small observable store: `src/utils/planView.ts`

`Vue.observable({ view, narrow, alarmTargets, summary, regionAction })` with `setView(id)`.
`Floorplan` writes what it knows (alarm targets, the regions' state, the region action);
`KioskPageHeader` reads it and renders `PlanMinimap`, the region name and the action button when
the route has `meta.plan`. Same pattern as `intrusionAlarmState.ts`. The header is rendered by the
frame, outside the page, so props or a slot cannot reach it; a store is the smallest bridge.
The view id is stored in `localStorage` (`overmind.plan.view`) on every change and read once at
start; an unknown or unusable value gives Haus. Not in the route: the views are states of a page,
and a query parameter would make the back button step through them.

### D6 Minimap and overview hit areas come from the same data

`PlanMinimap.vue` draws `minimap.png` (320 px source, shown 60 x 48) and an SVG overlay whose
rectangles are `REGIONS` and `FLOORS[].site` in a `viewBox` of the site map. The site overview
uses the same overlay component at full size. Floors are listed before gardens in the hit order,
since the ground floor lies inside Garten oben. Marking, pulse and taps are thus one piece of code
at two sizes. The pulse is a CSS animation of 1 s on the overlay rectangle, switched off by
`@media (prefers-reduced-motion: reduce)` in favour of a fixed red stroke.

### D7 Layout inside 1024 x 460

- Haus: as today, full width (372 px high), the page's tiles below.
- Site overview: map 536 x 436 left, region list right (the rest of the width).
- Garden: the cut-out is fitted into (width − 320 px) x 460 px keeping its proportions (Garten oben
  704 x 460, Garten unten 580 x 460, Pool-Garten 702 x 460), the device tiles in the column right
  of it, scrolling inside the column if they do not fit.
- Narrow (< 600 px): one floor over the width, its rectangle of `plan.png` plus a small margin;
  overview and gardens stack map over list.

The page's own tiles below the plan ("Show details" toggle, the plug page's extra tiles) are shown
in the view Haus and on a floor only.

### D8 Narrow screens through the width, in the store

`Floorplan` already measures its width on resize (`reCompose`); it sets `planView.narrow` at
< 600 px. `setView` maps Haus ↔ floor when `narrow` changes (Haus → ground floor, a floor → Haus).

### D9 Alarm targets from the appliances `Floorplan` already has

`Floorplan` loads all appliances before filtering by page. Alarm targets are computed from that
full list: `isFlooded(app)` (`floodState.ts`) and the appliance ids of the entries of
`intrusionAlarmStore` while its alarm is triggered. Each such appliance with a position gives a
floor (house sheet) or a region (site sheet). Flood detectors are kept live by adding their paths
to the transport subscription on every plan page; the intrusion store is acquired/released like
in `KioskIntrusionAlarm.vue`.

### D10 "Region off" reuses the single-light switch

The action collects the lights with `elementState === 'on'` in the region and sends for each the
same command a tap sends. No new backend call, no group. A failure of one light is reported by the
existing snackbar and does not stop the others.

### D11 Images

`ai/mocks/gesamtplan(.png|@2x.png)` and `minimap(.png|@2x.png)` are copied to `src/assets/plan/`
as `site.png`, `site@2x.png`, `minimap.png`, `minimap@2x.png` and used with `srcset`. They are
generated files; the generator stays outside the repo
(`/mnt/data/nextcloud/projects/grundstuecksplan/generate.py`), noted in a README beside them
together with the rule that the rectangles in `planGeometry.ts` must be updated with the images.

## Risks / Trade-offs

- [Refactoring every `* scale` in `Floorplan.vue` can shift an element of the house] → before the
  refactoring, record the screen rectangles of all elements of the five pages at 1024 x 600 and
  1920 x 1080 (Puppeteer, mocked data); after it, compare to ≤ 0.5 px.
- [The ground floor of `plan.png` is distorted by about 3 % against the scan] → up to 3 px in the
  overview, where elements are dots; accepted by the user.
- [No real garden appliance exists, so gardens are tested only with mocked appliances] → the
  Puppeteer checks inject appliances with `G` positions; the first real device is checked by the
  user on the tablet.
- [The header gets crowded at 390 px: back, title, minimap, region name, action] → at narrow width
  the region name is dropped (the minimap marks it) and the action shows only "aus (n)".
- [F will rebuild the header into a tool bar] → minimap and action are components of their own, so
  F moves them instead of rewriting them.
- [An old stored view id after a later change of the regions] → unknown ids fall back to Haus.
