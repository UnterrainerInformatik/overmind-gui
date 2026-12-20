## 1. Route, tool table and store

- [x] 1.1 Add `src/utils/planTools.ts`: one entry per tool (id, i18n key, icon, `debugOnly`, `details`, `alwaysDetails`, the `Floorplan` props of today's view), taken unchanged from `KioskLights`, `KioskPlugs`, `KioskContact`, `KioskMovement`, `KioskPresence`
- [x] 1.2 Extend `src/utils/planView.ts`: remembered tool (`overmind.plan.tool`, guarded storage, Audio not stored, default `lights`), `details`, `audioTool`, `audioReturn`, `openAudioTool(from)`, `leaveAudioTool()`
- [x] 1.3 Router: route `/app/kioskplan/:tool?` (`kioskPlan`, `meta.kiosk`, `meta.plan`), redirects from the five old paths to their tool, guard that replaces a missing or unknown tool by the remembered one
- [x] 1.4 Replace every use of the old route names and paths in the code (overview tiles, `NavDrawer`, alarms that open a page, `$route.name` comparisons)
- [x] 1.5 Locales de-AT and en-US: `pageTitle.kioskPlan.<tool>`, tool names, "Details", "Überblick", status row words, "no audio zones", accessible names of the back arrow; remove keys that are no longer used
- [x] 1.6 Document title and header `h1` follow the tool on the plan route

## 2. Plan page with the device tools

- [x] 2.1 Add `src/views/KioskPlan.vue`: `<Floorplan :key="tool" v-bind="toolProps">`, `displayEnhancedDialog` from `details` or `alwaysDetails`, `details` reset in `created`, remembers the tool
- [x] 2.2 Add `KioskToolButton.vue` (icon, label, `aria-label`, `aria-pressed`, min 44 × 44 px, active state not by colour alone)
- [x] 2.3 Add `PlanToolBar.vue`: device tools from the table (Präsenz in debug mode only), Audio, "Details" toggle; `router.replace` between device tools; icon-only fallback for inactive tools when the row overflows
- [x] 2.4 `KioskPageHeader`: on the plan route show minimap, `PlanToolBar`, region off and the settings button; `h1` visually hidden; remove the region name from the header
- [x] 2.5 Narrow screens (< 600 px): tool row as a sticky row at the top of the page content, icons only; header keeps back button, minimap, settings button
- [x] 2.6 `Floorplan`: no zoom transition on mount; close an open detail dialog when destroyed
- [x] 2.7 Delete `KioskLights.vue`, `KioskPlugs.vue`, `KioskContact.vue`, `KioskMovement.vue`, `KioskPresence.vue` and the tile "Details anzeigen"

## 3. Status row

- [x] 3.1 `Floorplan`: slot `status` below the plan box in every view; `viewSize` subtracts its height so site overview and garden cut-outs still fit
- [x] 3.2 Default status row: per state a dot in the map's colour, the word and the count for the view shown, live; region name at the right end; one line, fixed height of 36 px
- [x] 3.3 Wording per tool (Licht, Steckdosen: on, off, not reachable; Fenster / Klima: open windows, running devices; Melder: triggered; Präsenz: occupied)

## 4. Audio as a tool

- [x] 4.1 `Floorplan`: `planKind="audio"` without appliance loading; scoped slot `house-layer` with box size and view rectangle; prop `displayAreas` drawn in site overview and garden cut-outs; prop `regionSummary`; text "no audio zones" for a garden without rooms
- [x] 4.2 `AudioPlanMap`: drop its own picture, take the `viewBox` from the slot (whole plan or one floor), keep geometry, hatching, halos, press and drag
- [x] 4.3 Add `PlanAudioLayer.vue` with the logic of `AudioPlanDialog` (streams, selected key, focus pulse, panel room, refresh of plan appliances, "audio unavailable" look) and wire it into `KioskPlan` for the tool `audio`
- [x] 4.4 Add `AudioStreamChip.vue` and the stream chip row (order, selected mark, tap selects the bar's target, horizontal scroll with a fade on the cut edge); room chip row below the map
- [x] 4.5 `PlanToolBar` for the tool `audio`: back arrow with its accessible name, the seven audio tools with `KioskToolButton`; audio tool `overview` on every entry
- [x] 4.6 Way in and out: tool button "Audio", target selector of `KioskAudioBar` on every kiosk page (`openAudioTool`), back arrow and device back (`audioReturn`, else the remembered tool), no action while the Audio tool is shown
- [x] 4.7 Balance and EQ panels as a sheet over the lower part of the plan, above the audio bar; close on change of audio tool, tool and view
- [x] 4.8 Delete `AudioPlanDialog.vue` and `AudioStreamCard.vue`; remove the dialog from `KioskAudioBar`

## 5. Overview and settings menu

- [x] 5.1 `KioskOverview`: navigation tiles Überblick, Licht, Steckdosen, Fenster / Klima, Melder, Präsenz and Kamera (debug); remove "Personen" and "Audio"; tool tiles open `/app/kioskplan/<tool>`, "Überblick" sets the view `overview` and opens `/app/kioskplan`
- [x] 5.2 `KioskSettingsMenu`: entries "Personen" and "Audio" before "Kameras", then "Migrationen", "Klassische Ansicht"

## 6. Verification

- [x] 6.1 `npm run lint` and `npm run build` pass
- [x] 6.2 Headless Puppeteer against `npm run serve`, backend requests mocked, writes blocked, at 1024 × 600: every device tool in every view matches the old page (elements, positions, taps, dialogs); nothing scrolls; header row fits in the longest case (Licht, Pool-Garten, lights on, debug mode on)
- [x] 6.3 Same run: change of tool keeps the view and sends nothing; "Details" toggle; status row counts and live change; remembered tool; old addresses redirect; reload keeps tool and view; document title per tool
- [x] 6.4 Audio at 1024 × 600: entry from the tool bar and from the audio bar on overview and Personen page; back arrow and device back; seven tools on the mocked state (group, mute, light, volume drag, balance, EQ panel); stream chips select the target; site overview and gardens display only; "audio unavailable" look
- [x] 6.5 Phone 390 × 844 and 360 px width: tool row below the header, 44 px targets, floors apart, chip row scrolls with the fade, no sideways scroll; desktop 1920 × 1080
- [x] 6.6 Overview: tiles in one row with debug mode on and off; settings menu opens Personen and the audio page; audio bar hidden on the audio page only
- [x] 6.7 `openspec validate kiosk-plan-tools --strict`
