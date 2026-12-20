## Why

Licht, Steckdosen, Fenster / Klima, Melder and Präsenz are five kiosk pages that show the same plan; changing from one to another costs "zurück" plus a tile. The audio plan, which people handle well, is a sixth copy of that plan in a popup of its own and knows only the house. The user decided on 2026-12-20 that the audio operation is the model: one plan with a labelled tool bar, and audio as one of its tools for the whole site (proposal F in `ai/open-proposals.md`, mock in `ai/mocks/kiosk-mock.html`).

## What Changes

- **One plan page with a tool bar.** A single page replaces the five plan pages. Its header holds the back button, the minimap, the tools Licht, Steckdosen, Fenster / Klima, Melder, Präsenz (debug mode only) and Audio, the region-off action and the settings button. A tap on a tool changes what the plan shows; the region shown stays. The last tool is remembered per device.
- **BREAKING** The routes `/app/kiosklights`, `/app/kioskplugs`, `/app/kioskcontact`, `/app/kioskmovement` and `/app/kioskpresence` become redirects to the plan page with their tool. Bookmarks and start addresses keep working.
- **"Details" in the tool bar.** The "Details anzeigen" tile below the plan of Licht, Steckdosen and Präsenz becomes a toggle in the tool bar; the plan pages have no tiles of their own any more.
- **Status row under the map.** Every tool shows one row under the map that is also its colour legend: counts with colour dots for the device tools, the streams for Audio.
- **Audio is a tool of the plan, on every region.** Choosing Audio, or tapping the target at the left of the audio bar, replaces the tool bar by the seven audio tools and an arrow back to where the user came from. The audio plan popup is removed. Rooms are drawn on the house as today; the site overview and the garden cut-outs show them as display only. The gardens show no audio zones until zones outside the house exist.
- **Streams as one row of chips.** The stream cards with their own transport buttons and volume slider become a row of chips under the map (colour, name, title, rooms). A tap chooses what the audio bar controls and the plan stays open; playback and volume of a stream are operated in the audio bar, which is always visible below. This removes the twelve 28 × 28 px transport buttons; a cut-off row shows that more chips follow.
- **Tool buttons of one kind.** Device tools and audio tools use the same button (icon and label, at least 44 px high, icon only where the row is too narrow, always with an accessible name).
- **Audio and Personen move into the settings menu** (decided by the user on 2026-12-20, replacing F.6). The Music Assistant page and the Personen page stay as they are, but are opened from the settings menu, next to "Migrationen", "Kameras" and "Klassische Ansicht". Their tiles leave the overview.
- **Overview tiles.** The row "Haus und Garten" gets a tile "Überblick" that opens the site overview in the last used tool; the tool tiles open the plan in their tool; the tiles "Personen" and "Audio" are gone.

Not in this change, kept as their own entry in `ai/open-proposals.md`: F.2 (camera management, migrations, Personen management as popups over the page) and the rest of F.3 (list row, cover tile, card and dialog head as general kiosk parts). They do not depend on the plan and would double the size of this change.

## Capabilities

### New Capabilities

- `kiosk-plan-tools`: the one kiosk plan page: its tools and tool bar, the change of tool, the remembered tool, the addresses of the old pages, the "Details" toggle and the status row.

### Modified Capabilities

- `kiosk-site-plan`: regions, minimap, region off and the remembered region apply to the tools of one page instead of five pages; the region is kept when the tool changes.
- `kiosk-audio-plan-popup`: the popup becomes the Audio tool of the plan; stream cards become stream chips without controls of their own; the balance and EQ panels open over the plan; site overview and gardens in the Audio tool.
- `kiosk-audio-bar`: the target selector opens the Audio tool of the plan; volume of a stream only in the bar.
- `kiosk-audio-page`: the page is opened from the settings menu instead of an overview tile.
- `kiosk-personen-page`: the page is opened from the settings menu instead of an overview tile.
- `kiosk-overview-tiles`: navigation tiles: "Überblick" added, "Personen" and "Audio" removed, tool tiles open the plan; the rule for tiles on the plan pages is removed.
- `kiosk-frame`: the plan page's header holds the tool bar in place of a visible title; list of kiosk pages and titles; the settings menu gets "Audio" and "Personen".
- `kiosk-light-and-sound`: the tile "Licht" opens the plan in the tool Licht; audio is drawn only in the Audio tool.
- `kiosk-detectors-page`: "Melder" is a tool of the plan.
- `presence-floorplan`: the requirements on the structure of the presence view and its route are removed; Präsenz is a tool of the plan.

## Impact

- New: `src/views/KioskPlan.vue`, a tool table (per tool: appliance filter, colours, extra areas and icons, details toggle), a plan tool bar and a tool button component, a stream chip component.
- Removed: `src/views/KioskLights.vue`, `KioskPlugs.vue`, `KioskContact.vue`, `KioskMovement.vue`, `KioskPresence.vue`, `src/components/audio/AudioPlanDialog.vue`, `AudioStreamCard.vue`.
- Changed: `src/router/index.ts`, `src/components/KioskPageHeader.vue`, `src/components/floorplan/Floorplan.vue` (audio layer, status row), `src/components/audio/AudioPlanMap.vue`, `AudioBalancePanel.vue`, `AudioEqPanel.vue`, `KioskAudioBar.vue`, `src/utils/planView.ts`, `src/views/KioskOverview.vue`, `src/components/KioskSettingsMenu.vue`, `src/components/NavDrawer.vue`, both locale files.
- No change to the server API. No new dependency.
- `ai/open-proposals.md`: entry F is replaced by the entry for F.2 and the rest of F.3; F.6 is dropped.
