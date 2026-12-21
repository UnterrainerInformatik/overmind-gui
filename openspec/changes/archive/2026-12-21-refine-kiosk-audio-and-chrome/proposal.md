## Why

The audio operation is the model of the kiosk and the whole family uses it, but the bar tells
where it plays, what plays and whether it plays only from close up: the target is 12 px dark blue
on dark grey, "playing" is told by the play symbol alone, and shuffle is louder than play. Around
it, the same meaning has several signs (three slider forms, two shuffle switches, white room
labels that outshine the room colour), "off" is the loudest colour of the overview, and the
Migrationen and System popups show raw values. The plan page `ai/mocks/kiosk-refine.html` holds
the mocks; all eight questions on it were decided on 2026-12-21.

The look stays "The Living Switchboard". No tap is added, no bar changes its height or place.

## What Changes

**A · Audio bar**
- The target selector becomes a stream chip, 136 px wide (today at most 88 px): colour band over
  the full height, icon, name in 14 px, the rooms below. The bar's top edge takes the target's colour.
- A 44 px cover stands beside the title, with three "playing" bars next to it while the target plays.
- Play/pause sits on a circle and is the one emphasised button. Controls that cannot be used turn
  pale and keep their place.
- One slider form: 6 px track, light blue, 20 px thumb for the progress, 24 px in the volume menu,
  Balance and EQ. A stream without duration shows "Live" in place of the progress slider.
- Shuffle on is a bright icon with a line under it, the same in the bar and in the queue popup.

**B, C · Audio popups (queue, radio, audiobooks)**
- The three popups end above the audio bar; the bar stays usable while one is open.
- The head names the target with its colour band. The queue starts with the playing track, marked
  with the bars and its time.
- Row names in full white, captions 14 px. Buttons in popups in sentence case with a border.
- Entries without a picture of their own, Music Assistant's stand-in pictures included, show a
  grey tile with a symbol.
- Radio: the popup uses the full popup width, tiles of 228 × 128 px, the playing station marked,
  names cut at the first " | " and on up to two lines, stations without logo as grey tiles.

**D · Audio in the plan**
- Room labels on a dark ground with light text; a muted room also shows the mute symbol in its label.
- The selected stream chip has the light blue edge; the main group's chip gives the number of its rooms.
- The arrow of the audio tool bar reads "Zurück" and stands apart from the tools.
- Balance and EQ: room name once in the head, rows named by position only, rows 52 px, a speaker
  that is not reachable shows "fehlt" without a thumb.
- Below 600 px the audio tool bar shows at its cut edge that more tools follow.

**E · Rest of the kiosk**
- "Off" gets quieter than "on": a darker blue with an edge, for switch tiles, multi-state tiles
  and the areas of the lights and plugs plan.
- The navigation tiles Licht, Steckdosen, Fenster / Klima and Melder carry a second line with the
  state of the house ("7 an", "alle zu", "2 offen" in the warning colour).
- Labels in sentence case (Auto, Rauf, Runter, Weg, Urlaub); the symbol of the thing instead of
  the power circle where the icon font has one.
- A window contact's battery mark on the plan shows only at 25 % and below.

**F · Migrationen and System**
- Migrationen: the three numbers of a migration's head get their word; pending and failed devices
  are rows with a retry button on failures; finished devices are folded and one tap away. The
  three equal columns go.
- System: build times in local time and local notation, two columns from 600 px up, section
  headings as on the overview, version numbers in full white at 16 px.

Not part of this change: Personen, the audio page, cameras, the classic pages (the classic System
page shares the System content and follows it), the playlist editor, the status row of the
overview, the PC layout, the colour of the main group.

## Capabilities

### New Capabilities
- `plan-battery-marks`: when a battery driven window contact shows its battery mark on the plan.

### Modified Capabilities
- `kiosk-audio-bar`: target selector as a 136 px chip, cover and playing mark, emphasised play,
  shuffle sign, slider form, "Live", pale disabled controls, queue head and current track, radio
  popup tiles and names, entries without a picture.
- `kiosk-popups`: the audio bar's popups end above the bar and leave it usable; buttons and row
  text in popups.
- `kiosk-audio-plan-popup`: room labels, mute symbol, selected chip, room count of the main
  group, "Zurück", form of the Balance and EQ panels, cut edge of the tool bar.
- `kiosk-overview-tiles`: state line on navigation tiles, sentence case, symbols of the things.
- `design-tokens`: off is quieter than on.
- `kiosk-migrations-overview`: counts with words, rows for what needs attention, folded finished
  devices, no three columns.
- `kiosk-system-popup`: local build time and layout of the System content.

## Impact

- Audio: `src/components/audio/` (`KioskAudioBar.vue`, `AudioSeekSlider.vue`,
  `AudioShuffleToggle.vue`, `AudioStreamChip.vue`, `AudioQueueDialog.vue`, `AudioRadioDialog.vue`,
  `AudioBooksDialog.vue`, `AudioThumb.vue`, `AudioBalancePanel.vue`, `AudioEqPanel.vue`,
  `AudioPlanMap.vue`, `PlanAudioLayer.vue`).
- Shared kiosk parts: `src/components/kiosk/` (`KioskListRow.vue`, `KioskCoverTile.vue`,
  `KioskDialogHead.vue`, `KioskPopupHost.vue`, `SystemPanel.vue`), `KioskLinkPanel.vue`,
  `KioskSwitchPanel.vue`, `KioskPlanPanel.vue`, `KioskMultiStatePanel.vue`, `KioskMigrations.vue`.
- Views: `KioskOverview.vue` (labels, icons, state lines), `KioskPlan.vue`; plan:
  `src/components/floorplan/Floorplan.vue` (battery mark).
- Tokens: the off colour in `src/plugins/vuetify.ts` and `src/styles/tokens/`; `DESIGN.md`.
- Texts in `i18n.babel` / locale files. No server change, no new dependency.
- `ai/mocks/kiosk-refine.html` and `ai/screens/kiosk-refine/` come into the repo as the reference.
