## Why

The kiosk overview still carries layout from before the info bar and the plan tools existed: a clock panel repeats what the info bar shows, the Sunblocker switch sits among the navigation tiles although it is a switch, and the energy panel squeezes ten values into 350 px of striped bars. On the plan page the minimap is 60 x 48 px, so its regions are 26 x 17 to 34 x 22 px and cannot be hit selectively with a finger on the tablet.

## What Changes

Mock of all four parts: `ai/mocks/overview-status-and-plan-bar.html`.

- **Sunblocker moves to "Häufig".** It becomes a switch tile of the section "Häufig", two columns wide, directly after "Terrassentüre auf" (the free place of the second row). Blue while off, accent colour while on, as today. Its hint while on is shortened to `„Terrassentüre auf“ nicht vergessen`, because the full sentence does not fit the narrower tile. The row "Haus und Garten" then holds only the navigation tiles and the settings button.
- **The clock panel is removed** from the status row. Weekday, date and time stand in the info bar on every kiosk page. The component and its exception in the type scale go.
- **The energy panel is redesigned** and takes the width the clock panel frees (about 510 px instead of 350 px at 1024 px): grid, PV and battery as three large cells with name, direction in words ("Bezug" / "Einspeisung", "lädt" / "entlädt") and value in 20 px; the battery's state of charge as a number and as segments; the six consumer groups in one row below. Direction colours, values, maxima and the tap that shows a cell's appliances stay. The status row's height is no longer fixed by this panel; the overview still fits 1024 x 600 px without scrolling.
- **The plan page's header grows from 48 to 88 px** from 600 px width on, and the minimap from 60 x 48 to 108 x 88 px, so its regions become about 1.8 times as large in each direction. The tools show their icon above their name and always show the name. Below 600 px the header, the tool row and the minimap stay as they are. Every other page keeps its 48 px header.

## Capabilities

### New Capabilities
- `kiosk-energy-panel-layout`: what the energy panel shows and where: the three source cells with name, direction word and value, the battery's state of charge, the row of consumer groups, the panel's width in the status row and on narrow screens.

### Modified Capabilities
- `kiosk-overview-tiles`: status panels without the clock; Sunblocker in "Häufig"; "Haus und Garten" without it; narrow layout without the clock; the power panel is no longer "unchanged".
- `kiosk-plan-button`: the Sunblocker reference configuration: place, width, hint text.
- `kiosk-energy-panel-direction`: a directional cell's bar runs along the cell's bottom edge, the value is no longer centred in the bar, and the panel's size is no longer fixed to the old one.
- `kiosk-site-plan`: minimap size 108 x 88 px from 600 px width on; the header's height is no longer "as it is".
- `kiosk-plan-tools`: header of the plan page 88 px from 600 px width on; tools with icon above name, names always shown there.
- `kiosk-frame`: the page header is 48 px except on the plan page from 600 px width on.
- `design-tokens`: the type scale loses its exception for the overview's clock.

## Impact

- `src/views/KioskOverview.vue`: status row, section "Häufig", row "Haus und Garten", their styles.
- `src/components/KioskPowerPanel.vue`: new front face; subscriptions, detail view and `utils/powerBar` logic stay.
- `src/components/KioskClockPanel.vue`: deleted.
- `src/components/KioskPlanPanel.vue`: hint layout in the narrow tile.
- `src/components/KioskPageHeader.vue`, `src/App.vue` (`--kiosk-header-height`), `src/components/floorplan/PlanMinimap.vue`, `PlanToolBar.vue`, `src/components/KioskToolButton.vue`: header height and stacked tools on the plan page.
- `src/locales/de-AT.json`, `en-US.json`: direction words, names of the energy cells.
- No backend change, no new dependency, no new request.
