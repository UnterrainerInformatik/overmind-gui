## Context

See `proposal.md` for the motivation. The state this design starts from:

- Five views (`KioskLights`, `KioskPlugs`, `KioskContact`, `KioskMovement`, `KioskPresence`) each mount `Floorplan.vue` with their own props: `planKind`, icon, colours, appliance filter, extra areas and icons. Three of them add the tile "Details anzeigen" below the house plan.
- `Floorplan.vue` (2100 lines) draws all views of `kiosk-site-plan` (site overview, house, gardens, floors) and loads its appliances and SSE paths in `mounted`, by its filter props. The view shown lives in the observable store `planView` (`src/utils/planView.ts`), which `KioskPageHeader` reads for minimap, region name and region action. Routes with `meta.plan` get those header parts.
- The audio plan is `AudioPlanDialog` (full-screen `v-dialog`, tool bar, `AudioPlanMap`, strip of `AudioStreamCard`, balance and EQ panels over the strip). `AudioPlanMap` draws its own picture of the house plan and the rooms as SVG polygons from the light areas. `KioskAudioBar` owns the dialog and opens it from the target selector.
- Height at 1024 × 600: 32 px info bar, 48 px header, 60 px audio bar, so 460 px of content. The house plan (1276 × 464) is 372 px high at full width, which leaves 88 px below it.

## Goals / Non-Goals

**Goals:**

- One route and one view for the plan; the tool is part of the address.
- No change to what a device tool draws or sends: the five tools are the five old prop sets.
- Audio uses the same views, minimap and transitions as the device tools.
- Everything under the house plan fits into 88 px at 1024 × 600.

**Non-Goals:**

- Loading all tools' appliances at once, or drawing two tools together.
- New colours or tokens (proposal D); here only the legend.
- Audio zones in the gardens; popups for cameras, migrations and Personen management (F.2); general list, tile and dialog parts (rest of F.3).
- Any change to the Music Assistant page or the Personen page beyond where they are opened from.

## Decisions

### D1 One route with the tool as parameter

`/app/kioskplan/:tool?` with the name `kioskPlan`, `meta: { kiosk: true, plan: true }`, view `KioskPlan.vue`. Tool ids: `lights`, `plugs`, `climate`, `detectors`, `presence`, `audio`. The five old paths become `redirect` entries to their tool, so their route names disappear. A missing or unknown tool is replaced (`router.replace`) by the remembered one in the view's route guard.

Why the address and not only the store: a reload, connection recovery and the device's back action then work without extra code, and the old addresses have something to redirect to. Alternative considered: keep five routes that render one component. Rejected: Vue Router would keep five names, titles and `meta` blocks in step for no gain.

The document title and the header's `h1` come from `pageTitle.kioskPlan.<tool>`; `KioskPageHeader` and the title code in `main.ts`/`App.vue` look the key up by route name and, for `kioskPlan`, by tool.

### D2 A tool table

`src/utils/planTools.ts` exports one entry per tool: id, i18n key, icon, `debugOnly`, `details` (toggle offered), `alwaysDetails`, and the `Floorplan` props taken unchanged from today's views (plan kind, colours, `applianceTypeFilter` or `classFqnFilter`, `additionalAreas`, `icons`, `clickableMap`, `regionOff`). The overview's tiles, the tool bar and `KioskPlan.vue` read this table. The remembered tool is stored under `overmind.plan.tool`, next to the view key, with the same guarded storage access.

### D3 `Floorplan` is remounted per tool

`KioskPlan.vue` renders `<Floorplan :key="tool" v-bind="toolProps">`. A change of tool destroys the instance (SSE handles released in `beforeDestroy` as today) and mounts a new one with the other filter. The view survives because it is in `planView`, not in the component. The zoom transition runs on a change of view only, not on mount.

Why: `Floorplan` binds its appliance loading, SSE paths and alarm bookkeeping to `mounted` and to its props; making all of that reactive to a filter change touches most of the file and risks the five tools' behaviour, which must stay as it is. Alternative considered: load all tools' appliances once and filter at draw time. It would make the change of tool instant, but it changes the loading of every tool and multiplies the SSE paths; it can follow later behind the same table if the remount is felt as slow.

### D4 The tool bar lives in the frame's header

