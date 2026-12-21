## Context

See `proposal.md` for the motivation and `ai/mocks/overview-status-and-plan-bar.html` for the four screens. Measured at 1024 x 600 px on 2026-12-21 (headless Chrome against the dev server):

- Overview: status row 150 px high; clock 140, weather 230, waste 140, power 350, water 96 px wide. The second row of "Häufig" uses 10 of 12 columns. The last row ends at y = 508, the audio bar starts at 540.
- Plan page, region Haus, tool Licht: header y 32 to 80, plan 1000 x 352 px, status row ends at y = 488, bottom padding 12 px, audio bar at 540. That leaves 40 px unused. Garden regions and the site overview use the whole height (plan 392 and 384 px high).
- Minimap 60 x 48 px over a site of 1276 x 1037 units: Garten oben 26 x 17, Garten unten 26 x 20, Pool-Garten 34 x 22, basement and first floor 14 x 12 each, ground floor 11 x 9 px.

Constraints: tablet first, no added taps there; info bar and audio bar never change height; `--kiosk-header-height` (set in `App.vue`) is what sticky rows and height calculations of the pages read; the region Haus already scales itself to the free height ("Region Haus fits the height").

## Goals / Non-Goals

**Goals:**
- Minimap regions that a finger can tell apart on the tablet, without the house plan getting smaller at 1024 x 600 px.
- An energy panel readable from a step away: three sources first, consumers second.
- One place for each thing: time in the info bar, switches in "Häufig", navigation in "Haus und Garten".

**Non-Goals:**
- No derived value "house consumption". It would be grid + PV + battery, but the battery's sign is still unverified (open task 1.2 of `kiosk-power-panel-direction`) and PV mixes an AC reading with the inverter's DC power.
- The detail view of the energy panel stays the flip to the back face (`kiosk-energy-panel-details` is not touched). Moving it into a popup is a separate change.
- Weather, waste and water panel keep content and size.
- Nothing changes below 600 px on the plan page (phone is emergency use).
- No change to which appliances feed which energy cell, nor to maxima and subscriptions.

## Decisions

### D1: Sunblocker is a tile of "Häufig", span 2, after "Terrassentüre auf"

"Nach oben, als blauer Button" is read as: among the blue switch tiles. The second row of "Häufig" has exactly two free columns, and the hint of Sunblocker refers to "Terrassentüre auf", which then stands next to it. It stays a `KioskPlanPanel` (plan 116, toggle, state from the poll), with `compact` and without `maxWidth`.

The full hint (81 characters) needs five lines of 12 px in a tile about 165 px wide and cannot fit 78 px. It is shortened to `„Terrassentüre auf“ nicht vergessen` (two lines). The place of the hint stays reserved while off, so the tile's text does not jump. Alternative: three columns for Sunblocker — rejected, the row has two free and the user asked for a narrower tile. Alternative: drop the hint — rejected, it is the reason the hint line exists.

Below 760 px the grid has four columns; Sunblocker takes two like the other switch tiles.

### D2: Status row without the clock; the energy panel takes the rest

The row stays a wrapping flex row from 600 px on. Weather (230), waste (140) and water (96) keep their widths; the energy panel gets `flex: 1 1 350px` and no maximum, so it fills what is left (about 510 px at 1024 px) and wraps under the others when less than 350 px remain. The row's height is that of its tallest panel (today the weather panel, 150 px); the energy panel is designed to need no more than that and stretches to it. Below 600 px the grid of `phone-and-small-screens` stays: waste and water share a row, weather and energy span both columns.

### D3: Energy panel front face

Two rows in the panel (mock screens 1 and 2):

- **Sources**, three equal cells: grid, PV, battery. Each: icon and name at the top left, the direction word at the top right (grid: "Bezug" / "Einspeisung"; battery: "lädt" / "entlädt"; none at 0 W, without samples and for PV), the value in 20 px, a bar along the bottom edge. The battery cell also shows the state of charge as a whole percentage right of the value; its bottom edge is the six state-of-charge segments, the direction bar a thinner line directly above them.
- **Consumers**, six equal cells in one row: icon, value in 16 px, bar along the bottom edge. A group at 0 W is dimmed.

