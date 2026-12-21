## Context

See `proposal.md` for the motivation. The reference is `ai/mocks/kiosk-refine.html` (sections A
to F, table "Entschieden"), with today's screens in `ai/screens/kiosk-refine/`. The design system
is `DESIGN.md` ("The Living Switchboard"); product context is `PRODUCT.md`.

What shapes the approach:

- Vue 2 / Vuetify 2 on Node 14. Colours come from the tokens (`src/styles/tokens/`,
  `src/plugins/vuetify.ts`); `scripts/check-tokens.js` with its baseline guards raw colours.
- The audio parts already exist as components (`src/components/audio/`), with three slider
  styles of their own (`AudioSeekSlider`, the bar's volume menu, `AudioBalancePanel` /
  `AudioEqPanel`), a stream chip (`AudioStreamChip`) and a shuffle toggle (`AudioShuffleToggle`).
- Queue, radio and audiobooks are `v-dialog`s; a `v-dialog` puts an overlay over the whole app
  and so over the audio bar.
- The kiosk runs on tablet (1024 x 600), phone and PC. Bar heights stay: info bar 32 px, audio
  bar 60 px.
- `npm run serve` talks to the live backend. Verification runs in headless Puppeteer with
  non-GET requests aborted and backend requests mocked (suites in
  `~/.local/share/overmind-gui-verify/`), plus `impeccable shot` at three sizes and
  `impeccable detect` (CLAUDE.md).

## Goals / Non-Goals

**Goals:**

- One sign per meaning, built once: zone colour as a band, "playing" as bars, "on" as a bright
  line, one slider form.
- Every change of the mock's sections A to F, with the decisions of 2026-12-21.
- No regression in behaviour: every command, route and tap path stays.

**Non-Goals:**

- No new look, no new page, no server change.
- Personen, audio page, cameras, classic pages, playlist editor, the overview's status row, the
  PC layout and the main group's colour stay as they are.
- No refactoring of the audio state or of the floor plan beyond what the items need.

## Decisions

### D1 · Shared parts first, screens second

Four small shared parts carry most of the change; each is built once and then used:

- **Playing bars** (`AudioPlayingBars.vue`): three bars, CSS animation, still under
  `prefers-reduced-motion` (existing reduced-motion mixin). Used by the bar, the queue row, the
  radio tile and the audiobook rows.
- **Slider form**: one SCSS mixin in `src/styles/` (track 6 px, thumb size as parameter 20 / 24,
  colours of "Volume slider colours") applied to `AudioSeekSlider`, the volume menu,
  `AudioBalancePanel` and `AudioEqPanel`. The three hand-written override blocks go.
- **Stream chip**: `AudioStreamChip` gets a `compact`/`bar` variant (band over the full height,
  no "what plays" line, second line = rooms) and is used as the bar's target selector. The
  selected state becomes the light blue edge.
- **Grey picture tile**: `AudioThumb` gets a `kind` (track, playlist, station) and shows the grey
  tile with that symbol when there is no picture and no initials are wanted.

Alternative: change each screen where it stands. Rejected: that is how three slider forms and two
shuffle switches came to be.

### D2 · Target chip in the bar

`AudioStreamChip` in the bar variant, fixed 136 px from 600 px up, band + icon (at most 44 px)
below. The second line is computed in the bar: room count of the main group
(`mainGroup.rooms.length`, the number the chip under the map shows too), or the kind of the
current item for a solo target ("Radio" when the track has no duration and comes from a station,
"Hörbuch" for the audiobook URI test the bar already has), else empty. The bar's top edge is a
2 px `border-top` in the target's colour (inside the 60 px, `box-sizing: border-box`).

The 48 px the selector gains come from the title, which the spec already lets give up width
first. The cover (44 px + bars 18 px) takes more from it; at 1024 px the title keeps about
190 px. Checked in the mock; to be measured in the suite at 1020, 800 and 390 px.

### D3 · Shuffle and play