`KioskPageHeader` renders, on `meta.plan`, a new `PlanToolBar` in place of the visible title; the `h1` stays in the DOM, visually hidden. `PlanToolBar` shows the device tools or, with the tool `audio`, the back arrow and the seven audio tools. It navigates with `router.push` for a device tool and for Audio (so the device's back action leaves Audio), and `router.replace` between device tools (so "back" does not walk through every tool tried).

`planView` gets three more fields: `details` (reset in `KioskPlan`'s `created`), `audioTool` (reset to `overview` when the tool becomes `audio`) and `audioReturn`. Below 600 px (`planView.narrow`) `KioskPlan.vue` renders the same `PlanToolBar` as a sticky row at the top of its content and the header shows only back button, minimap and settings button.

A measuring step (ResizeObserver on the tool row) switches the inactive tools to icon only when the row overflows; the active tool keeps its name.

### D5 One tool button for both tool bars

`KioskToolButton.vue`: icon, optional label, `aria-label`, `aria-pressed`, min 44 × 44 px, the active state as fill plus an underline. It replaces the `v-btn-toggle` of the audio plan and is the only part of F.3 in this change.

### D6 Audio is `Floorplan` with an audio layer

The tool `audio` mounts `Floorplan` with `planKind="audio"` and no appliance filter, so it brings the views, the minimap, the site overview, the garden cut-outs and "Haus öffnen", and loads no appliances of its own. Two additions:

- A scoped slot `house-layer`, rendered inside the plan box of the house and floor views with the box's size and the current view rectangle. `KioskPlan` fills it with `AudioPlanMap`, which loses its own `<img>` and takes its `viewBox` from the slot (whole plan, or one floor on a narrow screen). Its room geometry, hatching, halos, press and drag code stay as they are.
- A prop `displayAreas` (polygons on the house sheet with a fill colour). In the site overview and in a garden cut-out `Floorplan` draws them through `houseToSite`, without pointer events, in place of the state dots. `KioskPlan` computes them from the placed rooms and their stream colours. The region list's row text comes from a second prop, `regionSummary(regionId)`.

The logic of `AudioPlanDialog` (streams from the state, selected key, focus pulse, panel room, refresh of the plan appliances) moves into a new `PlanAudioLayer.vue`, used by `KioskPlan` for the tool `audio`; `AudioPlanDialog.vue` is deleted, and `KioskAudioBar` no longer owns a dialog: a tap on the target selector calls `openAudioTool()`.

Alternative considered: keep `AudioPlanMap` whole and build the regions around it a second time. Rejected: two implementations of overview, crops and minimap.

### D7 Way into and out of Audio

`openAudioTool(from)` in `planView.ts` stores `audioReturn` (`{ tool }` when called from the tool bar, `{ route }` when called from the audio bar on another page), sets the view to `house` when it comes from another page, and pushes `/app/kioskplan/audio`. The back arrow pushes `audioReturn`, or the remembered tool when there is none (reload, direct address). `audioReturn` is kept in memory only. On the plan in the tool `audio` the target selector does nothing.

### D8 Stream chips, room chips and the 88 px

Below the plan box `Floorplan` renders a slot `status`, default: the status row (D9), 36 px. For Audio `PlanAudioLayer` fills it with the room chip row (only when a room has no area; 36 px) and the stream chip row (48 px, chips 44 px). 36 + 48 = 84 px fits the 88 px under the house plan. `AudioStreamChip.vue` replaces `AudioStreamCard.vue`: colour bar, icon, name, one line "title · artist", for the main group the room names, cut with an ellipsis; max width 280 px. The row scrolls horizontally with `overflow-x: auto`; a fade on the side that has more is driven by the scroll position.

The site overview (map 436 px) and the garden cut-outs are sized by `viewSize` in `Floorplan`; it subtracts the height of the status slot, so every view keeps fitting.

### D9 Status row as legend

The status row is computed in `Floorplan` from the areas of the view shown, with the per-kind wording that the region list already uses (`summaryText`, `plan.state.<kind>`): one item per state with a dot in the colour the map uses (`colorOn`, `colorOff`, `colorError`/grey of the tool's props), the word and the count. The region's name stands at the right end and leaves the header (it would not fit beside the tools). This is the whole answer to F.4 in this change: the map's colours are explained where they are used, per tool; one palette for all tools is proposal D.

### D10 Balance and EQ panels over the plan

Both panels keep their content and move from "over the strip" to an absolutely placed sheet at the bottom of the plan page's content, above the audio bar and over the status slot and the lower part of the map, with their own close control. Height: at most the content height minus 8 px; the EQ panel at 1024 × 600 needs about 300 px, so the upper part of the map with the room's outline stays visible. They close on a change of audio tool, of tool and of view.

### D11 Overview and settings menu

`KioskOverview`'s navigation tiles are built from the tool table plus "Überblick" (which calls `setView('overview')` and opens `/app/kioskplan`) and "Kamera"; "Personen" and "Audio" leave the list. `KioskSettingsMenu` gets the entries "Personen" (`/app/kioskpersonen`, icon `face`) and "Audio" (`/app/kioskaudio`, icon `speaker`) before "Kameras". The audio bar stays hidden on the audio page as today.

## Risks / Trade-offs

- [A change of tool reloads the appliances, so the elements appear a moment after the tap] → The map picture, the view and the status row's place stay; only the elements fade in. Measure on the tablet during apply; if it is above about 300 ms, cache the appliance list across tools (the load in `Floorplan` goes through one service call).
- [The header is full at 1024 px: back 48, minimap 60, five named tools, Details, region off, gear] → Inactive tools fall back to icons when the row overflows (D4); checked in the tests with the longest case (tool Licht, Pool-Garten, two lights on, debug mode on).
- [The EQ panel covers the lower part of the map] → It did not before. The room edited is outlined and stays visible for rooms in the upper half; for the others the panel's title names the room.
- [Stream chips have no transport and volume controls; pausing a stream that is not the bar's target is two taps] → Accepted with the mock; the bar is always visible below.
- [Old route names (`kioskLights` …) may be used in code] → Search for every `name:` navigation and `$route.name` comparison during apply; redirects cover addresses only.
- [Bulk UI tests against the live backend leak DB connections] → All Puppeteer runs mock the backend requests, writes are blocked.
- [`AudioPlanMap` without its own picture depends on the slot's size] → It already scales by a measured width; the fallback "every room as a chip" stays for a failed load.

## Migration Plan

One deploy; no server change and no stored data to convert. The new storage key `overmind.plan.tool` starts empty (tool Licht). Tablets whose start address is an old page address land on the plan through the redirect. Rollback is a revert of the commit; the storage keys are ignored by the old code.