Bars are plain `div`s whose width and side come from the existing `powerBar()` result (percent, reverse, colour) and, for one-directional cells, the existing percent; `v-progress-linear`, its stripes and the per-percent colour gradient go. One-directional cells use one fill colour each: PV the supply green, consumers the draw orange of the directional cells' palette family but as a token of their own, so a consumer is not read as "drawing from the grid". Values sit on the cell's surface, not on the bar, which keeps contrast independent of the fill.

Every cell is a `button` whose accessible name is its name, direction word and value; a tap flips to the details exactly as today (`frontClicked`). The consumer groups get names for this (i18n): "Waschen", "Kühlen", "Kochen", "Heizen", "Netzwerk", "Licht". They are not shown, only announced.

The direction word comes from the same sign evaluation as the bar (`powerBar`), so word, colour and side cannot disagree. Alternative considered: arrows instead of words — rejected, the bar already is the graphic signal; the word is what was missing.

The panel's configuration (`powerData` in `KioskOverview.vue`) gains `name` keys per cell and keeps its row structure; the component lays out the first three configured source cells and the remaining cells as consumers by a `role` field (`source` / `consumer`) instead of by row index.

### D4: Plan page header 88 px from 600 px width on

88 px is the height at which the region Haus at 1024 x 600 px uses exactly the 40 px that are free today (48 + 40) and so keeps its size. The minimap keeps the site's proportions at full header height: 108 x 88 px. Its regions become: Garten oben 47 x 31, Garten unten 47 x 37, Pool-Garten 61 x 40, basement and first floor 25 x 23 each, ground floor 20 x 17 px. Garden regions and the site overview lose 40 px of height (about 10 %).

Alternatives: 72 px (minimap 89 x 72, regions about 1.5 times today's) — too little gain for a visible change. 96 px (118 x 96) — the house plan would shrink at 1024 x 600 px. A minimap that opens enlarged on tap — adds a tap on the tablet.

The height is one computed value in `App.vue` (plan route and width from 600 px: 88, other pages with a header: 48, overview: 0) that feeds both the `v-app-bar` height (prop of `KioskPageHeader`) and `--kiosk-header-height`. Everything that reads the variable (`PlanAudioLayer`, sticky rows, `EventsTimeline`) follows without a change. The site overview has no minimap but keeps the 88 px, so the header does not jump between views. Below 600 px: 48 px, minimap 60 x 48, tool row below, as today.

The house plan's fit is measured, not computed from 48, so it follows by itself; task 4 checks this rather than assumes it.

### D5: Tools with icon above name in the high header

In the 88 px header a `KioskToolButton` is stacked: icon above name, 72 px high, at least 64 px wide. At 1024 px every tool shows its name: five device tools plus Audio, Details, region-off and settings need about 700 px, the eight buttons of the Audio tool about 640 px. In a narrower row the existing measurement (`plan-tool-bar-measure`) stays in force and shows the inactive tools as icons only. The back button and the settings button stretch to the header's height. The region-off action keeps its red pill form, 44 px high.

### D6: Clock panel deleted

`KioskClockPanel.vue` and its three off-scale font sizes go, with the matching `tokens-allow` entries of `scripts/check-tokens`. The type scale's exception sentence is removed from the spec.

## Risks / Trade-offs

- [The direction words make a wrong battery sign more visible than a bar did] → The sign is unchanged by this change; task 1.2 of `kiosk-power-panel-direction` stays open and is noted in the tasks. If the check finds the sign inverted, only the configuration's `drawWhen` changes.
- [Real tablet viewport is 1020 x 590 px, not 1024 x 600] → There the house plan is scaled down by the existing fit, about 10 px in height (3 %). Accepted; checked in task 4.
- [Garden regions and site overview become about 10 % smaller] → Their elements have a device list beside the map; touch targets of the elements do not scale with the map. Checked by screenshot.
- ["SUNBLOCKER" in capitals, bold, 16 px in a 165 px tile] → Measured in task 2; if it does not fit one line the tile's text size stays and the avatar gap shrinks, the label is not abbreviated.
- [Dev server talks to production] → Verification in headless Puppeteer with every non-GET request aborted; the energy values then stay 0 W, so the panel is checked with stubbed subscription values in the page.

## Open Questions

- The announced names of the six consumer groups ("Waschen", "Kühlen", "Kochen", "Heizen", "Netzwerk", "Licht") are derived from the icons; the user may correct them at any time, they are i18n texts only.