`AudioShuffleToggle` loses its filled and its round variant and becomes one form: icon button,
`aria-pressed`, on = `--c-text-high` plus a 2 px line under the icon (the same rule as the active
tool of the plan's tool bar, taken from there as a shared class), off = `--c-text-medium`.
Play/pause gets a 40 px circle in the surface-3 token behind a 28 px icon; the button keeps its
56 px width.

### D4 · Audio popups end above the bar

The three dialogs get a content class that ends above the bar
(`max-height: calc(var(--app-height) - 32px - var(--kiosk-bottom-inset) - margins)`, aligned to
the top area) and the bar is lifted above the dialog overlay (`z-index` from the layer tokens,
one step above the overlay, only while one of the three is open). Taps on the bar then reach the
bar; the overlay still closes the popup on a tap beside it.

The bar owns which popup is open (it already opens them): one field `openPopup` (`'queue' |
'radio' | 'books' | null`) instead of three booleans, so "tap the opener again closes" and "tap
another opener switches" fall out of one assignment. The popup address (`kiosk-popups`, "Popups
have an address") is kept in step as today.

Alternatives: render the popups without overlay as panels above the bar (loses focus trap and
"tap beside closes" for free); move the bar into the dialog (two bars). Rejected.

Other popups (Migrationen, System, Personen, cameras) are not touched and may cover the bar.

### D5 · Queue: current track

The dialog already knows `currentIndex`. It marks that row (`KioskListRow` highlight + bars +
time from the bar's interpolated position, passed as a prop, not a second timer), puts the label
"Es folgt" after it and scrolls it to the top on open and when `currentIndex` changes while the
user has not scrolled. The mock notes that today the row is not marked on the live page; the
first task of this part is to find out why (`queueIndex` against the index of the list, or a
missing style) before building on it. The second heading "Warteschlange" (`text-overline`) goes;
the shuffle toggle keeps its place at the top of the queue column.

The target's name and band in the head: `KioskDialogHead` gets an optional slot after the title;
the three audio dialogs put a small target mark there (band 6 px + name, not a button).

### D6 · Radio tiles

Grid with `grid-template-columns: repeat(4, 1fr)` at >= 960 px, 3 from 600 px, 2 below; tile
height 128 px, logo area with `contain`, name inside the tile below the logo (two lines,
`-webkit-line-clamp: 2`). Twelve tiles = 3 rows x 128 px + gaps = about 408 px, which fits the
height between head and bar at 600 px (measured in the suite, not assumed). The name is shortened
in one helper (`stationName(name)`: cut at the first `" | "`, trim) used for text and accessible
name. The playing station compares the station URI with `playback.sourceUri`, falling back to the
track URI.

### D7 · Plan: labels, mute, back, panels

- Room labels in `AudioPlanMap`: background `rgba(0,0,0,.72)`, text high, 14 px, radius 8 px;
  the mute symbol (`volume_off`, 14 px) is prepended when `room.muted` in any form.
- "Zurück": the label text of the back control in the audio tool bar; `aria-label` stays the
  computed "Zurück zu <Ziel>". A divider (`--c-divider`) separates it from the tools.
- Balance and EQ: the head becomes `KioskDialogHead`-like (tool icon, "Balance · <room>", X);
  row label = speaker name minus the room-name prefix (helper with a test: prefix match on word
  boundary, else whole name); row min-height 52 px; missing speaker = track without thumb
  (`.v-slider__thumb { display: none }` on the disabled row) plus "fehlt".
- Tool bar on the phone: the fade the chip row already has becomes a shared class
  (`scroll-fade-x`, mask on the cut side, set by a small scroll observer) and is used by both.

### D8 · Off quieter than on

Only token values change: `off` in `src/plugins/vuetify.ts` (today `#2447A8`) becomes a darker
blue of the same hue, about `#18306F`; `--c-off-edge` (`#5C7CE0`) stays. The final value is
chosen in the suite by measurement: fill against page background <= 1.6:1, edge >= 3:1, label on
fill >= 4.5:1, and the status row's "aus" dot still readable (the dot takes the edge colour if
the fill gets too dark to be seen as a dot). `DESIGN.md` and the token overview page follow.

Because the token is shared, the classic pages' off colour changes with it. That is wanted by
`design-tokens` ("Same state, same colour") and is the one effect of this change outside the
kiosk, next to the classic System page (D11).

Alternative: a second token only for kiosk tiles. Rejected: two blues for "off".

### D9 · State line on the navigation tiles

The counts come from the function that feeds the plan's status row, moved into a helper
(`src/utils/toolCounts.ts`) that the plan's status row and the overview both use, so plan and
overview cannot disagree. The overview held none of this state, so (user's decision of
2026-12-21) a shared store `src/utils/houseState.ts` provides it through our SSE lib: the
appliance list once (kept 30 min), then one transport with only the paths a count depends on
(relay state, window open/tilt, motion, water) and one transport for `lastTimeOnline` throttled
to 30 s, so a silent appliance counts as not reachable as on the plan. Traffic only when a value
changes; no polling, no request per tile. The store is acquired by the overview and released
when it is left (both transports deregistered). `KioskLinkPanel` gets an optional `status` text and `statusLevel`
(`'warning'`); the line has a fixed line-height that is reserved when empty, inside the 78 px.

Windows count as "offen" when open or tilted. Detectors count as "aktiv" as the Melder tool's
status row counts them.

### D10 · Labels, symbols, battery mark

- Labels: text changes in the configuration of `KioskOverview.vue` (and i18n where the texts
  live); no `text-transform`.
- Symbols: `icon` per item in the same configuration, from the Material icon font the GUI ships
  (`blinds` or `roller_shades`, `tv`, `luggage`, `delete`, `door_sliding` / `sensor_door`); each
  is checked to render in the shipped font version, else the tile keeps the power symbol.
- Battery: `displayBattery(area)` in `Floorplan.vue` gets one more condition for window contacts
  (by `type`, not `usageType`): level known and above 25 % -> no mark. Other battery devices
  (H&T sensors) keep their marks.

### D11 · Migrationen and System

- `KioskMigrations.vue`: the header counts become three icon + word chips; the table with three
  columns becomes one `KioskListRow` list (errors, pending) plus a fold control for the finished
  nodes, whose state is kept per migration key in the component so the 10 s refresh does not
  fold it. Per-row retry calls the existing `migrationsService.retryAppliance`; bulk retry keeps
  `retryAllErrors`. The node detail dialog is unchanged.
- `SystemPanel.vue`: CSS grid with two columns from 600 px; build time through the existing
  helpers in `dateUtils.ts` (the module's value is ISO with `Z`, so it is parsed as it is, not
  with the "add Z" rule for backend datetimes without suffix) and the formatter of
  `locale-formatting`. The classic System page uses the same component and follows.

### D12 · Order and verification

Order: shared parts (D1) -> bar (A) -> popups (B, C) -> plan (D) -> tokens and overview (E) ->
Migrationen, System (F). One new suite `refine-kiosk` holds the measurements named in the specs
(sizes, contrast by computed colours, order, requests sent) at 1024 x 600 and 390 x 844, with all
backend requests mocked. Each UI group ends with `impeccable shot` at the three sizes and
`impeccable detect --changed`.

## Risks / Trade-offs

- [Bar gets tight: chip + cover + bars take about 110 px from the title] -> title gives up width
  first; measured at 1020, 800 and 390 px; below 960 px the cover may drop before a button does.
- [Lifting the bar above the dialog overlay breaks focus trapping or lets a tap fall through to
  the page] -> only the bar is lifted, the overlay stays; suite checks pause with the queue open,
  Escape, tap beside, and focus return.
- [A darker off blue fails contrast for labels or hides the "aus" dot] -> value chosen by
  measurement (D8); edge colour unchanged.
- [The off token also changes classic pages] -> accepted (D8); one screenshot of a classic list
  in the checks.
- [Status counts on the overview cost load] -> one list load, no polling, no request per tile
  (D9). The overview lacked the state; the user chose a shared store over the SSE lib
  (one list load, then change-only transports).
- [Icon names missing in the shipped Material font] -> checked per icon, fallback power symbol.
- [Twelve radio tiles do not fit above the bar at 600 px] -> measured; if short by a few px, the
  gap shrinks before the tile does.
- [Music Assistant's stand-in picture cannot be told from a real one by URL] -> first look at
  what the server sends for such entries; if there is no stable mark, this item is reported back
  instead of guessed.

## Migration Plan

Pure GUI change, deployed by the usual push to master after archive. Rollback is a revert of the
commit; nothing is stored differently on device or server.

## Open Questions

- Exact off blue (D8) and the exact icon names (D10) are fixed during implementation by
  measurement and by what the font holds; neither changes specs or tasks.
